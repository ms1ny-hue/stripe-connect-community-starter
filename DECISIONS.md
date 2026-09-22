# Decisions to make before adding payments

Write down the answers before choosing an API flow.

## 1. Who is being paid?

- Only your business: use Stripe Payments unless Connect serves another need.
- One third-party business per transaction: evaluate direct or destination charges.
- Multiple third parties: evaluate separate charges and transfers.

## 2. Who is the merchant of record?

Decide whose name customers see, who sets the price, who provides the product,
and who owns refunds, disputes, taxes, support, and negative balances. Get legal
and accounting advice for your specific business.

## 3. When should money move?

Define what must happen before a recipient receives funds: order acceptance,
delivery, a review period, or another operational milestone.

## 4. What does your product earn?

Choose a fixed fee, percentage, subscription, or another model. Document what
happens to your fee when a payment is refunded or disputed.

## 5. What can fail asynchronously?

Plan for delayed payment confirmation, incomplete onboarding, disabled payouts,
webhook retries, refunds, disputes, and insufficient platform balance.

## 6. What must your ledger remember?

Store your own order ID alongside Stripe object IDs. Record the PaymentIntent,
Charge, Transfer, connected account, refund, and transfer reversal relevant to
each business transaction.
