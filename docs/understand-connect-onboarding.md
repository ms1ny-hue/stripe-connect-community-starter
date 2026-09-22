# Understand Stripe Connect onboarding

This guide explains what the sample creates, what your application must store, and why Account Links expire.

## Separate account creation from onboarding

The platform first creates a connected Account. It then creates an Account Link for Stripe-hosted onboarding.

```mermaid
sequenceDiagram
    participant Product as Your product
    participant Stripe as Stripe API
    participant Business as Connected business
    Product->>Stripe: Create Account
    Stripe-->>Product: acct_1234567890123
    Product->>Stripe: Create Account Link
    Stripe-->>Product: Single-use onboarding URL
    Product-->>Business: Redirect to onboarding
    Business->>Stripe: Submit required information
    Stripe-->>Product: account.updated webhook
```

Store the Account ID against your internal business record. Do not treat the Account Link URL as a durable identifier.

## Generate a new link after expiration

Account Links are single-use URLs. The sample supplies two return locations:

- `refresh_url`: create another link after expiration or reuse
- `return_url`: continue your application's flow after Stripe redirects the account holder

A return does not prove that every requirement is complete. Retrieve the Account or process `account.updated` before enabling features.

## Check capabilities and requirements

Inspect account state before enabling a feature:

- `charges_enabled`
- `payouts_enabled`
- `requirements.currently_due`
- `requirements.past_due`
- Requested capability status

Requirements can change after onboarding. Continue processing account updates.

## Protect account ownership

Authenticate the person requesting an onboarding link. Confirm that the connected Account ID belongs to that person.

The sample omits product authentication so the Connect sequence remains visible. Do not expose these endpoints unchanged on the public internet.
