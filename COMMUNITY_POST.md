# Community announcement draft

## 5 Stripe CLI commands for testing a payments product

If you are adding payments to a product, the fastest way to learn is to run a
small test flow and inspect what Stripe creates.

I put together a community-maintained Stripe Connect starter that walks through
connected-account onboarding, a test payment, an application fee, webhook
delivery, transfers, and refunds. It includes a decision guide for choosing a
payment flow and copyable troubleshooting steps.

Five useful commands:

```bash
stripe login
stripe listen --forward-to localhost:4242/webhook
stripe trigger payment_intent.succeeded
stripe events list --limit 5
stripe payment_intents retrieve pi_replace_me
```

The first three get a local webhook test running. The last two help you inspect
what happened instead of guessing.

[Open the Stripe Connect Community Starter](https://github.com/ms1ny-hue/stripe-connect-community-starter).

This is an educational community resource, not an official Stripe publication
or production-ready integration. Please use test mode.

What part of adding payments is least clear in your product today: onboarding,
payment flow, fees, webhooks, refunds, or payouts?
