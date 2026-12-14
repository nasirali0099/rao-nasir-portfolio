// Each row maps a public question to a reviewed answer ID. The first five rows in a topic are featured.
const topics = [
  ['popular', 'Popular Questions', '★', `
experience|What is Rao’s professional experience?
availability|Is Rao available for remote work?
hire|Why should we hire Rao?
cv|Can I download his CV?
contact|How can I hire him?
skills|Which technologies does Rao use most?
projects|Where should I start exploring the portfolio?
ai|What can Rao help me integrate with AI?
quote|How do I discuss a new project with Rao?
`],
  ['about', 'About Me', '○', `
experience|Who is Rao Nasir?
experience|What kind of developer is Rao?
availability|Where is Rao based?
education|What did Rao study?
certifications|What certifications has Rao earned?
industries|Which industries has Rao worked in?
awards|Has Rao received any engineering awards?
experience|What is Rao’s professional background?
`],
  ['experience', 'Professional Experience', '◇', `
experience|How many years of experience does he have?
industries|What industries has he worked in?
hire|What makes Rao different from other developers?
awards|What are his professional achievements?
international|Has Rao worked with international clients?
developers-studio|What did Rao do at Developers Studio?
repairdesk|What was his role at RepairDesk?
doctorfindy|What healthcare engineering work has he done?
cardeye|Which project best demonstrates his payment experience?
`],
  ['skills', 'Technical Skills', '⌘', `
skills|What are Rao’s technical skills?
full-stack|Is Rao a full-stack developer?
backend|Is Rao a backend developer?
full-stack|Does he have PHP and Laravel experience?
full-stack|Does he have Vue.js experience?
react|Does he work with React and Next.js?
ai|Can he develop AI-powered applications?
api|Can he develop RESTful APIs?
database|Does he have database optimization experience?
queues|Does he have Redis and Horizon experience?
backend|Can he develop scalable web applications?
cloud|Does Rao have cloud experience?
testing|What testing tools does he use?
security|How does he ensure application security?
api|Can he integrate third-party APIs?
`],
  ['recruiters', 'Recruiters & Jobs', '◇', `
availability|Is he open to new job opportunities?
availability|Is he available for full-time work?
international|Can he work with USA-based companies?
overlap|Can he overlap with international time zones?
interview|Can I schedule an interview?
arrangement|Is he available for part-time work?
freelance|Is he available for freelance work?
arrangement|Is he available for on-site jobs in Lahore?
international|Can he work with UK-based companies?
international|Can he work with European companies?
international|Can he work with Canadian or Australian companies?
notice|What is his notice period?
salary|What are his salary expectations?
cv|Where can I get his CV?
hire|Why is he a good fit for a senior developer position?
international|Do you work from home?
`],
  ['services', 'Development Services', '⌘', `
services|What services does Rao offer?
full-stack|Can he build a complete web application?
saas|Can he build a SaaS platform?
crm|Can he develop CRM or ERP systems?
ecommerce|Can he develop e-commerce applications?
full-stack|Can he build admin dashboards?
security|Can he develop secure backend systems?
maintenance|Can he fix existing application bugs?
modernization|Can he upgrade an existing Laravel project?
database|Can he improve application performance?
modernization|Can he maintain legacy applications?
api|Can he integrate third-party services?
maintenance|Can he provide ongoing technical support?
`],
  ['ai', 'AI & Automation', '✦', `
ai|Can Rao develop an AI chatbot?
ai|Can he integrate AI into existing software?
automation|Can he automate business workflows?
ai|Can he develop AI-powered web applications?
ai|Can he integrate AI APIs?
automation|Can he automate repetitive administrative tasks?
ai|Can he build intelligent dashboards?
automation|Can he develop custom automation tools?
ai-tools|What AI development tools does he use?
automation|Can he help businesses improve productivity through automation?
ai|How does the Workflow Router demo work?
`],
  ['payments', 'FinTech & Payments', '▤', `
payments|Does Rao have FinTech experience?
payments|Can he develop a payment gateway?
wallets|Can he integrate Stripe?
wallets|Can he integrate Apple Pay and Google Pay?
identity|Can he implement KYC and KYB?
identity|Does he have AML and fraud prevention experience?
payments|Can he develop payment routing systems?
webhooks|Can he implement secure payment webhooks?
wallets|Can he integrate multiple payment service providers?
settlements|Can he implement refunds and settlements?
security|Does he have experience with 3D Secure verification?
billing|Can he integrate subscription billing?
settlements|Can Rao improve payment reconciliation?
`],
  ['projects', 'Previous Projects', '▧', `
projects|What are Rao’s previous projects?
cardeye|Tell me about CardEye.
repairdesk|Tell me about RepairDesk.
forborga|What did Rao build for Forborga?
doctorfindy|What did Rao contribute to DoctorFindy?
osteosynthesis|What did Rao do on Osteosynthesis?
education-management-crm|Has he developed education management systems?
airline-booking-system|Has he worked on airline booking systems?
sabre-flight-integration|Has he integrated the Sabre flight API?
shopify-integration|What did he work on in the Shopify integration?
firebase-real-time-chat|Has he built real-time chat?
master-agent-portal|Has he worked on finance and CRM portals?
payment-ledger-management|Has he worked on payment ledgers?
trading|Can I try the trading and market-data demo?
projects|Can I view his live projects?
github|Can I see his GitHub repositories?
education-projects|Did Rao work on Vertx Learning or iStudyPK?
`],
  ['pricing', 'Pricing & Freelance', '＄', `
pricing|What is Rao’s hourly rate?
pricing|Does he offer fixed-price development?
freelance|Is he available for monthly contracts?
quote|Can I request a project estimate?
marketplaces|Can I hire him through Upwork?
freelance|Can I hire him for a short-term project?
freelance|Can I hire him for a long-term project?
maintenance|Does he provide maintenance services?
marketplaces|Can I hire him through Fiverr?
quote|What should I include when asking for a quote?
`],
  ['contact', 'Contact & Hiring', '✉', `
contact|How can I contact him?
booking|Can I book a meeting?
interview|How do I request an interview?
contact|Can I contact him on WhatsApp?
contact|What is his professional email?
linkedin|Where is his LinkedIn profile?
github|Where is his GitHub profile?
cv|Can I download his latest resume?
quote|Can I submit my project requirements?
portfolio|Where is Rao’s portfolio homepage?
`],
];

