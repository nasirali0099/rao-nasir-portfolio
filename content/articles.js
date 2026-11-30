/** @type {{ slug: string, title: string, description: string, category: string, tags: string[], date: string,
 * updated?: string, socialImage?: string, featured: boolean, published: boolean }[]} */
export const articles = [
  {
    slug: 'transactional-outbox-in-laravel', title: 'Designing a Transactional Outbox in Laravel',
    description: 'Record business changes and outbound events together, then relay them with recoverable retries and observable delivery.',
    category: 'Architecture', tags: ['Laravel', 'Queues', 'System Design'], date: '2026-11-30', featured: true, published: true,
    socialImage: '/assets/media/transactional-outbox-in-laravel-social.jpg',
  },
  {
    slug: 'secure-webhooks-in-laravel', title: 'Implementing Secure Webhooks in Laravel',
    description: 'Verify the raw request, record each event once, and keep provider retries safe with a durable webhook inbox.',
    category: 'FinTech', tags: ['Laravel', 'Payments', 'Webhooks'], date: '2026-11-30', featured: true, published: true,
    socialImage: '/assets/media/secure-webhooks-in-laravel-social.jpg',
  },
  {
    slug: 'scale-laravel-with-redis-and-horizon', title: 'Scaling Laravel Queues with Redis and Horizon',
    description: 'Isolate jobs by workload, tune retry behavior, and measure queue lag before adding worker capacity.',
    category: 'Backend', tags: ['Laravel', 'Redis', 'Queues'], date: '2026-11-30', featured: true, published: true,
    socialImage: '/assets/media/scale-laravel-with-redis-and-horizon-social.jpg',
  },
  {
    slug: 'optimizing-mysql-queries', title: 'Optimizing MySQL Queries with EXPLAIN',
    description: 'Reproduce a slow query, compare execution plans, and roll out an index with measurements and a rollback plan.',
    category: 'Performance', tags: ['MySQL', 'Databases', 'Laravel'], date: '2026-11-30', featured: true, published: true,
    socialImage: '/assets/media/optimizing-mysql-queries-social.jpg',
  },
  {
    slug: 'how-payment-gateways-work', title: 'How Payment Gateways Work',
    description: 'Follow a payment from checkout through authorization, capture, settlement, and reconciliation.',
    category: 'FinTech', tags: ['Payments', 'Webhooks', 'System Design'], date: '2026-11-30', featured: false, published: true,
    socialImage: '/assets/media/how-payment-gateways-work-social.jpg',
  },
];
