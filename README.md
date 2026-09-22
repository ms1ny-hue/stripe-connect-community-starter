# Stripe Connect Community Starter

A small, runnable test-mode companion for learning how onboarding, payments,
platform fees, transfers, webhooks, refunds, and payouts fit together.

> Community-maintained educational example. It is not an official Stripe
> publication or production-ready financial infrastructure. Use test mode.

## Start with your situation

| Your product | Begin here |
| --- | --- |
| You sell only your own goods or services | You probably need Stripe Payments, not Connect. |
| Other people or businesses get paid through your product | Start with connected-account onboarding. |
| One customer payment goes primarily to one business | Try a destination charge. |
| One payment must be divided among multiple recipients | Study separate charges and transfers. |
| You are unsure who carries losses, disputes, and refunds | Read [DECISIONS.md](DECISIONS.md) before writing code. |

## What this repository demonstrates

1. Create a test connected account.
2. Generate a single-use Stripe-hosted onboarding link.
3. Create a test Checkout Session using a destination charge and application fee.
4. Create a platform PaymentIntent and a separate transfer.
5. Verify and inspect webhook events.
6. Refund a payment and understand when a transfer reversal is separate.

## Quick start

Requirements: Node.js 20+, a Stripe account in test mode, and the Stripe CLI.

```bash
cp .env.example .env
npm install
stripe login
stripe listen --forward-to localhost:4242/webhook
npm run dev
```

Copy the `whsec_...` value printed by `stripe listen` into `.env`, add your
test secret key, and restart the server. Open <http://localhost:4242>.

## Five Stripe CLI commands worth knowing

```bash
# 1. Authenticate the CLI
stripe login

# 2. Forward test events to the local webhook endpoint
stripe listen --forward-to localhost:4242/webhook

# 3. Trigger a successful payment event
stripe trigger payment_intent.succeeded

# 4. Inspect recent events
stripe events list --limit 5

# 5. Retrieve one object while debugging
stripe payment_intents retrieve pi_replace_me
```

The CLI-triggered event is useful for checking webhook plumbing. Use the sample
application when you need objects that belong to your own Connect flow.

## Test workflow

```mermaid
flowchart LR
    A[Choose responsibility model] --> B[Create connected account]
    B --> C[Complete hosted onboarding]
    C --> D[Create test payment]
    D --> E[Verify webhook]
    E --> F[Inspect fee and transfer]
    F --> G[Test refund and failures]
```

### Destination charge

```mermaid
flowchart LR
    Customer -->|$20 payment| Platform
    Platform -->|$18 destination transfer| Business[Connected business]
    Platform -->|$2 application fee| Fee[Platform revenue]
```

### Separate charge and transfer

```mermaid
flowchart LR
    Customer -->|payment| Platform
    Platform -->|transfer after the payment succeeds| A[Connected account A]
    Platform -->|optional second transfer| B[Connected account B]
```

See [QUICKSTART.md](QUICKSTART.md) for copyable requests and
[TROUBLESHOOTING.md](TROUBLESHOOTING.md) when something fails.

## Safety

- The server refuses non-test secret keys.
- Never commit `.env`.
- Account Links are single-use and short-lived; generate a fresh one when needed.
- A refund does not always reverse an associated transfer. Reconcile both sides.
- Treat webhook events as the source of truth for asynchronous outcomes.

## Official references

- [Stripe Connect documentation](https://docs.stripe.com/connect)
- [Stripe-hosted onboarding](https://docs.stripe.com/connect/hosted-onboarding)
- [Destination charges](https://docs.stripe.com/connect/destination-charges)
- [Separate charges and transfers](https://docs.stripe.com/connect/separate-charges-and-transfers)
- [Stripe CLI](https://docs.stripe.com/stripe-cli)
- [Webhook signatures](https://docs.stripe.com/webhooks/signature)

Contributions and corrections are welcome.
