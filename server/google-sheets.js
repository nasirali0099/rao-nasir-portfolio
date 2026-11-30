import { JWT } from 'google-auth-library';
import { fields } from './contact-fields.js';

const scope = 'https://www.googleapis.com/auth/spreadsheets';
const apiTimeout = 4500;

function createTokenProvider(credentials, fetcher) {
  let client;

  return async () => {
    if (!client) {
      const { type, client_email: email, private_key: key, private_key_id: keyId } = JSON.parse(credentials);
      if (type !== 'service_account' || !email || !key) throw new Error('Invalid Google service account credentials');
      client = new JWT({ email, key, keyId, scopes: [scope], transporterOptions: {
        timeout: apiTimeout, retry: false, fetchImplementation: fetcher,
      } });
    }
    const { token } = await client.getAccessToken();
    if (!token) throw new Error('Google did not return an access token');
    return token;
  };
}

export function createGoogleSheetsStore({ spreadsheetId, tab, credentials, fetcher }) {
  const getAccessToken = createTokenProvider(credentials, fetcher);
  const sheet = `'${tab.replaceAll("'", "''")}'`;
  const endpoint = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values`;
  const idRange = `${endpoint}/${encodeURIComponent(`${sheet}!A:A`)}?majorDimension=COLUMNS&fields=values`;
  const appendRange = `${endpoint}/${encodeURIComponent(`${sheet}!A:I`)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;
  const pending = new Map();

  async function persist(submissionId, lead) {
    const token = await getAccessToken();
    const headers = { Authorization: `Bearer ${token}` };
    const existing = await fetcher(idRange, { headers, signal: AbortSignal.timeout(apiTimeout) });
    if (!existing.ok) throw new Error(`Google Sheets lookup returned HTTP ${existing.status}`);
    const { values } = await existing.json();
    if (values?.[0]?.includes(submissionId)) return false;

    const row = [submissionId, new Date().toISOString(), ...Object.keys(fields).map(name => lead[name])];
    const response = await fetcher(appendRange, {
      method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ majorDimension: 'ROWS', values: [row] }), signal: AbortSignal.timeout(apiTimeout),
    });
    if (!response.ok) throw new Error(`Google Sheets append returned HTTP ${response.status}`);
    const result = await response.json();
    if (result.updates?.updatedRows !== 1) throw new Error('Google Sheets did not confirm the row');
    return true;
  }

  return async function save(submissionId, lead) {
    if (pending.has(submissionId)) {
      await pending.get(submissionId);
      return false;
    }
    const writing = persist(submissionId, lead);
    pending.set(submissionId, writing);
    try {
      return await writing;
    } finally {
      pending.delete(submissionId);
    }
  };
}
