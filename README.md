# Build and test a Stripe Connect payment flow

This tutorial shows how a product can onboard another business, accept a test payment, retain an application fee, transfer funds, process webhooks, and handle a refund. You can run every example in Stripe test mode.

> This community-maintained repository is not an official Stripe publication or production template. Use Stripe's documentation as the authority for your integration.

## Choose the right starting point

Stripe Connect is for products that manage payments involving other people or businesses. If only your own company receives money, start with [Stripe Payments](https://docs.stripe.com/payments) instead.

| Your product | Suggested starting point | Example |
| --- | --- | --- |
| Your business receives the full payment | Stripe Payments | Store selling its own inventory |
| One connected business receives most of the payment | Destination charge | Booking product charging a service fee |
| A connected business charges its customer directly | Direct charge | Software used by independent businesses |
| Several connected accounts share one payment | Separate charge and transfers | One order paying several providers |

Read [Choose a Connect payment flow](docs/choose-a-connect-flow.md) before implementing a production integration. Charge type affects fees, refunds, disputes, account statements, and negative balances.

## Understand the objects

A connected account represents a business or individual receiving money through your product. Your platform creates or manages the relationship.

```mermaid
flowchart LR
    P[Your product] -->|creates| A[Connected account]
    A -->|completes| O[Stripe-hosted onboarding]
    C[Customer] -->|pays| PI[PaymentIntent]
    PI --> CH[Charge]
    CH -->|allocates funds| T[Transfer]
    T --> A
    PI -->|notifies your server| W[Webhook event]
```

- **Account**: stores the connected business's Stripe status and capabilities
- **Account Link**: creates a single-use URL for Stripe-hosted onboarding
- **PaymentIntent**: tracks the customer's payment lifecycle
- **Charge**: records a payment attempt created by a PaymentIntent
- **Transfer**: allocates platform funds to a connected account
- **Application fee**: records the amount your platform retains in supported flows
- **Event**: reports an asynchronous state change to your webhook endpoint

## Run the guided test

The guided test uses Node.js 20 or later, Stripe test mode, and the Stripe command-line interface (CLI). It does not create live payments.

### 1. Install the project

```bash
git clone https://github.com/ms1ny-hue/stripe-connect-community-starter.git
cd stripe-connect-community-starter
npm install
cp .env.example .env
```

### 2. Add test credentials

Open [Stripe test API keys](https://dashboard.stripe.com/test/apikeys). Copy the test secret key into `.env`:

```dotenv
STRIPE_SECRET_KEY=sk_test_your_test_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
BASE_URL=http://localhost:4242
PORT=4242
```

The server refuses keys that do not begin with `sk_test_`. Never commit `.env`.

### 3. Forward webhook events

```bash
stripe login
stripe listen --forward-to localhost:4242/webhook
```

The CLI prints a signing secret beginning with `whsec_`. Copy it into `.env` before starting the server.

### 4. Start the server

```bash
npm run dev
```

Expected output:

```text
Connect starter running at http://localhost:4242
```

Open <http://localhost:4242>. The page confirms that the test server is running.

### 5. Create a connected account

```bash
curl -s -X POST http://localhost:4242/accounts \
  -H 'content-type: application/json' \
  -d '{"email":"builder@example.com"}'
```

Expected response:

```json
{"id":"acct_1234567890123"}
```

Copy the returned account ID. Test objects appear in the Stripe Dashboard only when test mode is enabled.

### 6. Create an onboarding link

```bash
curl -s -X POST http://localhost:4242/account-links \
  -H 'content-type: application/json' \
  -d '{"account":"acct_1234567890123"}'
```

Open the returned URL and complete Stripe's test onboarding flow. An Account Link expires and works only once. Request another link if you reopen it.

### 7. Create a destination-charge Checkout Session

This request creates a $20 Checkout Session. The platform requests a $2 application fee, and the remaining amount is designated for the connected account.

```bash
curl -s -X POST http://localhost:4242/checkout/destination \
  -H 'content-type: application/json' \
  -d '{
    "account":"acct_1234567890123",
    "amount":2000,
    "applicationFee":200
  }'
```

Open the returned Checkout URL. Use Stripe's test card `4242 4242 4242 4242`, any future expiration date, and any card security code.

```mermaid
flowchart LR
    C[Customer pays $20] --> P[Platform charge]
    P -->|destination transfer| B[Connected business]
    P -->|$2 requested fee| F[Platform application fee]
```

### 8. Verify the webhook

After payment, the application terminal prints the event type and object ID:

```text
[webhook] checkout.session.completed: cs_test_1234567890123
[webhook] payment_intent.succeeded: pi_1234567890123
```

Fulfill an order from verified webhook state, not from the browser redirect. A customer can close the page before the redirect completes.

### 9. Inspect the payment

```bash
stripe payment_intents retrieve pi_1234567890123
stripe events list --limit 5
```

Check these fields:

- `status`: confirms whether the payment succeeded
- `latest_charge`: identifies the related Charge
- `transfer_data.destination`: identifies the connected account
- `application_fee_amount`: records the requested platform fee
- `metadata`: connects Stripe objects to your internal order

### 10. Test a refund

```bash
curl -s -X POST http://localhost:4242/refunds \
  -H 'content-type: application/json' \
  -d '{
    "paymentIntent":"pi_1234567890123",
    "reverseTransfer":true,
    "refundApplicationFee":true
  }'
```

The Boolean fields apply to the destination-charge example. Separate charges and transfers require separate reconciliation. Read [Test refunds and transfer reversals](docs/test-refunds-and-reversals.md) before changing refund behavior.

## Follow the complete learning path

1. [Choose a Connect payment flow](docs/choose-a-connect-flow.md)
2. [Understand connected-account onboarding](docs/understand-connect-onboarding.md)
3. Complete the destination-charge tutorial above
4. [Test separate charges and transfers](docs/test-separate-charges-and-transfers.md)
5. [Process webhooks without duplicate work](docs/process-connect-webhooks.md)
6. [Test refunds and transfer reversals](docs/test-refunds-and-reversals.md)
7. [Run the production-readiness checklist](docs/production-readiness-checklist.md)
8. Use [Troubleshooting](TROUBLESHOOTING.md) when results differ from this guide

## Use five Stripe CLI commands while debugging

| Command | Use it when |
| --- | --- |
| `stripe login` | Authenticate the CLI |
| `stripe listen --forward-to localhost:4242/webhook` | Forward local webhook events |
| `stripe trigger payment_intent.succeeded` | Test webhook plumbing with a fixture |
| `stripe events list --limit 5` | Inspect recent test events |
| `stripe payment_intents retrieve pi_1234567890123` | Inspect one payment's authoritative state |

`stripe trigger` creates fixture objects. It tests event handling, but it does not reproduce every object relationship in your application flow.

## Understand the repository

```text
.
├── src/server.js                    # Runnable test-mode API
├── test/validation.test.js          # Input validation tests
├── docs/                            # Task-based guides
├── QUICKSTART.md                    # Condensed command reference
├── DECISIONS.md                     # Business decisions before implementation
├── TROUBLESHOOTING.md               # Symptom-based fixes
└── COMMUNITY_POST.md                # Draft community announcement
```

## Verify changes

```bash
npm run check
```

## Read the official documentation

- [Stripe Connect documentation](https://docs.stripe.com/connect)
- [Stripe-hosted onboarding](https://docs.stripe.com/connect/hosted-onboarding)
- [Destination charges](https://docs.stripe.com/connect/destination-charges)
- [Separate charges and transfers](https://docs.stripe.com/connect/separate-charges-and-transfers)
- [Stripe CLI documentation](https://docs.stripe.com/stripe-cli)
- [Webhook signature verification](https://docs.stripe.com/webhooks/signature)

Contributions and corrections are welcome. Open an issue describing the expected behavior, observed behavior, and test object IDs with secrets removed.
