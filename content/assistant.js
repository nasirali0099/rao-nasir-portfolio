import { profile, certifications, experience, awards, education } from './profile.js';
import { projects } from './projects.js';
import { servicePages } from './service-pages.js';
import { services } from './services.js';
import { assistantLiveProjects, assistantPricing, educationProjectReferences } from './assistant-config.js';
import { alternatePhrases, assistantQuestions, localizedQuestions, questionCategories } from './assistant-questions.js';
import { answerTranslations } from './assistant-translations.js';

const hire = { en: 'Hire Me', ur: 'ملازمت یا پروجیکٹ پر بات کریں', href: '/contact/', conversion: 'assistant_hire_click' };
const email = { en: 'Email', ur: 'ای میل', href: `mailto:${profile.email}`, conversion: 'assistant_contact_click' };
const whatsapp = { en: 'WhatsApp', ur: 'واٹس ایپ', href: profile.links.WhatsApp, conversion: 'assistant_contact_click' };
const cv = { en: 'Download CV', ur: 'سی وی ڈاؤن لوڈ کریں', href: profile.resume, download: true };
const work = { en: 'View Projects', ur: 'پروجیکٹس دیکھیں', href: '/work/' };
const linkedIn = { en: 'LinkedIn', ur: 'لنکڈ اِن', href: profile.links.LinkedIn };
const github = { en: 'GitHub', ur: 'گٹ ہب', href: profile.links.GitHub };
const portfolio = { en: 'Portfolio', ur: 'پورٹ فولیو', href: '/' };
const upwork = { en: 'Hire on Upwork', href: profile.links.Upwork, conversion: 'assistant_contact_click' };
const fiverr = { en: 'Hire on Fiverr', href: profile.links.Fiverr, conversion: 'assistant_contact_click' };
const quote = { en: 'Request a Quote', href: '/contact/?service=Freelance%20project#contact', conversion: 'assistant_quote_request' };
const requirements = { en: 'Submit Project Requirements', href: '/contact/#contact', conversion: 'assistant_project_start' };
const remote = { en: 'Remote work details', ur: 'ریموٹ کام کی تفصیلات', href: '/remote-work/' };
const serviceLink = (en, slug) => ({ en, href: `/services/${slug}/` });

