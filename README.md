# A headless storefront and cart for sellers using Stripe

Give customers a choice of shipping or local pickup. In this Node.js and Hono example, shoppers choose a coffee grind, change quantities in their cart, and check out on your site. They can also join a monthly coffee club.

The fictional store, Cedar & Stone, uses **Flint Pay** for products, orders, and checkout. Stripe Elements collects payment details. You need a Flint sandbox key. The app doesn't connect to your existing Stripe account or import its products.

![Cedar & Stone example cart with two bags of coffee and a mug, a $60 subtotal, and a choice of free pickup or $9 shipping](docs/preview.svg)

[Sign up for Flint Pay](https://app.withflintpay.com/sign-up?ref=github-headless-storefront) · [Storefront guide](https://developers.withflintpay.com/docs/guides/headless-storefront?ref=github-headless-storefront) · [All Flint examples](https://github.com/flint-pay/examples)

## Quick start

Use Node.js 24 or later and npm. From the root of this repository, install the locked dependencies and run the local checks. You don't need credentials for these steps.

```sh
npm ci
npm run check
```

To run the store, use a **dedicated Flint sandbox** with card payments ready (`accept_card_payments`). Copy the [settings template](.env.example).

```sh
cp .env.example .env
```

Set `FLINT_API_KEY` to the sandbox test key and `FLINT_SANDBOX_ID` to the matching sandbox ID in `.env`. Keep both on the server. Live keys and mismatched sandboxes are refused.

The key needs access to the catalog, customers, orders, checkout sessions, and the resources in [setup](scripts/setup.ts). Include `commerce.orders.read` and `payments.payment_intents.read` so the app can identify pending payments after a reload.

```sh
npm run setup
```

Review the proposed changes. The command above reads the sandbox and previews the changes. **Applying setup changes the sandbox's default delivery methods and enabled payment options.** It also creates sample products, two monthly plans, a pickup location, and the `WELCOME10` discount. The first apply saves the previous checkout settings under `data/`.

```sh
npm run setup -- --apply
npm run dev
```

Open [the store](http://localhost:4100). Add two bags of house blend and a stoneware mug. The cart should show **$60.00** before delivery, discounts, and tax. Choose **Check out** to compare $9 US shipping with free pickup near ZIP code `78701`. You can stop before payment.

## How the cart works

| Buyer action | What the store does |
| --- | --- |
| Browse products | [Catalog](src/flint/catalog.ts) reads active products and plans tagged `example_catalog=cedar-and-stone`. The product page offers whole bean or ground coffee. |
| Edit a cart | [Cart storage](src/store/cart.ts) keeps variants and quantities in SQLite. It combines matching variants on sign-in and limits each line to 20 units. |
| Check out | [Checkout](src/flint/checkouts.ts) turns the cart into a Flint order and starts a headless session. [Hono](src/app.ts) serves the checkout page on your domain. |
| Choose delivery | Buyers can select a shipping quote or pickup location, add a pickup tip, apply a discount, or redeem a gift card. |
| Join the club | The $22 monthly plan has a separate signup flow. The trial option collects a payment method for a 14-day free trial. |

To change the sample, start with [the catalog and pricing](scripts/setup.ts), [store pages](src/views/pages), [buyer-facing text](src/copy.ts), and [styles](public/styles.css). Setup reuses products it already created. Editing a price in the script won't update an existing product.

## Checkout and accounts

- The store renders checkout itself. Some payment methods, such as Affirm, can open a Flint-hosted step and return the buyer to the store. The [return route](src/app.ts) reads payment status. It never submits a second payment.
- The [payment engine](src/payments/engine.ts) checks the total the buyer saw against the order and saves a request key before submitting. If the response is lost, it reuses that key while the cart stays locked.
- Optional signed webhooks arrive at `POST /webhooks/flint` when you configure `FLINT_WEBHOOK_SECRET`. Checkout also works without webhooks.
- To add order tracking and subscription management, run the [customer account portal](https://github.com/flint-pay/customer-account-portal) on the same host and sandbox. Use the same absolute `IDENTITY_DATABASE_PATH` outside both repositories and the same `SESSION_COOKIE_NAME` in both apps. Keep their app databases separate. Set `ACCOUNT_APP_ORIGIN=http://localhost:4200` here and `STOREFRONT_ORIGIN=http://localhost:4100` in the portal. Leave the account origin blank to run the store alone.

## Local tests

`npm run check` checks TypeScript and runs the unit tests and local gift card integration tests. Node runs the source directly, so there's no build step. To test the pages in Chromium, run the following commands.

```sh
npx playwright install chromium
npm run test:browser
```

The browser suite starts its own server on port 4190 and uses in-memory orders and a Stripe.js stub. It covers cart edits, accessibility, checkout, and interrupted requests. It doesn't contact a payment provider or verify a real sandbox.

## Limits

- Test mode only. The example pins the beta SDK `@flintpay/node@9.0.0-beta.2`. Its API can change. Use only test details and an inbox you control. The sandbox can send verification codes and receipts.
- Run one long-lived Node.js process. The example stores checkout credentials and buyer data in local SQLite files. Replace the sample sign-in and protect stored data before adapting it for real buyers.
- Wallets require a registered HTTPS domain. ACH debit requires activation, Affirm requires eligibility, and automatic tax requires a connection. The optional `npm run setup -- --check` creates and then cancels a $2 sandbox ACH payment intent and creates and closes a service order when supported. It is separate from the local checks.
- Buyers can redeem gift cards. Flint may display a verification frame after repeated failed codes. This store doesn't sell gift cards or display loyalty points.

## More examples and guides

- [Next.js checkout with loyalty rewards](https://github.com/flint-pay/nextjs-headless-checkout) and [Node.js webhook receiver](https://github.com/flint-pay/node-webhook-receiver)
- [Build your own checkout](https://developers.withflintpay.com/docs/guides/headless-checkout?ref=github-headless-storefront), [secure your checkout](https://developers.withflintpay.com/docs/guides/headless-checkout-security?ref=github-headless-storefront), and [handle declines and retries](https://developers.withflintpay.com/docs/guides/declines-and-payment-attempts?ref=github-headless-storefront)

Adapted from the [original Cedar & Stone storefront](https://github.com/flint-pay/examples/tree/dab75c4b55cbf2080845f6e4d3b5ac5b6a780e01/headless/storefront) in Flint Pay examples. The original code and product illustrations are included under the [Apache License 2.0](LICENSE).
