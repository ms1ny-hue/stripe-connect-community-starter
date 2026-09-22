# Test separate charges and transfers

This tutorial creates a platform PaymentIntent and a later Transfer. Use it to understand the object separation before designing allocation logic.

## Understand the sequence

```mermaid
sequenceDiagram
    participant Customer
    participant Platform
    participant Stripe
    participant Business as Connected account
    Customer->>Platform: Starts payment
    Platform->>Stripe: Create PaymentIntent with transfer_group
    Stripe-->>Platform: PaymentIntent
    Stripe-->>Platform: payment_intent.succeeded webhook
    Platform->>Stripe: Create Transfer with transfer_group
    Stripe-->>Business: Allocate funds
```

The shared `transfer_group` labels related objects. It does not guarantee transfer timing or reserve funds.

## Create the platform PaymentIntent

```bash
curl -s -X POST http://localhost:4242/payments/separate \
  -H 'content-type: application/json' \
  -d '{"amount":2000,"orderId":"order_1234567890123"}'
```

The response includes the PaymentIntent ID, client secret, and current status. A client application must confirm the PaymentIntent before it succeeds.

## Wait for authoritative success

Do not transfer funds because the customer reached a success page. Process the verified `payment_intent.succeeded` event and make the handler idempotent.

Some payment methods remain asynchronous after authorization. Wait for success before transferring funds when later failure is possible.

## Create the transfer

After payment success, allocate $15 to the connected account:

```bash
curl -s -X POST http://localhost:4242/transfers \
  -H 'content-type: application/json' \
  -d '{
    "account":"acct_1234567890123",
    "amount":1500,
    "orderId":"order_1234567890123"
  }'
```

The platform retains the amount not transferred, subject to Stripe fees and other balance activity. Do not describe the remainder as profit until your accounting includes fees, refunds, disputes, taxes, and adjustments.

## Store the relationship

| Field | Purpose |
| --- | --- |
| Internal order ID | Your business context |
| PaymentIntent ID | Customer payment lifecycle |
| Charge ID | Payment attempt and balance transaction |
| Transfer ID | Allocation to the connected account |
| Connected Account ID | Recipient identity |
| Refund ID | Returned customer funds |
| Transfer reversal ID | Recovered transferred funds |

## Test failure paths

1. Payment fails before a transfer
2. Webhook delivery repeats
3. Transfer request repeats
4. Platform balance is insufficient
5. Connected-account capability becomes inactive
6. Refund occurs after transfer
7. Partial refund requires partial reconciliation
