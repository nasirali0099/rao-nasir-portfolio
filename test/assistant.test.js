import { test } from 'node:test';
import assert from 'node:assert/strict';
import Fuse from 'fuse.js/min-basic';
import { assistantKnowledge } from '../content/assistant.js';
import { profile } from '../content/profile.js';
import { createAssistantSearch, createQuestionIndex, relatedQuestions, historyLimit, questionLimit, restoreAssistantHistory } from '../assets/assistant-search.js';
import { bookingLink } from '../scripts/site.js';

const knowledge = assistantKnowledge(bookingLink);
const answer = createAssistantSearch(knowledge.entries, Fuse, knowledge.questions);

test('matches portfolio questions through phrases, synonyms, intent, and typos', () => {
  const examples = [
    ['How many years of professional experience does Rao have?', 'experience'],
    ['Tell me about his tech stack', 'skills'],
    ['What do you offer?', 'services'],
    ['Show me examples of your work', 'projects'],
    ['What did Rao build at CardEye?', 'cardeye'],
    ['Tell me about Repair Desk’s Vue.js dashboards', 'repairdesk'],
    ['Can he help with full-stack Laravel development?', 'full-stack'],
    ['Does Rao do back-end engineering?', 'backend'],
    ['Who can help with a payment gateway or Stripe?', 'payments'],
    ['Can he develop a multi-tenant application?', 'saas'],
    ['Does he do third-party API integration?', 'api'],
    ['Can he help with business automation?', 'automation'],
    ['What AI services are offered?', 'ai'],
    ['Has he received any certificates?', 'certifications'],
    ['Can I hire Rao for a remote Laravel role?', 'availability'],
    ['How can I schedule a call?', 'contact'],
    ['Can I download a résumé?', 'cv'],
    ['Laravell?', 'full-stack'],
    ['certifcation', 'certifications'],
  ];
  for (const [question, id] of examples) assert.deepEqual(answer(question, 'en'), { id, language: 'en' }, question);
});

test('answers in Urdu and uses the selected language with Roman Urdu and English input', () => {
  for (const [question, id] of [
    ['راؤ کو کتنا تجربہ ہے؟', 'experience'],
    ['کیا راؤ ریموٹ کام کے لیے دستیاب ہیں؟', 'availability'],
    ['اے آئی کی خدمات کیا ہیں؟', 'ai'],
    ['میں رابطہ کیسے کروں؟', 'contact'],
    ['rabta?', 'contact'],
    ['CardEye?', 'cardeye'],
  ]) assert.deepEqual(answer(question, 'ur'), { id, language: 'ur' }, question);
  assert.deepEqual(answer('راؤ کا تجربہ؟', 'en'), { id: 'experience', language: 'ur' });
});

test('unknown and unpublished details fall back to verified contact options', () => {
  for (const question of ['What is the weather in Tokyo?', 'US work authorization for remote work', 'What is your favorite book?', '', 'x'.repeat(questionLimit + 1)]) {
    assert.equal(answer(question, 'en').id, 'fallback', question);
  }
  const fallback = knowledge.entries.find(entry => entry.id === 'fallback');
  assert.deepEqual(fallback.links.map(link => link.href), ['/contact/', `mailto:${profile.email}`, profile.links.WhatsApp]);
  assert.ok(knowledge.actions.some(link => link.href === bookingLink));
  assert.ok(!assistantKnowledge().actions.some(link => link.en === 'Book a Meeting'));
  assert.ok(knowledge.entries.find(entry => entry.id === 'ai').en.includes('browser demo'));
});

test('restores only bounded history with known answer references', () => {
  const ids = new Set(knowledge.entries.map(entry => entry.id));
  const valid = { question: '<b>Hello</b>', id: 'fallback', language: 'ur' };
  const raw = JSON.stringify({ language: 'ur', turns: [...Array(historyLimit + 2).fill(valid), null, { ...valid, id: 'unknown' }, { ...valid, question: 'x'.repeat(questionLimit + 1) }] });
  const restored = restoreAssistantHistory(raw, ids);
  assert.equal(restored.language, 'ur');
  assert.equal(restored.turns.length, historyLimit - 3);
  assert.deepEqual(restored.turns[0], valid);
  assert.deepEqual(restoreAssistantHistory('invalid JSON', ids), { language: 'en', turns: [] });
});

test('publishes at least 100 distinct questions across all 11 categories and routes every question', () => {
  assert.ok(new Set(knowledge.questions.map(item => item.en)).size >= 100);
  assert.equal(knowledge.categories.length, 11);
  for (const category of knowledge.categories) {
    assert.ok(knowledge.questions.filter(item => item.category === category.id).length >= 4);
  }
  const ids = new Set(knowledge.entries.map(entry => entry.id));
  for (const question of knowledge.questions) {
    assert.ok(ids.has(question.answer), question.en);
    assert.equal(answer(question.en, 'en').id, question.answer, question.en);
  }
});

test('offers localized completions, follows project context, and distinguishes pricing from salary', () => {
  const index = createQuestionIndex(knowledge.questions, Fuse);
  assert.ok(index.suggest('pasarelas').some(question => question.answer === 'payments'));
  assert.ok(index.suggest('certifcation').some(question => question.answer === 'certifications'));
  const prompts = [
    ['¿Está Rao disponible para trabajar en remoto?', 'es', 'availability'],
    ['Welche technischen Fähigkeiten hat Rao?', 'de', 'skills'],
    ['Puis-je demander un devis ?', 'fr', 'quote'],
    ['ما مهارات راؤ التقنية؟', 'ar', 'skills'],
    ['Are you available remotely?', 'en', 'availability'],
    ['Can I hire you remotely?', 'en', 'availability'],
    ['Can you work for a US company?', 'en', 'international'],
    ['What is Rao’s Laravel hourly rate?', 'en', 'pricing'],
    ['What salary are you looking for?', 'en', 'salary'],
  ];
  for (const [question, locale, id] of prompts) assert.deepEqual(answer(question, locale), { id, language: locale }, question);
  assert.equal(answer('What technologies did he use there?', 'en', 'repairdesk').id, 'repairdesk');
  assert.ok(relatedQuestions(knowledge.questions, 'cardeye').some(question => question.answer === 'settlements'));
  assert.equal(knowledge.entries.find(entry => entry.id === 'education-projects').previews.length, 0);
});