export const questionCategories = topics.map(([id, en, icon]) => ({ id, en, icon }));
export const assistantQuestions = topics.flatMap(([category, , , rows]) =>
  rows.trim().split('\n').map((row, index) => {
    const [answer, en] = row.split('|');
    return { id: `${category}-${index + 1}`, category, answer, en };
  }));

// Keep Fallback English questions searchable alongside their localized examples.
export const localizedQuestions = {
  experience: ['راؤ کو کتنا تجربہ ہے؟', '¿Cuál es la experiencia profesional de Rao?', 'Welche Berufserfahrung hat Rao?', 'Quelle est l’expérience professionnelle de Rao ?', 'ما الخبرة المهنية لراؤ؟'],
  availability: ['کیا راؤ ریموٹ کام کے لیے دستیاب ہیں؟', '¿Está Rao disponible para trabajar en remoto?', 'Ist Rao für Remote-Arbeit verfügbar?', 'Rao est-il disponible pour le télétravail ?', 'هل راؤ متاح للعمل عن بعد؟'],
  hire: ['ہم راؤ کو کیوں ملازمت دیں؟', '¿Por qué contratar a Rao?', 'Warum sollten wir Rao einstellen?', 'Pourquoi recruter Rao ?', 'لماذا نوظف راؤ؟'],
  cv: ['کیا میں راؤ کا سی وی ڈاؤن لوڈ کر سکتا ہوں؟', '¿Puedo descargar su CV?', 'Kann ich seinen Lebenslauf herunterladen?', 'Puis-je télécharger son CV ?', 'هل يمكن تنزيل سيرته الذاتية؟'],
  contact: ['میں رابطہ کیسے کروں؟', '¿Cómo puedo contactar con Rao?', 'Wie kontaktiere ich Rao?', 'Comment contacter Rao ?', 'كيف أتواصل مع راؤ؟'],
  skills: ['راؤ کی تکنیکی مہارتیں کیا ہیں؟', '¿Qué habilidades técnicas tiene Rao?', 'Welche technischen Fähigkeiten hat Rao?', 'Quelles sont les compétences techniques de Rao ?', 'ما مهارات راؤ التقنية؟'],
  services: ['راؤ کیا خدمات پیش کرتے ہیں؟', '¿Qué servicios ofrece Rao?', 'Welche Leistungen bietet Rao an?', 'Quels services Rao propose-t-il ?', 'ما الخدمات التي يقدمها راؤ؟'],
  ai: ['AI انٹیگریشن کی خدمات کیا ہیں؟', '¿Puede integrar inteligencia artificial?', 'Kann Rao KI integrieren?', 'Rao peut-il intégrer l’intelligence artificielle ?', 'هل يستطيع راؤ دمج الذكاء الاصطناعي؟'],
  automation: ['کیا راؤ ورک فلو خودکار بنا سکتے ہیں؟', '¿Puede automatizar procesos?', 'Kann Rao Abläufe automatisieren?', 'Peut-il automatiser des processus ?', 'هل يستطيع أتمتة سير العمل؟'],
  payments: ['پیمنٹ گیٹ وے کے بارے میں بتائیں', '¿Tiene experiencia con pasarelas de pago?', 'Hat Rao Erfahrung mit Zahlungssystemen?', 'Rao connaît-il les passerelles de paiement ?', 'هل لدى راؤ خبرة في بوابات الدفع؟'],
  projects: ['راؤ کے پروجیکٹس کون سے ہیں؟', '¿Qué proyectos ha hecho Rao?', 'An welchen Projekten hat Rao gearbeitet?', 'Sur quels projets Rao a-t-il travaillé ?', 'ما مشاريع راؤ السابقة؟'],
  pricing: ['راؤ کی فی گھنٹہ فیس کیا ہے؟', '¿Cuál es la tarifa por hora?', 'Wie hoch ist sein Stundensatz?', 'Quel est son tarif horaire ?', 'ما سعر الساعة لدى راؤ؟'],
  interview: ['کیا میں انٹرویو بک کر سکتا ہوں؟', '¿Puedo programar una entrevista?', 'Kann ich ein Vorstellungsgespräch vereinbaren?', 'Puis-je planifier un entretien ?', 'هل يمكن تحديد موعد مقابلة؟'],
  quote: ['کیا میں قیمت کا تخمینہ لے سکتا ہوں؟', '¿Puedo solicitar un presupuesto?', 'Kann ich ein Angebot anfragen?', 'Puis-je demander un devis ?', 'هل يمكن طلب عرض سعر؟'],
  certifications: ['راؤ کے پاس کون سے سرٹیفکیٹ ہیں؟', '¿Qué certificaciones tiene Rao?', 'Welche Zertifikate hat Rao?', 'Quelles certifications Rao possède-t-il ?', 'ما شهادات راؤ؟'],
};

