# Troubleshooting checklist

## Checkout does not open

- Confirm `STRIPE_SECRET_KEY` starts with `sk_test_`.
- Confirm the connected account exists in the same Stripe test environment.
- Check that `BASE_URL` matches the address used to open the server.

## Onboarding link expired

Account Links are single-use and short-lived. Call `/account-links` again.

## Webhook signature verification fails

- Use the exact `whsec_...` printed by the active `stripe listen` process.
- Do not JSON-parse or alter the request body before Stripe verifies it.
- Restart the server after changing `.env`.

## A transfer fails

- Confirm the connected account has the required capabilities.
- Confirm the platform has sufficient available test balance.
- For separate charges and transfers, wait for payment success when required.
- Check regional and cross-border restrictions.

## Refund did not pull money back from the recipient

The payment refund and transfer reversal can be separate operations. Identify
which charge model you used, then reconcile both objects explicitly.

## The event appeared but the order was not fulfilled

- Make the handler idempotent.
- Store processed event IDs.
- Return a successful response quickly, then perform longer work asynchronously.
- Listen for asynchronous success and failure events, not only browser redirects.
