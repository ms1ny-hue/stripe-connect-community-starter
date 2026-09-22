# Test refunds and transfer reversals

This guide separates the customer refund from recovery of funds allocated to a connected account.

## Identify the original charge model

Refund behavior depends on the charge model. Retrieve the original PaymentIntent, Charge, Transfer, and application fee before deciding what to reverse.

## Refund the destination-charge example

```bash
curl -s -X POST http://localhost:4242/refunds \
  -H 'content-type: application/json' \
  -d '{
    "paymentIntent":"pi_1234567890123",
    "reverseTransfer":true,
    "refundApplicationFee":true
  }'
```

Choose those flags according to your commercial policy. Do not copy them into production without deciding who absorbs each amount.

## Reverse a separate transfer explicitly

Refunding a platform charge does not automatically reverse transfers created separately:

```bash
curl -s -X POST \
  http://localhost:4242/transfers/tr_1234567890123/reverse \
  -H 'content-type: application/json' \
  -d '{"amount":1500}'
```

A partial customer refund can require a partial transfer reversal. Reconcile totals before creating either object.

## Test reconciliation outcomes

1. Full refund before recipient payout
2. Partial refund
3. Refund after a separate transfer
4. Reversal with insufficient connected-account balance
5. Application fee retained
6. Application fee refunded
7. Duplicate refund request
