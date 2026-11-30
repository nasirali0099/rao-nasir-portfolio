A successful payment can update your database while the process that should publish its event crashes. That leaves reporting, notifications, or another service waiting for an update that was never queued. A transactional outbox records the business change and a pending event in the same database transaction. A separate relay sends the event after commit.

## Record the business change and the event together

Give the event its own stable ID. Save a minimal payload containing the record reference and event type. Use a unique constraint for the business operation when the same provider notification or user request can arrive again.

```php
DB::transaction(function () use ($payment, $providerReference) {
    $payment->update(['status' => 'captured']);

    DB::table('outbox_events')->insert([
        'id' => (string) Str::uuid(),
        'topic' => 'payment.captured',
        'payload' => json_encode([
            'payment_id' => $payment->id,
            'provider_reference' => $providerReference,
        ], JSON_THROW_ON_ERROR),
        'created_at' => now(),
    ]);
});
```

This excerpt assumes the caller has already verified the provider event and checked the allowed state transition. In a concurrent handler, perform that transition check under a row lock or an atomic conditional update.

## Relay pending events with recoverable retries

A relay claims eligible rows in small batches. Use a claim expiry so a worker crash leaves the event available for recovery. Send outside the database transaction, then mark the row delivered after the destination acknowledges it. A scheduled scan can pick up events after a queue interruption.

A relay can crash after the destination accepts the message and before the database records delivery. Consumers should deduplicate by event ID or make the operation safe to replay. Choose the ordering requirement per business entity, such as preserving capture and refund updates for the same payment.

## Measure lag and make recovery visible

Track the age of the oldest pending event, retry counts, and delivery failures by destination. Keep failed events available for investigation and alert when the relay falls behind. Redact sensitive payment fields from payloads and logs.

Test a rolled-back business transaction, an unavailable destination, a relay crash after acknowledgement, and redelivery of the same event. Laravel’s after-commit queue support can wake the relay promptly, while the persistent outbox gives a scheduled worker a reliable recovery path.

See the [Laravel database transaction guide](https://laravel.com/docs/13.x/database#database-transactions) and [queue dispatch after commit](https://laravel.com/docs/13.x/queues#jobs-and-database-transactions) for the underlying framework behavior.