export function assistantKnowledge(bookingUrl = '') {
  const meeting = bookingUrl ? [{ en: 'Book a Meeting', ur: 'ملاقات بک کریں', href: bookingUrl, conversion: 'assistant_contact_click' }] : [];
  const interview = bookingUrl ? [{ en: 'Schedule Interview', href: bookingUrl, conversion: 'assistant_interview_request' }] : [];
  const cardeye = projects.find(project => project.slug === 'cardeye');
  const repairdesk = projects.find(project => project.slug === 'repairdesk');
  const entries = [
    {
      id: 'experience', terms: ['experience', 'years', 'background', 'career', 'employment history', 'about rao', 'who is rao', 'who are you', 'tajurba', 'kitne saal', 'تجربہ', 'کتنے سال', 'تعرف'],
      en: `${profile.name} is a ${profile.title} based in ${profile.location}. ${profile.description.replace(/^I build/, 'Rao builds')} His portfolio lists roles at ${experience.map(job => job.company).join(', ')}.`,
      ur: `راؤ ناصر ${profile.location} میں مقیم سینئر فل اسٹیک ڈویلپر ہیں۔ انہیں PHP اور Laravel میں سات سال سے زیادہ کا تجربہ ہے، جس میں بیک اینڈ، Vue.js انٹرفیس، ادائیگیاں، SaaS اور API انٹیگریشن شامل ہیں۔`,
      links: [{ en: 'View experience', ur: 'تجربہ دیکھیں', href: '/#experience' }, cv],
    },
    {
      id: 'skills', terms: ['skills', 'technical skills', 'tech stack', 'technologies', 'technology stack', 'expertise', 'stack', 'مہارت', 'ٹیکنالوجی', 'skills kya', 'maharat'],
      en: 'Rao works with PHP, Laravel, Vue.js, REST APIs, MySQL and Redis. His documented work includes payment integrations, SaaS, webhooks, queues and database performance.',
      ur: 'راؤ PHP، Laravel، Vue.js، REST APIs، MySQL اور Redis کے ساتھ کام کرتے ہیں۔ ان کے پورٹ فولیو میں ادائیگیوں کی انٹیگریشن، SaaS، ویب ہُکس، کیوز اور ڈیٹابیس کی کارکردگی کا کام شامل ہے۔',
      links: [work, cv],
    },
    {
      id: 'services', terms: ['services', 'what do you offer', 'what can you build', 'help with a project', 'consulting', 'service offerings', 'khidmat', 'خدمات', 'کیا بنا سکتے'],
      en: 'Rao offers full-stack Laravel and Vue.js development, backend and API engineering, payment gateway integration, SaaS development, database optimization, workflow automation and AI integration.',
      ur: 'راؤ فل اسٹیک Laravel اور Vue.js ڈویلپمنٹ، بیک اینڈ اور API انجینئرنگ، پیمنٹ گیٹ وے انٹیگریشن، SaaS، ڈیٹابیس کی بہتری، ورک فلو آٹومیشن اور AI انٹیگریشن کی خدمات پیش کرتے ہیں۔',
      links: [{ en: 'View services', ur: 'خدمات دیکھیں', href: '/services/' }, hire],
    },
    {
      id: 'projects', terms: ['projects', 'case studies', 'portfolio', 'examples of your work', 'show me your work', 'نمونے', 'پروجیکٹس', 'پراجیکٹس', 'منصوبے'],
      en: 'Start with CardEye for a multi-provider payment gateway and RepairDesk for Laravel/Yii2, Vue.js and point-of-sale SaaS work. The case studies describe what Rao contributed.',
      ur: 'متعدد پیمنٹ فراہم کنندگان کے کام کے لیے CardEye اور Laravel/Yii2، Vue.js اور پوائنٹ آف سیل SaaS کے لیے RepairDesk دیکھیں۔ کیس اسٹڈیز راؤ کے ذاتی کام کی وضاحت کرتی ہیں۔',
      links: [work, ...[cardeye, repairdesk].filter(Boolean).map(project => ({ en: project.name, ur: project.name, href: `/work/${project.slug}/` }))],
    },
    ...[
      { project: cardeye, terms: ['cardeye', 'card eye'], ur: 'CardEye میں راؤ نے Laravel پر پیمنٹ فراہم کنندگان اور ڈیجیٹل والٹس، ریفنڈز، چارج بیکس، فراڈ اور شناخت کی تصدیق کے ساتھ ساتھ ٹرانزیکشن رپورٹنگ پر کام کیا۔' },
      { project: repairdesk, terms: ['repairdesk', 'repair desk', 'point of sale', 'pos'], ur: 'RepairDesk میں راؤ نے Laravel اور Yii2 ورک فلو، MySQL اسکیموں، REST APIs اور Vue.js ڈیش بورڈ پر کام کیا۔ ان کی ذمہ داریوں میں ضروریات، ٹیسٹنگ، مسائل کی تشخیص اور ڈیپلائمنٹ بھی شامل تھے۔' },
    ].flatMap(({ project, terms, ur }) => project ? [{
      id: project.slug, terms, en: `On ${project.name}, Rao ${project.contributions.map(sentence => sentence[0].toLowerCase() + sentence.slice(1).replace(/\.$/, '')).join('; ')}.`, ur,
      links: [{ en: project.name, ur: project.name, href: `/work/${project.slug}/` }],
    }] : []),
    ...[
      { id: 'full-stack', slug: 'laravel-development', terms: ['full stack', 'fullstack', 'laravel', 'vue', 'vuejs', 'frontend', 'legacy modernization', 'فل اسٹیک', 'لاراول', 'ویو', 'فرنٹ اینڈ'], ur: 'راؤ Laravel اور Vue.js کے ساتھ فل اسٹیک فیچرز، ڈیش بورڈ، PHP APIs اور SaaS ورک فلو بناتے ہیں اور موجودہ ایپلیکیشنز کو جدید بنانے میں مدد دیتے ہیں۔' },
      { id: 'backend', slug: 'backend-development', terms: ['backend', 'back end', 'php', 'queues', 'redis', 'mysql', 'database', 'بیک اینڈ', 'پی ایچ پی', 'ڈیٹابیس'], ur: 'راؤ PHP اور Laravel بیک اینڈ، REST APIs، ڈیٹابیس ماڈل اور بیک گراؤنڈ جابز تیار کرتے ہیں۔' },
      { id: 'payments', slug: 'payment-gateway-integration', terms: ['fintech', 'fin tech', 'payment', 'payments', 'payment gateway', 'stripe', 'worldpay', 'checkout com', 'apple pay', 'google pay', 'reconciliation', 'refund', 'chargeback', 'پیمنٹ', 'ادائیگی', 'ادائیگیوں', 'فن ٹیک', 'گیٹ وے'], ur: 'راؤ Laravel میں پیمنٹ گیٹ ویز، چیک آؤٹ APIs، تصدیق شدہ ویب ہُکس، ریفنڈ اور سیٹلمنٹ ریکنسیلی ایشن پر کام کرتے ہیں۔ CardEye اس کام کی مثال ہے۔' },
      { id: 'saas', slug: 'saas-development', terms: ['saas', 'software as a service', 'multi tenant', 'multitenancy', 'subscriptions', 'ساس'], ur: 'راؤ Laravel پر SaaS بنانے اور بڑھانے میں مدد دیتے ہیں، جس میں اکاؤنٹس کی علیحدگی، اجازتیں اور API ورک فلو شامل ہیں۔' },
      { id: 'api', slug: 'api-integration', terms: ['api', 'apis', 'rest', 'rest api', 'webhooks', 'api integration', 'third party', 'shopify', 'hubspot', 'اے پی آئی', 'انٹیگریشن', 'ویب ہک'], ur: 'راؤ ادائیگیوں، ای کامرس، ٹریول اور کاروباری ورک فلو کے لیے Laravel ایپلیکیشنز کو دوسری سروسز کی APIs سے جوڑتے ہیں۔' },
      { id: 'automation', slug: 'business-automation', terms: ['automation', 'workflow', 'scheduled jobs', 'business automation', 'آٹومیشن', 'خودکار', 'ورک فلو'], ur: 'راؤ ڈیٹا انٹری، شیڈولڈ جابز، رپورٹنگ اور ٹیموں کے درمیان کام کی منتقلی کو Laravel کے ذریعے خودکار بنانے میں مدد دیتے ہیں۔' },
      { id: 'ai', slug: 'ai-integration', terms: ['ai', 'artificial intelligence', 'ai development', 'ai integration', 'ai automation', 'llm', 'openai', 'chatgpt', 'structured output', 'tool calling', 'مصنوعی ذہانت', 'اے آئی', 'اے ائی'], ur: 'راؤ AI فیچرز میں LLM API انٹیگریشن، ساختہ JSON کی توثیق، انسانی جائزے اور متبادل ورک فلو کی منصوبہ بندی کرتے ہیں۔ پورٹ فولیو کا Workflow Router ڈیمو مقامی قواعد پر چلتا ہے۔' },
    ].flatMap(({ id, slug, terms, ur }) => {
      const service = servicePages.find(page => page.slug === slug);
      return service ? [{
        id, terms, en: id === 'ai'
          ? 'Rao scopes AI-assisted application features and LLM API integrations with structured outputs, validation, human review and deterministic fallback. The Workflow Router is a browser demo.'
          : service.description,
        ur,
        links: [
          { en: service.service, ur: service.service, href: `/services/${slug}/` },
          ...service.projects.slice(0, 1).flatMap(projectSlug => {
            const project = projects.find(item => item.slug === projectSlug);
            return project ? [{ en: project.name, ur: project.name, href: `/work/${project.slug}/` }] : [];
          }),
          ...(id === 'ai' ? [{ en: 'Try the Workflow Router', ur: 'ورک فلو ڈیمو آزمائیں', href: '/services/ai-integration/#workflow-router' }] : []),
        ],
      }] : [];
    }),
    {
      id: 'certifications', terms: ['certification', 'certifications', 'certificates', 'credentials', 'certificate', 'سند', 'سرٹیفکیٹ', 'سرٹیفیکیشن'],
      en: `Listed certifications include ${certifications.map(([name, issuer]) => `${name} (${issuer})`).join('; ')}.`,
      ur: `پورٹ فولیو میں درج سرٹیفکیٹ: ${certifications.map(([name, issuer]) => `${name} (${issuer})`).join('، ')}۔`,
      links: [cv],
    },
    {
      id: 'availability', terms: ['availability', 'available', 'hire', 'hiring', 'recruiter', 'recruitment', 'remote', 'contract', 'full time', 'timezone', 'time zone', 'location', 'lahore', 'pakistan', 'available for work', 'kahan', 'دستیاب', 'ریموٹ', 'ملازمت', 'کنٹریکٹ', 'لاہور', 'پاکستان'],
      en: `Rao is based in ${profile.location} (${profile.timeZone}). ${profile.available ? profile.availability : 'Availability is limited. Contact Rao to confirm timing.'} Contact Rao to discuss schedule overlap or your engagement.`,
      ur: `راؤ ${profile.location} (${profile.timeZone}) میں مقیم ہیں۔ ${profile.available ? 'وہ بین الاقوامی ریموٹ ملازمتوں اور کنٹریکٹ کام کے لیے دستیاب ہیں۔' : 'دستیابی محدود ہے۔'} اوقات اور کام کی نوعیت پر بات کرنے کے لیے رابطہ کریں۔`,
      links: [hire, { en: 'Remote work details', ur: 'ریموٹ کام کی تفصیلات', href: '/remote-work/' }, linkedIn],
    },
    {
      id: 'contact', terms: ['contact', 'email', 'whatsapp', 'phone number', 'talk to rao', 'booking', 'book a call', 'book a meeting', 'meeting', 'calendly', 'linkedin', 'schedule a call', 'get in touch', 'rabta', 'رابطہ', 'ای میل', 'واٹس ایپ', 'ملاقات'],
      en: `You can email Rao at ${profile.email}, message him on WhatsApp or send a hiring or project inquiry through the contact page.${meeting.length ? ' A meeting booking link is also available.' : ''}`,
      ur: `راؤ سے ${profile.email}، واٹس ایپ یا ویب سائٹ کے رابطہ فارم کے ذریعے بات کریں۔${meeting.length ? ' ملاقات بک کرنے کا لنک بھی موجود ہے۔' : ''}`,
      links: [hire, email, whatsapp, ...meeting, linkedIn],
    },
    {
      id: 'cv', terms: ['cv', 'resume', 'résumé', 'download resume', 'download cv', 'سی وی', 'ریزیومے'],
      en: 'Download Rao’s current portfolio CV below.',
      ur: 'راؤ کا تازہ پورٹ فولیو سی وی نیچے سے ڈاؤن لوڈ کریں۔',
      links: [cv, hire],
    },
    {
      id: 'fallback', terms: [],
      en: 'I couldn’t find a verified answer to that in Rao’s portfolio. You can ask Rao directly about a role, a project or anything the portfolio doesn’t cover.',
      ur: 'راؤ کے پورٹ فولیو میں اس سوال کا تصدیق شدہ جواب نہیں ملا۔ ملازمت، پروجیکٹ یا مزید معلومات کے لیے براہ راست راؤ سے رابطہ کریں۔',
      links: [hire, email, whatsapp],
    },
  ];
  const extras = [
    ['hire', 'senior developer|why hire|why should we hire', 'Rao has delivered across Laravel backends, Vue.js interfaces and production integrations. CardEye documents payment providers, refunds and risk workflows. RepairDesk documents POS APIs, data modeling and dashboards. Share the role to discuss fit.', [hire, cv, linkedIn]],
    ['industries', 'industries|sectors', 'Rao’s portfolio covers FinTech and payments, SaaS and retail operations, healthcare, commerce, travel, and publishing. Some projects are published as short overviews.', [work]],
    ['education', 'education|university|degree|study', `Rao earned a ${education.degree} at ${education.school} (${education.date}).`, [cv]],
    ['awards', 'achievements|awards|employee of the year', `Published recognitions include ${awards.map(([title, company, , date]) => `${title} from ${company} (${date})`).join(', ')}.`, [cv, work]],
    ['developers-studio', 'developers studio', experience[0].description, [cv, { en: 'CardEye case study', href: '/work/cardeye/' }]],
    ['international', 'international hiring|global remote', `Rao is based in ${profile.location} (${profile.timeZone}). ${profile.available ? profile.availability : 'Contact Rao to confirm current availability.'} Discuss the hiring or contractor arrangement and time-zone overlap with him.`, [remote, linkedIn, hire]],
    ['overlap', 'overlap|time difference|working hours', `Rao works from ${profile.location} (${profile.timeZone}). Share your team’s core hours to discuss overlap, handoffs and meeting times.`, [remote, ...meeting]],
    ['arrangement', 'part time|onsite|on site|hybrid', 'The portfolio lists international remote roles and contract work. Ask Rao to confirm part-time, hybrid or on-site arrangements for a specific opportunity.', [remote, hire]],
    ['notice', 'notice period|start date|how soon', 'A notice period and start date are unpublished. Share the intended start date with Rao to confirm timing.', [hire, ...interview]],
    ['salary', 'salary|compensation|salary expectations', 'Salary expectations are unpublished. Share the role, engagement type and compensation range with Rao to discuss fit.', [hire, ...interview]],
    ['react', 'react|reactjs|next js|nextjs', 'Rao’s public frontend case studies document Vue.js. Ask him directly about current React or Next.js requirements.', [work, hire]],
    ['database', 'query optimization|database optimization|mysql performance|performance tuning', 'Rao works on SQL queries, indexing and application performance. RepairDesk documents MySQL schema work, and CardEye includes query and reporting improvements.', [serviceLink('Database optimization', 'database-optimization'), work]],
    ['queues', 'horizon|redis queues|queue workers', 'Rao’s backend work and technical writing cover Redis-backed Laravel queues, Horizon, retries and monitoring. The guide explains how to scale workers and handle failures.', [{ en: 'Redis and Horizon guide', href: '/blog/scale-laravel-with-redis-and-horizon/' }]],
    ['cloud', 'cloud|aws|gcp|google cloud', 'Rao lists AWS Services and Google Cloud Platform certifications through Simplilearn. Ask him about specific infrastructure or production deployment requirements.', [cv]],
    ['testing', 'testing|phpunit|automated tests|regression', 'Rao uses PHPUnit for automated regression and behavior checks. His portfolio describes testing workflows and production troubleshooting at RepairDesk.', [{ en: 'RepairDesk case study', href: '/work/repairdesk/' }, serviceLink('Backend development', 'backend-development')]],
    ['security', 'security|secure backend|3d secure|3ds', 'Rao’s documented work includes MFA, OTP, identity verification and fraud controls on CardEye. The payment portfolio discusses signed webhooks and 3D Secure as integration topics. Confirm the required provider and authentication flow for your project.', [serviceLink('Payment engineering', 'payment-gateway-integration'), { en: 'CardEye case study', href: '/work/cardeye/' }]],
    ['crm', 'crm|erp|business management', 'The portfolio includes an education CRM and a master-agent CRM and FinTech portal. For a full ERP implementation, share the modules and integrations you need so Rao can assess the scope.', [{ en: 'Education CRM overview', href: '/work/education-management-crm/' }, quote]],
    ['ecommerce', 'e commerce|ecommerce|storefront', 'Rao’s public work includes Shopify API integration for storefront data and connected business workflows. Share your catalog, orders or fulfillment use case to discuss implementation.', [{ en: 'Shopify integration overview', href: '/work/shopify-integration/' }, serviceLink('API integration', 'api-integration')]],
    ['maintenance', 'maintenance|bugs|bug fixing|ongoing support|technical support', services.find(([, title]) => title === 'Bug Fixing & Application Maintenance')?.[2] + ' Ask about ongoing support and handover for your application.', [quote, hire]],
    ['modernization', 'upgrade laravel|modernization|legacy|upgrade an existing laravel', 'Rao offers staged Laravel modernization with a codebase assessment, migration planning and regression coverage. Share your current PHP and Laravel versions and the workflows that need to stay available.', [serviceLink('Laravel development', 'laravel-development'), quote]],
    ['ai-tools', 'ai development tools|chatgpt for development|ai tooling', 'The portfolio lists ChatGPT as an engineering aid for architecture exploration, debugging, test ideas and documentation. The local Workflow Router illustrates validation and human review in an AI-assisted workflow.', [{ en: 'AI integration and demo', href: '/services/ai-integration/#workflow-router' }]],
    ['wallets', 'payment providers|digital wallets|apple pay and google pay', 'CardEye documents Rao’s integration of Stripe, Worldpay, Checkout.com, Apple Pay and Google Pay in a multi-provider gateway. Share your intended providers, wallets and checkout flow for an estimate.', [{ en: 'CardEye case study', href: '/work/cardeye/' }, quote]],
    ['identity', 'kyc|kyb|aml|fraud prevention', 'Rao worked on fraud scoring and identity verification in FinTech. The portfolio lists Onfido for KYC and KYB, and Alice Biometrics for verification and AML workflows. Regulatory obligations depend on the product and jurisdiction.', [{ en: 'CardEye case study', href: '/work/cardeye/' }, { en: 'Identity and risk integrations', href: '/services/#integrations' }]],
    ['webhooks', 'secure payment webhooks|signed events|webhook validation', 'Rao scopes payment webhooks around signature verification, duplicate-event handling, safe retries and traceable state updates. The technical guide explains those patterns.', [{ en: 'Secure webhook guide', href: '/blog/secure-webhooks-in-laravel/' }, serviceLink('Payment gateway integration', 'payment-gateway-integration')]],
    ['settlements', 'refunds and settlements|settlement reports|reconciliation', 'Rao worked on refund, chargeback and transaction reporting workflows on CardEye. Settlement reconciliation is a scoped payment service. Confirm the settlement files and exceptions your finance team needs to handle.', [{ en: 'CardEye case study', href: '/work/cardeye/' }, quote]],
    ['billing', 'subscription billing|recurring billing', 'Rao offers Laravel SaaS development that can include subscription states, billing and administrative workflows. Confirm your provider, plans and tenant access rules before scoping the work.', [serviceLink('SaaS development', 'saas-development'), quote]],
    ['education-projects', 'vertx learning|vertx robotics|istudypk|i study pk', 'Rao’s portfolio documents an Education Management CRM overview. His role on Vertx Learning or iStudyPK is unpublished. Ask Rao to confirm what he can share about those projects.', [{ en: 'Education CRM overview', href: '/work/education-management-crm/' }, ...educationProjectReferences, hire]],
    ['trading', 'trading|paper orders|market data', 'The Trading & Market-Data Engineering Lab is a browser demonstration with synthetic prices and paper orders. It illustrates market-data and order flows without live brokerage execution.', [{ en: 'Trading Lab', href: '/labs/trading-market-data/' }]],
    ['pricing', 'hourly rate|fixed price|pricing|how much|rates|cost', assistantPricing.published || 'Rao does not publish a standard rate. Request a personalized quote with your scope, current stack, deadline and any required support.', [quote, requirements]],
    ['freelance', 'freelance|monthly contracts|short term|long term', `${profile.available ? profile.availability : 'Contact Rao to confirm availability.'} Share the scope, duration and support needs to discuss a short project, longer engagement or recurring arrangement.`, [hire, upwork, fiverr]],
    ['quote', 'quote|estimate|project requirements', 'For a useful estimate, share the goal, whether the application exists, your stack, integrations, budget range and expected timeline. The assistant can help organize a draft.', [quote, requirements]],
    ['marketplaces', 'upwork|fiverr|freelance marketplace', 'You can discuss freelance work with Rao through his public Upwork or Fiverr profiles, or use the portfolio contact form.', [upwork, fiverr, hire]],
    ['booking', 'book a meeting|booking|calendly', meeting.length ? 'Use Rao’s existing booking page to choose a meeting time.' : 'Contact Rao directly to arrange a meeting.', [...meeting, email]],
    ['interview', 'interview|recruiter call', 'Share the role, organization and your preferred contact details. Recruiters can review Rao’s CV and LinkedIn before requesting an interview.', [cv, linkedIn, ...interview, hire]],
    ['github', 'github|repositories|source code', 'Rao’s GitHub profile is the place to browse public repositories and activity.', [github, work]],
    ['linkedin', 'linkedin|professional profile', 'Rao’s LinkedIn profile lists his professional background and provides a direct way to reach him.', [linkedIn, cv]],
    ['portfolio', 'portfolio homepage|portfolio website', 'Use the portfolio homepage for Rao’s experience, featured work and contact options.', [portfolio, work]],
  ];
  const additional = extras.map(([id, terms, en, links]) => ({ id: String(id), terms: String(terms).split('|'), en: String(en), links: /** @type {AssistantLink[]} */ (links) }));
  const projectCards = projects.map(project => ({
    id: project.slug, title: project.name, summary: project.summary,
    href: `/work/${project.slug}/`, live: assistantLiveProjects[project.slug],
    overview: Boolean(project.overviewOnly), tags: (project.tags || []).slice(0, 4),
  }));
  const known = new Set(entries.map(entry => entry.id));
  const projectEntries = projects.filter(project => !known.has(project.slug)).map(project => ({
    id: project.slug,
    terms: [project.name, ...(project.slug === 'education-management-crm' ? ['education crm'] : [])],
    en: [project.summary, project.role?.replace(/^I /, 'Rao '), project.contributions?.slice(0, 2).join(' '),
      project.overviewOnly ? 'The portfolio publishes this as an overview with limited contribution detail.' : 'Read the case study for Rao’s documented contribution.'].filter(Boolean).join(' '),
    links: [{ en: project.name, href: `/work/${project.slug}/` }],
  }));
  const allEntries = [...entries, ...additional, ...projectEntries].map(entry => ({
    ...entry,
    terms: [...entry.terms.filter(term => entry.id !== 'contact' || !['linkedin', 'calendly', 'booking', 'book a meeting'].includes(term)), ...(alternatePhrases[entry.id] || [])],
    translations: entry.id === 'availability' && profile.available ? {
      es: `Rao está en ${profile.location} (${profile.timeZone}) y está abierto a puestos remotos internacionales y contratos. Consulta con él la coincidencia de horarios.`,
      de: `Rao lebt in ${profile.location} (${profile.timeZone}) und ist offen für internationale Remote-Stellen und Auftragsarbeit. Besprechen Sie passende Arbeitszeiten direkt mit ihm.`,
      fr: `Rao est basé à ${profile.location} (${profile.timeZone}) et ouvert aux postes à distance et missions internationales. Discutez directement des horaires communs.`,
      ar: `يقيم راؤ في ${profile.location} (${profile.timeZone}) وهو منفتح على الوظائف الدولية عن بعد والعمل بعقود. ناقش معه توافق أوقات العمل.`,
    } : entry.id === 'pricing' && !assistantPricing.published ? {
      es: 'Rao no publica una tarifa estándar. Pide un presupuesto personalizado con el alcance y el plazo.',
      de: 'Rao veröffentlicht keinen Standardpreis. Fragen Sie mit Umfang und Frist ein individuelles Angebot an.',
      fr: 'Rao ne publie pas de tarif standard. Demandez un devis en précisant le périmètre et le délai.',
      ar: 'لا ينشر راؤ سعراً ثابتاً. اطلب عرض سعر مخصّصاً مع نطاق المشروع والموعد المطلوب.',
    } : answerTranslations[entry.id],
    previews: entry.id === 'projects' ? ['cardeye', 'repairdesk', 'forborga']
      : projectCards.some(project => project.id === entry.id) ? [entry.id] : [],
  }));
  const questions = assistantQuestions.map(question => {
    const locales = localizedQuestions[question.answer];
    const firstInCategory = assistantQuestions.find(item => item.category === question.category && item.answer === question.answer) === question;
    return firstInCategory && locales
      ? { ...question, ur: locales[0], es: locales[1], de: locales[2], fr: locales[3], ar: locales[4] }
      : question;
  });
  return { entries: allEntries, questions, categories: questionCategories, projects: projectCards,
    actions: /** @type {AssistantLink[]} */ ([hire, work, cv, whatsapp, email, ...meeting, linkedIn]),
    profiles: /** @type {AssistantLink[]} */ ([portfolio, github, linkedIn]), email: profile.email, whatsapp: profile.links.WhatsApp,
    recruiter: /** @type {AssistantLink[]} */ ([cv, linkedIn, ...interview]),
  };
}

/** @typedef {{ en: string, ur?: string, href: string, conversion?: string, download?: boolean }} AssistantLink */
