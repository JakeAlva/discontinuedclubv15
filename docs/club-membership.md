# Club membership

## Customer rules

- Accounts remain optional; ordinary guest checkout is unchanged.
- A verified primary email with no previous paid website order gets 5% off one first order, all direct-checkout categories.
- A prior paid or partially refunded website order with a positive retained payment unlocks one 10% soda/energy reward. It never renews after later purchases.
- Past guest orders count when their checkout email matches the verified account email. Fully refunded/disputed purchases do not qualify for the returning reward, and a refund does not automatically reissue a used reward.
- Only one reward per order. Existing direct prices remain the base price; shipping and tax are not discounted. The free-shipping threshold uses the original item subtotal.
- Drink eligibility is explicitly classified in `rewardDrink` in `lib/club.mjs`. Review this list when adding a new beverage brand; tea, water and merchandise are not eligible. Liquid Death Blood Zero is energy; Pop-Tarts Carnage is tea.
- Offers are one use per verified email, not a guarantee of one use per human with multiple addresses.

## Implementation

Clerk provides verified identity; Netlify Functions and a private, strongly consistent `dc-club-v1-production` Blobs store hold membership, consent and redemption records. Supabase is not used. Existing production environment variables are reused.

Member checkout validates server catalog prices and current order history. Stripe Customer email is fixed to the verified member email. A conditional reward claim prevents concurrent redemption, and a unique single-redemption coupon restricts the drink reward to eligible Stripe products. The browser must confirm the currently quoted reward before opening checkout.

Member sessions use `customer_update.shipping=auto` and `customer_update.address=auto` so the newly collected address works with the existing automatic-tax configuration. See [Stripe's existing-customer Checkout integration](https://docs.stripe.com/tax/checkout/page).

Paid Stripe sessions permanently settle a reward. Cancelled/expired unpaid sessions release it. An uncertain Stripe response keeps the claim pending until reconciliation; it does not permit an extra discounted session. Session recovery searches a bounded window (up to 1,000 sessions); failures require a manual owner check, not deleting a claim blindly. An asynchronous payment that is still processing stays pending.

The new-membership prompt stores only dismissal/known-member preferences locally and an optional email prefill in session storage. The email is not placed in a URL. The prompt waits until consent dialogs, cart and navigation overlays are closed, and is suppressed after dismissal or known membership.

## Email preferences and owner workflow

Signup is not marketing consent. Members explicitly opt in or out under My Club > Preferences. Consent time and version are stored. The paid-orders admin page has a Club email list and a CSV export of current opted-in members only. Re-export before a campaign to honor changes; do not reuse stale lists.

This release does not send customer emails or run automatic marketing campaigns. A future sending integration must include unsubscribe handling and keep preferences synchronized. Review requests and transaction emails are separate existing workflows.

## Verification

Run `npm run build` and `node --test tests/*.test.mjs`. Club tests cover server pricing, category restrictions, no stacking, guest preservation, verified identity, CSRF/body limits, opt-in consent, conditional redemption, cancellation, unknown Stripe outcomes and preorder reservation failures.

`ORDER_PREVIEW=1 PORT=4187 node scripts/dev-server.mjs` runs isolated in-memory sample orders/identities with checkout and email disabled. Do not use fixture data as evidence of real sales. Production verification should use the user's signed-in account to inspect benefits and a quote without creating a purchase.
