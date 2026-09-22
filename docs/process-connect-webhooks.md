# Process Stripe Connect webhooks without duplicate work

This guide explains signature verification, event routing, and idempotent processing.

## Verify the unmodified request body

Stripe signs the webhook payload. The sample registers `/webhook` with `express.raw()` before the JSON parser.

```javascript
app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const event = stripe.webhooks.constructEvent(
    req.body,
    req.headers['stripe-signature'],
    process.env.STRIPE_WEBHOOK_SECRET,
  );

  res.json({ received: true });
});
```

Parsing or changing the body before verification causes signature failure.

## Return before long-running work

Verify the event, persist enough information for later processing, and return a successful response. Process email, fulfillment, and reporting outside the request when those tasks can delay the response.

## Prevent duplicate effects

Webhook delivery can repeat. Store processed Event IDs and enforce a uniqueness constraint before applying a business action.

Idempotency requires two protections:

- Prevent the same Event ID from applying twice
- Prevent two different events from fulfilling the same order twice

## Route events to defined actions

| Event | Product decision |
| --- | --- |
| `account.updated` | Reevaluate onboarding and capabilities |
| `checkout.session.completed` | Associate Checkout with the order |
| `payment_intent.succeeded` | Mark payment successful |
| `payment_intent.payment_failed` | Offer a recovery path |
| `payout.failed` | Alert the business and operations team |
| `charge.refunded` | Reconcile customer funds and allocation |

Add only events that trigger a defined action. Logging every event without an owner creates noise.
