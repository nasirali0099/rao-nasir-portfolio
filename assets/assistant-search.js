/** @typedef {ReturnType<typeof import('../content/assistant.js').assistantKnowledge>} Knowledge */
/** @typedef {'en' | 'ur' | 'es' | 'de' | 'fr' | 'ar'} Language */

export const questionLimit = 400;
export const historyLimit = 20;
export const historyKey = 'portfolio-assistant-v1';

const filler = new Set('a an and are can could do does for from has have how i in is it me of on or please rao nasir tell that the to us was what when where which who will with work would you your about does he his she they them kya hai hain ka ki ke aur ko mein کے کا کی ہے ہیں اور میں کیا کون کہاں کتنی مجھے بارے بتائیں'.split(' '));
const restricted = /(?:\b(?:work authori[sz]ation|citizenship|visa|sponsorship|relocat\w*|age|home address|married|religion)\b|شہریت|ویزا)/u;

export function normalize(value) {
  return value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
    .replace(/[يى]/gu, 'ی').replace(/ك/gu, 'ک').replace(/(?:ھ|ه)/gu, 'ہ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}


export const languages = { en: 'English', ur: 'اردو', es: 'Español', de: 'Deutsch', fr: 'Français', ar: 'العربية' };

/** @param {Knowledge['questions']} questions @param {typeof import('fuse.js').default} Fuse */
export function createQuestionIndex(questions, Fuse) {
  const records = questions.map(item => ({
    item, labels: [...new Set(Object.keys(languages).map(locale => item[locale]).filter(Boolean).map(normalize))],
  }));
  const fuzzy = new Fuse(records, { keys: ['labels'], includeScore: true, threshold: 0.30, ignoreLocation: true, minMatchCharLength: 3 });
  const exact = new Map(records.flatMap(({ item, labels }) => labels.map(label => [label, item])));
  function suggest(input, category = '', limit = 8) {
    const term = normalize(input);
    const direct = records.filter(({ item, labels }) => (!category || item.category === category) &&
      (!term || labels.some(label => label.includes(term)))).map(({ item }) => item);
    if (direct.length >= limit || term.length < 3) return direct.slice(0, limit);
    const similar = fuzzy.search(term).map(({ item }) => item.item).filter(item => !category || item.category === category);
    return [...new Set([...direct, ...similar])].slice(0, limit);
  }
  return { exact, suggest };
}

/** @param {Knowledge['questions']} questions */
export function relatedQuestions(questions, id) {
  const focus = questions.find(question => question.answer === id && question.category !== 'popular');
  const preferred = {
    cardeye: ['payments', 'settlements', 'webhooks'], repairdesk: ['full-stack', 'database', 'saas'],
    availability: ['overlap', 'international', 'interview'], international: ['availability', 'overlap', 'interview'],
    pricing: ['quote', 'freelance', 'marketplaces'], fallback: ['services', 'projects', 'contact'],
    experience: ['industries', 'certifications', 'projects'], ai: ['automation', 'ai-tools', 'quote'],
    contact: ['booking', 'cv', 'quote'],
  };
  const pool = preferred[id]
    ? preferred[id].map(answer => questions.find(question => question.answer === answer)).filter(Boolean)
    : questions.filter(question => question.category === (focus?.category || 'popular'));
  const distinct = new Map();
  for (const question of pool) if (question.answer !== id && !distinct.has(question.answer)) distinct.set(question.answer, question);
  return [...distinct.values()].slice(0, 3);
}

/** @param {Knowledge['entries']} entries @param {typeof import('fuse.js').default} Fuse @param {Knowledge['questions']} [questions] */
export function createAssistantSearch(entries, Fuse, questions = []) {
  const index = createQuestionIndex(questions, Fuse);
  const aliases = entries.filter(entry => entry.terms.length).map(entry => ({
    id: entry.id, terms: [...new Set(entry.terms.map(normalize))],
  }));
  const variations = aliases.flatMap(({ id, terms }) => terms.filter(term => !term.includes(' ') && term.length >= 3).map(term => ({ id, term })));
  const fuzzy = new Fuse(variations, { keys: ['term'], includeScore: true, threshold: 0.26, ignoreLocation: true, minMatchCharLength: 3 });

  /** @param {string} input @param {Language} language */
  return (input, language, previousId = '') => {
    const answerLanguage = /\p{Script=Arabic}/u.test(input)
      ? language === 'ar' || (language !== 'ur' && !/[ٹڈڑںےھگچپژک]/u.test(input)) ? 'ar' : 'ur'
      : language;
    const fallback = { id: 'fallback', language: answerLanguage };
    if (input.length > questionLimit) return fallback;
    const question = normalize(input);
    const tokens = [...new Set(question.split(' ').filter(word => word && !filler.has(word)))];
    if (!question || restricted.test(question)) return fallback;
    const exact = index.exact.get(question);
    if (exact) return { id: exact.answer, language: answerLanguage };
    const aboutPrevious = /\b(?:it|that|this|there|them|those|its|their)\b/u.test(question);
    if (aboutPrevious && ['availability', 'international', 'overlap'].includes(previousId) && /\b(?:hours|time zone|timezone|overlap|schedule)\b/u.test(question)) return { id: 'overlap', language: answerLanguage };
    if (aboutPrevious && ['cardeye', 'repairdesk', 'forborga', 'doctorfindy', 'osteosynthesis'].includes(previousId) &&
      /\b(?:stack|technologies|language|framework|link|view|live|details|role|contribution)\b/u.test(question)) return { id: previousId, language: answerLanguage };
    if (/\b(?:hourly rate|pricing|fixed price|how much|rates|cost)\b/u.test(question)) return { id: 'pricing', language: answerLanguage };
    if (/\b(?:salary|salary expectations|compensation)\b/u.test(question)) return { id: 'salary', language: answerLanguage };

    const scores = aliases.flatMap(({ id, terms }) => {
      const matches = terms.filter(term => ` ${question} `.includes(` ${term} `));
      if (!matches.length) return [];
      const longest = Math.max(...matches.map(term => term.split(' ').length));
      let score = longest * 3 + Math.min(matches.length - 1, 3) + (terms.includes(question) ? 8 : 0);
      if (['cardeye', 'repairdesk', 'cv', 'certifications'].includes(id)) score += 6;
      if (['availability', 'contact'].includes(id) && /\b(?:how|where|hire|email|contact|available|remote|book|meeting)\b|رابطہ|دستیاب|ریموٹ/u.test(question)) score += 4;
      if (id === 'ai' && /\b(?:ai|llm|openai|chatgpt)\b|مصنوعی ذہانت|اے ای/u.test(question)) score += 3;
      return [{ id, score }];
    }).sort((first, second) => second.score - first.score);
    if (scores.length) return { id: scores[0].id, language: answerLanguage };

    const candidates = tokens.filter(token => token.length >= 4).map(token => {
      const result = fuzzy.search(token, { limit: 1 })[0];
      // Fuse can match a substring with a low score. Bound length differences as well.
      return result && Math.abs(result.item.term.length - token.length) <= 2 ? result : undefined;
    }).filter(Boolean);
    if (candidates.length && candidates.length >= tokens.length / 2) {
      candidates.sort((first, second) => first.score - second.score);
      return { id: candidates[0].item.id, language: answerLanguage };
    }
    return fallback;
  };
}

/** @param {string | null} raw @param {Set<string>} entries */
export function restoreAssistantHistory(raw, entries) {
  const empty = { language: /** @type {Language} */ ('en'), turns: [] };
  if (!raw || raw.length > 64_000) return empty;
  try {
    const saved = JSON.parse(raw);
    if (!Array.isArray(saved?.turns)) return empty;
    return {
      language: /** @type {Language} */ (Object.hasOwn(languages, saved.language) ? saved.language : 'en'),
      turns: saved.turns.slice(-historyLimit).filter(turn =>
        typeof turn?.question === 'string' && turn.question.trim() && turn.question.length <= questionLimit &&
        entries.has(turn.id) && Object.hasOwn(languages, turn.language)),
    };
  } catch {
    return empty;
  }
}
