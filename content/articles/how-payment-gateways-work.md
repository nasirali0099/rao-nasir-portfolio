A gateway sends a payment request to a processor and returns what the merchant needs to continue the checkout. A complete integration also has to track what happens after checkout, including captures, refunds, disputes, and settlement. The names and timings of these events vary by provider and payment method.

## Checkout and authorization

The customer enters payment details through a provider-hosted flow or an approved client integration that returns a payment reference. The application creates a local payment attempt and uses its identifier as the basis for a stable idempotency key when asking the provider to authorize the payment. The provider may require additional authentication, return a decline, or report that the attempt is pending.

Keep the business order ID separate from the individual payment attempt ID. A customer can try again with another payment method. Retries of the same provider request should use the same idempotency key, while new attempts need a new identity.

## Capture, settlement, and reconciliation

Authorization generally checks whether the payment can proceed and may reserve funds. Capture finalizes all or part of the authorized amount where the provider supports separate capture. Settlement concerns the later movement of funds and may include fees, adjustments, or refunds. Display each stage using language that matches what the provider has confirmed.

Store amounts in the currency’s supported minor units or an appropriate fixed-precision representation. Preserve the provider transaction, capture, and refund references in your own records. A reconciliation job can match settlement reports to those records and route discrepancies for review.

## Handle asynchronous state changes

The checkout response is useful for the customer experience. Verified webhooks and provider queries help resolve events that arrive later or after a timeout. Validate event authenticity, persist each event before acknowledging it, and apply explicit transitions to the affected payment. Record ambiguous outcomes for reconciliation when the provider’s state cannot be confirmed.

A useful operations view shows the local payment attempt, provider references, last confirmed transition, and outstanding exceptions. Keep sensitive payment data out of logs and dashboards.

## Test the operations your team will run

Test a successful checkout, a decline, an abandoned authentication flow, a timeout after submission, and duplicate events. Exercise full and partial refunds if supported. Compare an end-to-end test settlement or report with your transaction records before relying on it for financial operations.

Provider documentation defines which states and operations are available. The [Stripe webhook guide](https://docs.stripe.com/webhooks) and [PayPal webhook overview](https://developer.paypal.com/api/rest/webhooks/) show how event delivery differs across integrations.

The [CardEye case study’s data and API flows](/work/cardeye/#data-api-flows) show how provider updates, refunds, and transaction reporting fit into a multi-provider gateway.
