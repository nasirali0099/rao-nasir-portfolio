export const instruments = [
  { id: 'ALP', label: 'ALP · Demo Alpha', midpoint: 10250 },
  { id: 'BRV', label: 'BRV · Demo Bravo', midpoint: 7630 },
  { id: 'CRN', label: 'CRN · Demo Crown', midpoint: 14520 },
];
export const tickMs = 700;
const open = new Set(['Pending', 'Accepted']);

function normalizeQuote(raw, previous) {
  const bid = Math.round(Number(raw.bid) * 100);
  const ask = Math.round(Number(raw.ask) * 100);
  if (raw.sequence <= (previous?.sequence ?? -1) || !Number.isSafeInteger(bid) || !Number.isSafeInteger(ask) || bid <= 0 || ask <= bid) return;
  return { bid, ask, sequence: raw.sequence, timestamp: raw.timestamp };
}

export function createPaperMarket(now = Date.now) {
  let sequence = 0;
  const quotes = new Map();
  const history = new Map(instruments.map(({ id }) => [id, []]));
  const orders = new Map();
  const ledger = new Map(instruments.map(({ id }) => [id, { quantity: 0, cash: 0 }]));
  const events = [];
  let feed = 'Connected';
  let lastSubmission = -1;

  function audit(message) {
    events.unshift({ sequence, message });
    if (events.length > 12) events.pop();
  }

  function generateQuotes() {
    for (const { id, midpoint } of instruments) {
      const center = midpoint + Math.round(Math.sin(sequence / 5 + midpoint) * 62) + (sequence * 7 % 23);
      const quote = normalizeQuote({
        sequence, timestamp: now(), bid: ((center - 4) / 100).toFixed(2), ask: ((center + 4) / 100).toFixed(2),
      }, quotes.get(id));
      if (!quote) continue;
      quotes.set(id, quote);
      const points = history.get(id);
      points.push((quote.bid + quote.ask) / 2);
      if (points.length > 40) points.shift();
    }
  }

  function transition(order, status, price) {
    order.status = status;
    audit(`${order.id} ${order.instrument} ${status}.`);
    if (status === 'Filled') {
      order.price = price;
      const position = ledger.get(order.instrument);
      const quantity = order.side === 'buy' ? order.quantity : -order.quantity;
      position.quantity += quantity;
      position.cash -= quantity * price;
    }
  }

  generateQuotes();
  audit('Synthetic feed connected.');

  return {
    get feed() { return feed; },
    quotes, history, orders, ledger, events,
    step() {
      if (feed === 'Stale') return;
      sequence++;
      generateQuotes();
      if (feed === 'Reconnecting') {
        feed = 'Connected';
        audit('Synthetic feed reconnected with a fresh quote.');
      }
      for (const order of orders.values()) {
        if (order.status === 'Pending') transition(order, 'Accepted');
        else if (order.status === 'Accepted') {
          const quote = quotes.get(order.instrument);
          transition(order, 'Filled', order.side === 'buy' ? quote.ask : quote.bid);
        }
      }
    },
    toggleFeed() {
      if (feed === 'Reconnecting') return;
      feed = feed === 'Connected' ? 'Stale' : 'Reconnecting';
      audit(`Synthetic feed ${feed.toLowerCase()}.`);
    },
    submit(id, instrument, side, quantity) {
      const existing = orders.get(id);
      if (existing) {
        return existing.instrument === instrument && existing.side === side && existing.quantity === quantity
          ? { order: existing } : { error: 'This request ID already belongs to a different paper order.' };
      }
      const quote = quotes.get(instrument);
      if (!quote || !['buy', 'sell'].includes(side)) return { error: 'Select a valid instrument and side.' };
      if (feed !== 'Connected' || now() - quote.timestamp > tickMs * 3) return { error: 'Wait for a fresh synthetic quote.' };
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return { error: 'Enter a whole quantity from 1 to 10.' };
      if (lastSubmission === sequence) return { error: 'Wait for the next synthetic quote before submitting again.' };
      if (orders.size >= 100) return { error: 'Reset the simulation to start a new 100-order session.' };
      if ([...orders.values()].some(order => order.instrument === instrument && open.has(order.status))) {
        return { error: 'Wait for the open order on this instrument before submitting another.' };
      }
      const after = ledger.get(instrument).quantity + (side === 'buy' ? quantity : -quantity);
      if (Math.abs(after) > 20) return { error: 'Paper positions are limited to 20 units per instrument.' };
      const order = { id, instrument, side, quantity, status: 'Pending', price: 0 };
      orders.set(id, order);
      lastSubmission = sequence;
      audit(`${order.id} ${instrument} Pending.`);
      return { order };
    },
    pendingFor(instrument) {
      return [...orders.values()].find(order => order.instrument === instrument && open.has(order.status));
    },
    cancel(id) {
      const order = orders.get(id);
      if (!order || !open.has(order.status)) return false;
      transition(order, 'Cancelled');
      return true;
    },
  };
}
