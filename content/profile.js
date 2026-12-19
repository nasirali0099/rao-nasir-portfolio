const whatsappMessage = 'Hello! I’m interested in your services. Can you please provide more information?';

export const profile = {
  name: 'Rao Nasir',
  title: 'Senior Laravel Engineer',
  specialties: 'Payments, APIs & Vue.js',
  description: 'I help teams fix payment failures, connect business systems and speed up Laravel applications. My 7 years in software engineering include payment processing at CardEye and point-of-sale software at RepairDesk.',
  siteUrl: 'https://rao-nasir-dev.vercel.app',
  email: 'raonasir7860@gmail.com',
  phone: '+923358733954',
  location: 'Lahore, Pakistan',
  timeZone: 'UTC+5',
  resume: '/assets/rao_nasir_senior_laravel_engineer_resume.pdf',
  portrait: '/assets/media/rao-nasir.webp',
  portraitSmall: '/assets/media/rao-nasir-small.webp',
  gitHubUser: 'nasirali0099',
  links: {
    GitHub: 'https://github.com/nasirali0099',
    LinkedIn: 'https://www.linkedin.com/in/rao-nasir-7860/',
    Upwork: 'https://www.upwork.com/freelancers/~01f2f054b7fd20070d',
    Fiverr: 'https://www.fiverr.com/raonasir786',
    WhatsApp: `https://wa.me/923358733954?text=${encodeURIComponent(whatsappMessage)}`,
  },
  bookingUrl: 'https://calendly.com/raonasir7860/30min',
  available: true,
  availability: 'Available for remote roles, agency subcontracting and small paid fixes.',
  engagements: [
    { title: 'Full-time remote roles', description: 'Senior full-stack and Laravel engineering roles on FinTech, payments, or SaaS product teams.', icon: 'globe', type: 'Full-time role' },
    { title: 'Contract projects', description: 'Laravel and Vue.js builds, payment and API integrations, workflow automation, or production performance work.', icon: 'tools', type: 'Contract engagement' },
  ],
};

export const metrics = [
  { value: 50, suffix: 'K+', label: 'Daily transactions supported', detail: 'Scale of the payment services I contributed to at Developers Studio.', approved: true, icon: 'credit' },
  { value: 100, prefix: '≈€', suffix: 'K', label: 'Transaction value supported', detail: 'Payment workflows I supported at Developers Studio.', approved: true, icon: 'wallet', showInImpact: false },
  { value: 50, prefix: '35–', suffix: '%', label: 'API response-time improvement', detail: 'Reported after I optimized backend services and relational queries.', approved: true, icon: 'speed' },
  { value: 16, suffix: '+', label: 'Payment providers & wallets integrated', detail: 'Includes Stripe, Worldpay, Apple Pay, and Google Pay.', approved: true, icon: 'plug' },
  { value: 7, suffix: '+', label: 'Years in software engineering', approved: true, icon: 'clock', showInImpact: false },
];


export const experience = [
  {
    title: 'Senior Software Engineer', company: 'Developers Studio', date: 'Jul 2022 – 2026',
    description: 'Developed and maintained Laravel payment services for provider integrations, refunds, chargebacks, and fraud scoring. Integrated identity-verification providers for onboarding and optimized backend services and database queries.',
    tags: ['Laravel', 'Vue.js', 'Payments', 'KYC'],
  },
  {
    title: 'Software Engineer', company: 'RepairDesk', date: 'Apr 2021 – Jun 2022',
    description: 'Designed MySQL schemas and REST APIs for repair-store operations, linking tickets, inventory, invoices, and customer records. Worked across requirements, testing, troubleshooting, and deployment, and integrated product analytics.',
    tags: ['PHP', 'Laravel', 'Yii2', 'MySQL'],
  },
  {
    title: 'Software Engineer', company: 'MsnSoft', date: 'Aug 2019 – Mar 2021',
    description: 'Built Laravel services and Vue.js dashboards for appointment scheduling, lab tests, notifications, and online consultations. Supported both patient and provider workflows.',
    tags: ['PHP', 'Laravel', 'Vue.js', 'REST APIs'],
  },
];

export const education = { degree: 'Bachelor of Science in Computer Science', school: 'COMSATS University Islamabad', date: '2015–2019' };

export const certifications = [
  ['Prompt Engineering Applications', 'Simplilearn', '/assets/media/prompt-engineering-certificate.webp'],
  ['Prompt Engineering with ChatGPT', 'Simplilearn'],
  ['AWS Services', 'Simplilearn'],
  ['Certified Full Stack Developer (CFSD)', 'Simplilearn'],
  ['Software Development Professional (SDP)', 'Simplilearn'],
  ['Google Cloud Platform', 'Simplilearn'],
  ['Product Analytics Certification (PAC)™', 'Mixpanel'],
];

export const awards = [
  ['Employee of the Year', 'Developers Studio', '2025-12', 'Dec 2025'],
  ['Employee of the Year', 'Developers Studio', '2024-12', 'Dec 2024'],
  ['Appreciation Award', 'Developers Studio', '2023-01', 'Jan 2023'],
  ['Employee of the Month', 'RepairDesk', '2021-05', 'May 2021'],
];
