Queues let a Laravel request finish while a worker runs slow or retryable tasks. The operational question is how quickly important work starts and how safely it recovers when a worker or dependency fails.

## Separate queues by business deadline

Put time-sensitive payment and account events into queues with dedicated capacity. Give exports, analytics, and batch notifications their own workers when they compete for the same resources. A priority list alone can leave lower-priority work waiting indefinitely during a spike.

Horizon supervisors can manage separate groups of Redis workers. Choose the balancing mode deliberately and cap workers so a burst does not overwhelm MySQL or an external API. Increase capacity only after identifying whether workers, the database, or provider limits constrain throughput.

## Align job timeout and retry behavior

The worker or job timeout should leave room before the queue connection’s retry interval makes an in-flight job eligible for delivery again. Set shorter I/O timeouts within the job, so network failures return control to the worker. Retry temporary failures with a delay and surface permanent failures with context that support can act on.

The following configuration illustrates separate Redis workers with a 60-second timeout. It assumes the Redis connection’s `retry_after` is comfortably above 60 seconds and the underlying jobs can finish within that limit.

```php
'production' => [
    'payment-events' => [
        'connection' => 'redis',
        'queue' => ['payment-events'],
        'balance' => 'simple',
        'processes' => 4,
        'tries' => 3,
        'timeout' => 60,
    ],
    'exports' => [
        'connection' => 'redis',
        'queue' => ['exports'],
        'balance' => 'simple',
        'processes' => 2,
        'tries' => 2,
        'timeout' => 60,
    ],
],
```

## Make each job safe to run again

Pass identifiers instead of large request payloads. Reload current state when the job starts, check whether the intended effect already happened, and use a unique database constraint or stable external idempotency key where the operation needs one. If dispatch depends on new records, dispatch after the transaction commits. Where a crash could lose the dispatch entirely, use a durable outbox with a separate dispatcher.

## Measure age alongside throughput

Track the age of the oldest pending job and the time from dispatch to processing by queue. Compare those metrics with worker utilization, job runtime, retry rate, and downstream latency. Alerts on customer-impacting wait time are often easier to act on than an alert that fires at a fixed number of queued jobs.

During deployment, let a process manager restart Horizon after graceful termination and ensure running jobs get time to finish. Review failed jobs with their business operation IDs before retrying in bulk.

See the [Laravel queue documentation](https://laravel.com/docs/12.x/queues) and [Horizon supervisor documentation](https://laravel.com/docs/12.x/horizon) for supported configuration.
