# Review a Stripe Connect integration before production

This checklist identifies work omitted from the educational server. Complete it before exposing an integration to live payments.

## Protect access and credentials

- [ ] Authenticate every endpoint
- [ ] Authorize access to each connected Account ID
- [ ] Store secrets in an encrypted secret manager
- [ ] Separate test and live configuration
- [ ] Prevent logs from recording secrets or personal data

## Make requests safe to retry

- [ ] Add idempotency keys to object creation
- [ ] Enforce unique internal order identifiers
- [ ] Store processed webhook Event IDs
- [ ] Prevent duplicate fulfillment
- [ ] Define retry behavior for failed transfers

## Build an internal ledger

- [ ] Relate orders to PaymentIntents and Charges
- [ ] Relate payments to Transfers and connected accounts
- [ ] Record application fees
- [ ] Record refunds and transfer reversals
- [ ] Reconcile Stripe balance transactions
- [ ] Preserve an audit trail for manual adjustments

## Handle account and payment changes

- [ ] Monitor `account.updated`
- [ ] Check capabilities before enabling payments
- [ ] Give account holders a path to resolve requirements
- [ ] Support asynchronous success and failure
- [ ] Define refund, dispute, and negative-balance responsibility
- [ ] Test partial refunds and payout failures

## Validate and operate the business model

- [ ] Confirm supported countries and currencies
- [ ] Review cross-border restrictions and taxes
- [ ] Review customer statement descriptors
- [ ] Explain fees and payout timing to connected businesses
- [ ] Alert on webhook, transfer, and payout failures
- [ ] Document incident ownership and manual reconciliation
