A payment webhook is a delivery attempt from a provider. Your handler can receive the same event more than once, and related events can arrive in a different order from the one in which they occurred. Build the receiver around those conditions from the start.

## Verify the original request

Register a dedicated HTTPS route for the provider and use its SDK to verify the request body and signature header. Get the raw body from Laravel before re-encoding or transforming any JSON. Keep the signing secret in server configuration and configure separate secrets for each environment and endpoint.

The following verification step uses Stripe’s PHP SDK. A route-level body limit and a provider-configured signing secret are prerequisites.

```php
use Illuminate\Http\Request;
use Stripe\Exception\SignatureVerificationException;
use Stripe\Webhook;

function verifiedStripeEvent(Request $request): \Stripe\Event
{
    $secret = config('services.stripe.webhook_secret');
    abort_unless(is_string($secret) && $secret !== '', 503);

    try {
        return Webhook::constructEvent(
            $request->getContent(),
            $request->header('Stripe-Signature', ''),
            $secret,
        );
    } catch (\UnexpectedValueException | SignatureVerificationException) {
        abort(400, 'Invalid webhook.');
    }
}
```

## Persist a durable inbox entry

After verification, insert an inbox row using a unique key such as provider, account, and event ID. Store the minimum normalized fields you need for processing. If you retain the original event for recovery, restrict access and define a retention period because payloads can contain personal data.

Acknowledge delivery only after the write commits. A worker or scheduled dispatcher can discover committed entries that are still pending. With this pattern, an application crash between the commit and queue dispatch leaves visible work that the dispatcher can recover. Treat duplicate-key conflicts as successful receipt and distinguish them from other database errors.

## Keep business effects repeatable

An inbox entry protects against processing the same event ID twice. Apply a separate guard for the affected payment. Check allowed state transitions for the underlying transaction and use provider object IDs or stable operation IDs to protect effects such as sending a receipt or updating a ledger. Reconcile ambiguous payment states against the provider’s API within its documented limits.

Use a transaction or a concurrency guard around related local state changes. When a separate service also needs to receive an update, record the outgoing operation durably and deliver it asynchronously.

## Verify the receiver before launch

- Send a valid event, an invalid signature, and the same valid event twice.
- Deliver related events out of order and check that state transitions remain valid.
- Simulate a queue outage after inbox insertion and confirm the dispatcher recovers the pending record.
- Monitor failed verification counts, the oldest pending inbox item, and processing failures. Keep full payloads out of routine application logs.

[Stripe webhook documentation](https://docs.stripe.com/webhooks) explains provider-specific signatures, delivery retries, and event handling.

For a project example, see [CardEye’s payment gateway architecture](/work/cardeye/#architecture), which uses an illustrative diagram to show where provider events and reconciliation fit.
