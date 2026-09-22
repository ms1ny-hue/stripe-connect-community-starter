# Copyable Connect test workflow

Start the server, then use these requests in a second terminal.

## 1. Create a test connected account

```bash
curl -s -X POST http://localhost:4242/accounts \
  -H 'content-type: application/json' \
  -d '{"email":"builder@example.com"}'
```

Save the returned `acct_...` value.

## 2. Create an onboarding link

```bash
curl -s -X POST http://localhost:4242/account-links \
  -H 'content-type: application/json' \
  -d '{"account":"acct_replace_me"}'
```

Open the returned URL. Account Links are single-use, so request a new one if it
expires or has already been visited.

## 3. Create a destination-charge Checkout Session

This example charges $20 and requests a $2 platform application fee.

```bash
curl -s -X POST http://localhost:4242/checkout/destination \
  -H 'content-type: application/json' \
  -d '{"account":"acct_replace_me","amount":2000,"applicationFee":200}'
```

Open the returned Checkout URL and use a Stripe test card such as
`4242 4242 4242 4242`, any future expiration date, and any CVC.

## 4. Create a separate charge

```bash
curl -s -X POST http://localhost:4242/payments/separate \
  -H 'content-type: application/json' \
  -d '{"amount":2000,"orderId":"ORDER-100"}'
```

The endpoint returns a PaymentIntent client secret. Confirm it from a client or
the Stripe Dashboard in test mode before attempting a transfer.

## 5. Transfer funds after payment succeeds

```bash
curl -s -X POST http://localhost:4242/transfers \
  -H 'content-type: application/json' \
  -d '{"account":"acct_replace_me","amount":1500,"orderId":"ORDER-100"}'
```

For asynchronous payment methods, wait for successful payment confirmation
before transferring funds.

## 6. Refund and, when appropriate, reverse

```bash
curl -s -X POST http://localhost:4242/refunds \
  -H 'content-type: application/json' \
  -d '{"paymentIntent":"pi_replace_me","reverseTransfer":true,"refundApplicationFee":true}'
```

For separate charges and transfers, a refund does not automatically reverse a
transfer. Use the transfer-reversal endpoint deliberately:

```bash
curl -s -X POST http://localhost:4242/transfers/tr_replace_me/reverse \
  -H 'content-type: application/json' \
  -d '{"amount":1500}'
```