export const alternatePhrases = {
  availability: ['work from home', 'available remotely', 'hire you remotely', 'remote developer available', 'teletrabajo', 'trabajo remoto', 'fernarbeit', 'teletravail', 'travail a distance', 'العمل عن بعد'],
  international: ['us company', 'usa company', 'usa based', 'us based', 'uk based', 'european companies', 'canadian company', 'australian company', 'international clients', 'us jobs'],
  overlap: ['working hours', 'overlap', 'time zone overlap', 'timezone overlap'],
  projects: ['most significant project', 'live projects', 'proyectos', 'projekte', 'projets', 'مشاريع'],
  quote: ['get a quote', 'request a quote', 'project estimate', 'submit requirements', 'presupuesto', 'angebot', 'devis', 'عرض سعر'],
  pricing: ['prices', 'pricing', 'hourly rate', 'stundensatz', 'tarifa', 'tarif', 'سعر الساعة', 'فی گھنٹہ فیس'],
  interview: ['schedule interview', 'schedule an interview', 'interview', 'entretien', 'vorstellungsgesprach', 'entrevista', 'مقابلة', 'انٹرویو'],
  cv: ['curriculum', 'lebenslauf', 'سيرة ذاتية'],
  payments: ['pagos', 'zahlungen', 'paiements', 'الدفع'],
  contact: ['contactar', 'kontakt', 'contacter', 'تواصل'],
  experience: ['experiencia profesional', 'berufserfahrung', 'experience professionnelle', 'الخبرة المهنية'],
  skills: ['habilidades tecnicas', 'technische fahigkeiten', 'competences techniques', 'المهارات التقنية'],
  services: ['servicios de desarrollo', 'entwicklungsleistungen', 'services de developpement', 'خدمات التطوير'],
  ai: ['inteligencia artificial', 'kuenstliche intelligenz', 'kunstliche intelligenz', 'intelligence artificielle', 'الذكاء الاصطناعي'],
  automation: ['automatizacion de procesos', 'automatisierung', 'automatisation', 'أتمتة سير العمل'],
};
