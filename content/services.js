export const services = [
  ['server', 'Backend Development', 'Build the Laravel services and data models behind payment, SaaS, and operations workflows.', ['Service modules', 'Relational data models', 'Automated tests'], 'Give your team a backend it can extend and support as workflows change.', ['PHP', 'Laravel', 'MySQL']],
  ['browser', 'Full-Stack Web Development', 'Connect reliable backend services to useful interfaces.', ['Web applications', 'Admin dashboards', 'API-connected interfaces'], 'Deliver a complete application with clear workflows for users and operations teams.', ['Vue.js', 'Blade', 'Laravel']],
  ['code', 'Laravel Application Development', 'Add backend features, permissions, and operational workflows to a new or existing Laravel application.', ['Application modules', 'Policies and validation', 'Deployment handover'], 'Release new features with regression coverage and a clear handover.', ['Laravel', 'Eloquent', 'PHPUnit']],
  ['credit', 'Payment Gateway Integration', 'Connect checkout to a payment provider or wallet and account for what happens after checkout.', ['Provider adapters', 'Verified webhooks', 'Refund and reconciliation flows'], 'Give finance and support a clearer record of each payment and what needs follow-up.', ['REST APIs', 'Webhooks', 'Laravel']],
  ['layers', 'SaaS Product Development', 'Build the backend and user workflows behind a subscription product.', ['Account models', 'Tenant access controls', 'Billing and admin workflows'], 'Support new customers and account tiers as the product grows.', ['Laravel', 'MySQL', 'Redis']],
  ['braces', 'REST API Development', 'Design stable contracts for web apps, partners, and internal systems.', ['Endpoints', 'Authentication', 'API documentation'], 'Give integration partners predictable behavior and a clear path to onboarding.', ['OpenAPI', 'OAuth 2.0', 'Postman']],
  ['plug', 'Third-Party API Integration', 'Connect business systems through APIs and plan for unavailable providers, changed data, and failed updates.', ['Data mapping', 'Retries and alerts', 'Integration tests'], 'Reduce duplicate entry and give operators a way to investigate synchronization failures.', ['REST APIs', 'Laravel', 'Queues']],
  ['database', 'Database Optimization', 'Trace slow requests to the queries and data-access patterns behind them.', ['Query analysis', 'Index changes', 'Migration planning'], 'Prioritize the changes most likely to improve response times and compare them against a baseline.', ['MySQL', 'MariaDB', 'Redis']],
  ['repeat', 'Business Process Automation', 'Turn repetitive work into traceable application workflows.', ['Scheduled jobs', 'Data synchronization', 'Exception handling'], 'Free up operations time and surface failures early.', ['Laravel Queues', 'Horizon', 'Webhooks']],
  ['shield', 'Security & Fraud Prevention', 'Improve controls around payment, identity, and API workflows.', ['Access controls', 'Risk-provider integration', 'Security review'], 'Give teams better visibility into suspicious activity and reduce avoidable exposure.', ['KYC APIs', 'Laravel Policies', 'OAuth 2.0']],
  ['tools', 'Legacy Application Modernization', 'Improve older systems in stages while keeping critical workflows available.', ['Codebase assessment', 'Migration plan', 'Regression coverage'], 'Reduce maintenance costs and make future releases easier.', ['PHP', 'Laravel', 'PHPUnit']],
  ['spark', 'AI Integration & Automation', 'Scope AI-assisted workflows with review and validation at the right steps.', ['Use-case assessment', 'API prototype', 'Human review workflow'], 'Reduce repetitive work while keeping important decisions reviewable.', ['REST APIs', 'Laravel', 'Automated tests']],
  ['check', 'Bug Fixing & Application Maintenance', 'Trace issues across requests, data, and background jobs.', ['Root-cause analysis', 'Targeted fixes', 'Regression tests'], 'Restore reliability and reduce recurring support work.', ['Laravel Telescope', 'SQL', 'PHPUnit']],
  ['diagram', 'Technical Consultation', 'Review a planned integration, an architecture decision, or a recurring production issue.', ['Architecture review', 'Risk assessment', 'Prioritized roadmap'], 'Leave with a clearer scope, the risks worth investigating, and the next decision to make.', ['System design', 'API contracts', 'Data modeling']],
];

