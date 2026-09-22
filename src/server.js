import 'dotenv/config';
import express from 'express';
import Stripe from 'stripe';

const secretKey = process.env.STRIPE_SECRET_KEY;
if (!secretKey?.startsWith('sk_test_')) {
  throw new Error('Set STRIPE_SECRET_KEY to a Stripe test-mode secret key.');
}

const stripe = new Stripe(secretKey);
const app = express();
const port = Number(process.env.PORT || 4242);
const baseUrl = process.env.BASE_URL || `http://localhost:${port}`;

app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  try {
    const signature = req.headers['stripe-signature'];
    const event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET,
    );

    const usefulEvents = new Set([
      'account.updated',
      'checkout.session.completed',
      'payment_intent.succeeded',
      'payment_intent.payment_failed',
      'payout.failed',
      'charge.refunded',
    ]);
    if (usefulEvents.has(event.type)) {
      console.log(`[webhook] ${event.type}: ${event.data.object.id}`);
    }
    res.json({ received: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.use(express.json());

app.get('/', (_req, res) => {
  res.type('html').send(`
    <main style="font:16px system-ui;max-width:760px;margin:48px auto;line-height:1.5">
      <h1>Stripe Connect Community Starter</h1>
      <p>Test-mode server is running.</p>
      <ol>
        <li>Create a connected account with <code>POST /accounts</code>.</li>
        <li>Create onboarding with <code>POST /account-links</code>.</li>
        <li>Try a destination charge or separate charge and transfer.</li>
        <li>Watch the terminal for verified webhook events.</li>
      </ol>
      <p>Follow the repository QUICKSTART.md for copyable commands.</p>
    </main>`);
});

app.post('/accounts', async (req, res, next) => {
  try {
    const account = await stripe.accounts.create({
      type: 'express',
      country: 'US',
      email: req.body.email,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
    });
    res.json({ id: account.id });
  } catch (error) {
    next(error);
  }
});

app.post('/account-links', async (req, res, next) => {
  try {
    const link = await stripe.accountLinks.create({
      account: req.body.account,
      refresh_url: `${baseUrl}/reauth`,
      return_url: `${baseUrl}/return`,
      type: 'account_onboarding',
    });
    res.json({ url: link.url, expiresAt: link.expires_at });
  } catch (error) {
    next(error);
  }
});

app.post('/checkout/destination', async (req, res, next) => {
  try {
    const amount = positiveInteger(req.body.amount, 'amount');
    const applicationFee = nonnegativeInteger(
      req.body.applicationFee,
      'applicationFee',
    );
    if (applicationFee >= amount) {
      throw new Error('applicationFee must be less than amount.');
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [{
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: amount,
          product_data: { name: 'Connect test purchase' },
        },
      }],
      payment_intent_data: {
        application_fee_amount: applicationFee,
        transfer_data: { destination: req.body.account },
      },
      success_url: `${baseUrl}/?checkout=success`,
      cancel_url: `${baseUrl}/?checkout=cancelled`,
    });
    res.json({ id: session.id, url: session.url });
  } catch (error) {
    next(error);
  }
});

app.post('/payments/separate', async (req, res, next) => {
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: positiveInteger(req.body.amount, 'amount'),
      currency: 'usd',
      automatic_payment_methods: { enabled: true },
      transfer_group: requiredString(req.body.orderId, 'orderId'),
      metadata: { order_id: req.body.orderId },
    });
    res.json({
      id: paymentIntent.id,
      clientSecret: paymentIntent.client_secret,
      status: paymentIntent.status,
    });
  } catch (error) {
    next(error);
  }
});

app.post('/transfers', async (req, res, next) => {
  try {
    const transfer = await stripe.transfers.create({
      amount: positiveInteger(req.body.amount, 'amount'),
      currency: 'usd',
      destination: requiredString(req.body.account, 'account'),
      transfer_group: requiredString(req.body.orderId, 'orderId'),
      metadata: { order_id: req.body.orderId },
    });
    res.json({ id: transfer.id, amount: transfer.amount });
  } catch (error) {
    next(error);
  }
});

app.post('/refunds', async (req, res, next) => {
  try {
    const refund = await stripe.refunds.create({
      payment_intent: requiredString(req.body.paymentIntent, 'paymentIntent'),
      reverse_transfer: Boolean(req.body.reverseTransfer),
      refund_application_fee: Boolean(req.body.refundApplicationFee),
    });
    res.json({ id: refund.id, status: refund.status });
  } catch (error) {
    next(error);
  }
});

app.post('/transfers/:id/reverse', async (req, res, next) => {
  try {
    const reversal = await stripe.transfers.createReversal(req.params.id, {
      amount: req.body.amount
        ? positiveInteger(req.body.amount, 'amount')
        : undefined,
    });
    res.json({ id: reversal.id, amount: reversal.amount });
  } catch (error) {
    next(error);
  }
});

app.get(['/reauth', '/return'], (_req, res) => {
  res.redirect('/');
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(400).json({ error: error.message });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Connect starter running at ${baseUrl}`);
  });
}

function requiredString(value, name) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${name} is required.`);
  }
  return value.trim();
}

function positiveInteger(value, name) {
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer in the smallest currency unit.`);
  }
  return value;
}

function nonnegativeInteger(value, name) {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${name} must be a nonnegative integer.`);
  }
  return value;
}

export { app, nonnegativeInteger, positiveInteger, requiredString };
