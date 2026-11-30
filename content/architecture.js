export const architectures = [
  {
    id: 'payments', title: 'Payment gateway architecture', icon: 'credit',
    description: 'Normalize payment attempts across providers and record asynchronous outcomes for reconciliation.',
    steps: [['browser', 'Client checkout'], ['shield', 'API gateway & authentication'], ['server', 'Laravel payment orchestration'], ['credit', 'Payment provider adapters']],
    supporting: [['shield', 'Fraud and KYC checks', 'The payment service consults fraud and identity controls before routing eligible requests.'], ['repeat', 'Verified provider webhooks', 'A webhook endpoint verifies provider signatures and records events for asynchronous processing.'], ['database', 'MySQL ledger and monitoring', 'Transaction state and audit records support reconciliation. Monitoring tracks retries and provider errors.']],
  },
  {
    id: 'laravel', title: 'Scalable Laravel backend', icon: 'server',
    description: 'Scale request handling and background work separately as traffic grows.',
    steps: [['browser', 'Client applications'], ['shield', 'Gateway, auth & authorization'], ['server', 'Laravel application replicas'], ['database', 'MySQL or MariaDB']],
    supporting: [['database', 'Redis cache', 'Cache read-heavy data with explicit expiry and invalidation policies.'], ['repeat', 'Queue workers', 'Send long-running tasks to workers with separate capacity and retry limits.'], ['speed', 'Monitoring and logs', 'Track latency, error rate, and queue lag with correlated request IDs.']],
  },
  {
    id: 'multi-tenant', title: 'Multi-tenant SaaS architecture', icon: 'layers',
    description: 'Keep account data isolated across shared services and data stores.',
    steps: [['browser', 'Tenant web apps'], ['shield', 'Identity & tenant resolution'], ['server', 'Tenant-aware Laravel services'], ['database', 'Scoped relational data']],
    supporting: [['shield', 'Access policies', 'Resolve an authenticated tenant per request and apply tenant scope consistently to data access.'], ['database', 'Tenant-scoped cache', 'Prefix Redis keys and include verified tenant context on queued work.'], ['speed', 'Tenant-level visibility', 'Meter capacity and failure rates per tenant without revealing tenant data in logs.']],
  },
  {
    id: 'queues', title: 'Queue-based processing', icon: 'repeat',
    description: 'Isolate slow or retryable processes from the request that starts them.',
    steps: [['server', 'Laravel request or scheduler'], ['database', 'Redis queues'], ['repeat', 'Horizon & queue workers'], ['database', 'Durable database update']],
    supporting: [['check', 'Repeatable jobs', 'Use stable job identifiers and ensure duplicate delivery is safe.'], ['tools', 'Failure handling', 'Back off transient errors and keep failed work visible for review and controlled recovery.'], ['speed', 'Queue monitoring', 'Alert on oldest job age, throughput, failed jobs, and worker availability.']],
  },
  {
    id: 'realtime-chat', title: 'Real-time chat architecture', icon: 'message',
    description: 'Use authenticated delivery and a durable message history for connected and returning clients.',
    steps: [['browser', 'Web or mobile clients'], ['shield', 'Auth & conversation access'], ['server', 'Laravel message service'], ['message', 'Firebase real-time delivery']],
    supporting: [['database', 'Conversation history', 'Persist messages with stable IDs and authorize access to history by membership.'], ['repeat', 'Notification jobs', 'Queue notifications independently of the message request.'], ['speed', 'Delivery observability', 'Track message latency, disconnects, and event delivery failures.']],
  },
  {
    id: 'airline', title: 'Airline booking system', icon: 'globe',
    description: 'Separate itinerary search, fare verification, reservation, and confirmation.',
    steps: [['browser', 'Travel booking client'], ['shield', 'Booking API & authorization'], ['server', 'Laravel booking workflow'], ['globe', 'Airline or GDS APIs']],
    supporting: [['database', 'Availability and fares', 'Cache search results briefly and revalidate price and availability before confirming.'], ['credit', 'Payment workflow', 'Record reservation and payment references so failures can be reconciled.'], ['speed', 'Provider monitoring', 'Track supplier timeouts and annotate incomplete bookings for operational review.']],
  },
  {
    id: 'api-integrations', title: 'Third-party API integration architecture', icon: 'plug',
    description: 'Keep provider contracts and failure modes behind documented adapters.',
    steps: [['browser', 'Business application'], ['server', 'Laravel integration service'], ['repeat', 'Queued adapters'], ['plug', 'Third-party platform APIs']],
    supporting: [['shield', 'Provider authorization', 'Keep scoped credentials server-side and rotate them independently of deployments.'], ['repeat', 'Webhook intake', 'Verify incoming events and deduplicate messages before updating local state.'], ['speed', 'Integration health', 'Record results, retry recoverable failures, and alert when a provider repeatedly fails.']],
  },
];