/** @type {[string, [string, string, string, string?][]][]} */
export const integrations = [
  ['FinTech & Payments', [
    ['Stripe', 'Payments platform', 'Payment service provider integration and transaction workflows.'],
    ['Apple Pay', 'Digital wallet', 'Wallet acceptance within payment gateway workflows.'],
    ['Google Pay', 'Digital wallet', 'Wallet acceptance within payment gateway workflows.'],
    ['Checkout.com', 'Payment service provider', 'Provider integration for a multi-PSP payment gateway.'],
    ['Worldpay', 'Payment processing platform', 'Provider integration for a multi-PSP payment gateway.'],
    ['Paysafe', 'Payment processing platform', 'PSP integration in Laravel FinTech systems.'],
    ['Intergiro', 'Embedded finance platform', 'Integration experience through FinTech engineering work.'],
    ['Rendix', 'Payment provider', 'PSP integration in FinTech engineering work.'],
    ['Paymatico', 'Payment provider', 'PSP integration in FinTech engineering work.'],
  ]],
  ['Identity & Risk', [
    ['Onfido', 'Identity verification platform', 'KYC and KYB identity verification workflows.'],
    ['BankID', 'Swedish electronic identification', 'Identity verification through seBankID in FinTech workflows.'],
    ['Alice Biometrics', 'Biometric identity verification', 'Alice verification and AML workflows documented in FinTech work.'],
  ]],
  ['E-commerce & Automation', [
    ['Shopify', 'Commerce platform', 'E-commerce workflow automation with Shopify APIs.'],
    ['HubSpot', 'CRM platform', 'Business workflow automation with HubSpot APIs.'],
    ['QuickBooks Online', 'Accounting platform', 'Business workflow automation with QuickBooks Online APIs.'],
    ['BigCommerce', 'Commerce platform', 'E-commerce workflow automation with BigCommerce APIs.'],
    ['ShipStation', 'Shipping platform', 'Commerce automation involving shipping workflows.'],
    ['NuOrder', 'Wholesale commerce platform', 'E-commerce workflow automation with NuOrder APIs.'],
    ['Orderwise', 'Business operations platform', 'Business workflow automation with Orderwise APIs.'],
  ]],
  ['Travel APIs', [
    ['Sabre', 'Flight API', 'Flight API integration work for travel booking workflows.'],
  ]],
  ['Cloud & Infrastructure', [
    ['Firebase', 'Real-time communication', 'Firebase integration for the real-time chat project.'],
    ['Redis', 'In-memory data store', 'Laravel caching and Redis-backed background processing.'],
  ]],
  ['Analytics & Feedback', [
    ['Mixpanel', 'Product analytics', 'Product usage tracking at RepairDesk.'],
    ['Segment', 'Customer data platform', 'Product analytics data collection at RepairDesk.'],
    ['Hotjar', 'Behavior analytics', 'User behavior tracking at RepairDesk.'],
    ['Usermaven', 'Product analytics', 'Product insights and usage tracking at RepairDesk.'],
    ['SatisMeter', 'Customer feedback', 'Customer feedback tooling at RepairDesk.'],
  ]],
];

export const reasons = [
  { symbol: 'target', title: 'Business-First Approach', description: 'We agree on the workflow to improve and how to judge success before picking an implementation.' },
  { symbol: 'server', title: 'Production-Level Experience', description: 'I’ve maintained payment services and improved API response times. I plan for how your team will diagnose a failure and recover after release.' },
  { symbol: 'shield', title: 'Security by Design', description: 'I account for who can access data, which inputs to validate, and how to verify provider events when designing APIs and workflows.' },
  { symbol: 'layers', title: 'Long-Term Scalability', description: 'I use request, database, and queue measurements to decide where capacity or design changes would help.' },
  { symbol: 'message', title: 'Clear Communication', description: 'I share progress in writing, flag risks early, and explain what each technical trade-off means for scope, timing, and support.' },
  { symbol: 'check', title: 'End-to-End Ownership', description: 'I work with product and QA from requirements through testing and release, then document what the team needs to support the change.' },
];

export const tools = [
  ['ChatGPT', 'Architecture exploration, refactoring options, debugging, test ideas, and documentation.'],
  ['VS Code', 'Implementation and codebase navigation.'],
  ['Postman', 'API development and verification against real request and response contracts.'],
  ['Docker', 'Foundational local environment and service setup.'],
  ['GitHub', 'Source control and review workflows.'],
  ['PHPUnit', 'Automated regression coverage and behavior checks.'],
];

export const workflow = [
  ['Plan', 'Compare architecture options, trace data flows, and identify risky assumptions before implementation.'],
  ['Automate', 'Draft repetitive code and test fixtures, then verify the generated changes against the project’s conventions.'],
  ['Debug', 'Use logs and reproducible requests to narrow down failures. Validate suspected causes with focused tests.'],
  ['Review', 'Review every change against the diff, check security and failure paths, and run the test suite before release.'],

];

export const faqs = [
  ['What services do you provide?', 'I build Laravel backends, SaaS applications, REST APIs, payment integrations, and workflow automation. I also take on performance, modernization, and maintenance work.'],
  ['Are you available for remote opportunities?', 'I’m based in Lahore, Pakistan (UTC+5). See the availability section for current engagement options.'],
  ['Do you work with international clients?', 'I’m open to collaborating with international teams and can agree on overlap hours, written updates, and delivery expectations at the start.'],
  ['Can you integrate payment gateways?', 'Yes. I can scope provider setup, checkout, webhook verification, refund handling, and reconciliation based on your application and provider requirements.'],
  ['Can you build a SaaS application from scratch?', 'Yes. I can help define the first release, then build the account model, APIs, permissions, and billing workflows that fit the product.'],
  ['Can you improve an existing application?', 'Yes. I can review the code and production symptoms, prioritize issues, and implement targeted fixes with regression coverage.'],
  ['Do you provide ongoing technical support?', 'Maintenance and production support can be scoped as an ongoing engagement based on the system and expected response times.'],
  ['How can I hire you?', 'Use the contact form or reach out by email or LinkedIn. For a role, share the scope and interview process. For a project, share the workflow, current stack, and target date. You can also book a 30-minute consultation.'],
  ['How do you ensure software quality and security?', 'I use reviews, automated tests, validation, least-privilege access, and checks of important failure paths. The exact controls follow the scope and risk of the system.'],
  ['How do you use AI in software development?', 'I use AI to explore options and support debugging, documentation, refactoring, and test design. I review, test, and validate the resulting code before release.'],
];

// Add a testimonial only with publication consent. Optional fields include image, rating, and link.
export const testimonials = [];
