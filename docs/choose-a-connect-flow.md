# Choose a Stripe Connect payment flow

This guide compares direct charges, destination charges, and separate charges and transfers. Choose based on business responsibility, not code length.

## Compare the charge models

| Question | Direct charge | Destination charge | Separate charge and transfers |
| --- | --- | --- | --- |
| Where is the charge created? | Connected account | Platform | Platform |
| Initial recipient pattern | Connected account | One connected account | Platform, then one or more accounts |
| Best fit | Independent business controls payment | Platform controls checkout for one provider | Platform allocates one payment across recipients |
| Platform fee mechanism | Application fee | Application fee | Amount retained after transfers |
| Reconciliation burden | Lower platform control | Centralized payment flow | Highest |

The table is a starting point. Region, capabilities, service agreements, and business responsibility can change what your platform may use.

## Use direct charges when the connected business owns the payment

A direct charge is created on the connected account. This model fits software that enables an independently operated business to charge its customer.

Clarify who controls the goods or services, whose statement descriptor appears, and who manages refunds and disputes. Read Stripe's [direct charges documentation](https://docs.stripe.com/connect/direct-charges).

## Use destination charges when one business receives each payment

A destination charge is created on the platform. Stripe transfers the designated funds to one connected account.

This repository uses a destination charge for the primary tutorial because the relationship is visible in one Checkout Session. It does not fit every product. Read Stripe's [destination charges documentation](https://docs.stripe.com/connect/destination-charges).

## Use separate charges and transfers when allocation happens later

This model creates the charge on the platform and transfers funds separately. It supports multiple recipients or allocation after the charge.

Prevent these failures:

- Transferring before an asynchronous payment succeeds
- Transferring more than the available or associated amount
- Refunding the charge without reconciling transfers
- Retrying requests without idempotency
- Losing relationships between orders, charges, and transfers

Read Stripe's [separate charges and transfers documentation](https://docs.stripe.com/connect/separate-charges-and-transfers).

## Record the business decision

1. Identify the seller or service provider
2. Identify the entity shown on the customer's statement
3. Assign responsibility for fees, refunds, disputes, taxes, and negative balances
4. Define when each recipient becomes eligible for funds
5. Define your platform's fee and refund policy
6. Confirm supported countries, currencies, and capabilities

Legal and accounting responsibility cannot be inferred from an API example. Review the model with qualified advisers for your business and locations.
