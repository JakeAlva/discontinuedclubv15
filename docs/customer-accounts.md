# Customer Accounts and Shipping Queue

## Scope

- Optional Clerk email-verified accounts at `/account.html`.
- Guest checkout is unchanged; no Clerk script or authentication is required to pay.
- Private Netlify Blobs storage, accessed only through authenticated Functions.
- Owner shipping queue at `/orders-admin.html`, using the existing `REVIEWS_ADMIN_KEY`.
- No Supabase dependency, account, credentials, or data access.
- No new email automation, purchases, payment changes, or refunds.

## Production Configuration

Create a personal Discontinued Club Clerk application, separate from all work applications.
Use email sign-in, require email addresses, and require email verification at sign-up.
Production domain: `discontinuedclub.com`; frontend API domain: `clerk.discontinuedclub.com`.
Complete Clerk's DNS and certificate checks before enabling accounts. Keep the existing
Netlify website DNS and Zoho mail records intact. Do not substitute development keys in production.

Netlify environment variables, Functions scope, Production context only:

| Name | Value |
| --- | --- |
| `CLERK_PUBLISHABLE_KEY` | Production `pk_live_...` from this Clerk app |
| `CLERK_SECRET_KEY` | Production `sk_live_...`; mark secret, never publish |
| `CUSTOMER_ACCOUNTS_ENABLED` | `true` after domain verification and deployment |
| `REVIEWS_ADMIN_KEY` | Reuse existing owner key; do not replace it |
| `STRIPE_SECRET_KEY` | Existing site connection, unchanged |
| `STRIPE_WEBHOOK_SECRET` | Existing site connection, unchanged |

Never paste keys into chat, source files, static assets, or screenshots. The public
configuration function exposes only the publishable key and approved frontend hostname.
The backend refuses mismatched production/development keys and unapproved hostnames.
The account page has a page-specific CSP allowing Clerk and its verification services;
the rest of the site's CSP is unchanged. Header paths cover both extensionless and
`.html` account/admin URLs. Verify the served account CSP after deployment; a second
restrictive CSP must not prevent the Clerk scripts from loading.

Clerk sign-in/sign-up return to `/account.html`. Built-in components support account
management. Customer history uses the current, server-verified primary email address.
An arbitrary email query/body parameter, client metadata, or a guessed order ID never
grants access. Previous guest purchases appear only after they have been imported and
the buyer verifies the same checkout email. eBay purchases are not imported.

## Order Lifecycle

1. New Checkout sessions carry `dc_orders_version: 1`. Guest payments still work normally.
2. The existing signed Stripe webhook verifies successful, live, positive-total website
   payments. It then stores an authoritative snapshot and per-email index.
3. Fulfillment is stored separately using conditional writes, so webhook retries and
   historical imports cannot undo shipment updates.
4. In the owner queue, **Refresh from Stripe** imports/reconciles every page of website
   Checkout sessions. It reads Stripe; it does not alter payments, inventory or customers.
5. Older orders without the workflow marker remain **Shipping status unconfirmed**.
   Review these manually; many have already shipped. They are never automatically
   labeled awaiting shipment or marked shipped.
6. Customer and admin lists recheck payment status. Refunds and disputes are separated
   from the shipping queue; a failed payment check blocks shipping updates.
7. The owner records shipment date, carrier and tracking, or explicitly confirms a
   shipment without tracking. Dates are stored as Central calendar dates, not guessed UTC times.
8. Customers see shipment status and a carrier link. Saving tracking does **not** email them.

Store: `dc-customer-orders-v1-production`. Deploy previews use an isolated store name.
Canonical order data: `orders/<checkout-session-id>`. Email indexes use a SHA-256 digest
of the normalized email as a key, not a public lookup endpoint. The digest is not an
authentication secret. Fulfillment records: `fulfillment/<checkout-session-id>`.
The store is private, with strong consistency; none of its contents enter `dist`.

The current report is designed for this small store and reads the private order index
to compute exact status counts. Large catalogs of orders will need indexed queries or
archiving before scan time becomes material. There is no artificial 5,000-order cutoff.
This is not a multi-vendor marketplace or a warehouse system.

## Verification and Rollback

Run `npm run build`, then `npm test` (not concurrently: tests inspect `dist`).
`tests/orders.test.mjs` checks verified-email authorization, canonical-record checks,
privacy projections, pagination, duplicate events, conditional shipping writes,
refund/dispute guards, historical classification, date handling, and guest checkout.

Local UI preview without reading `.env`, sending mail, or creating payments:

```sh
ORDER_PREVIEW=1 PREVIEW_BUILD=1 PORT=4187 npm run dev
```

Open `/account.html`, then **Preview sign-in**. Open `/orders-admin.html` and use the
public fixture key `local-preview-orders-admin-not-secret`. These are in-memory sample
orders only. Restarting the preview discards them. `/preview-mobile.html` provides a
390px iframe viewport for responsive checks; `?admin=1` shows the admin page.
Preview routes, the fake SDK, and fixture keys exist only in `scripts/order-preview.mjs`,
not in deployed Functions or static output.

Before launch, verify actual Clerk sign-up/email verification, sign-in/sign-out,
unauthenticated API denial, a real owner's admin unlock, Netlify storage persistence,
and the complete historical Stripe import. Do not make a live test purchase or mark
an actual order shipped just to test. Historical tracking can be entered only when
confirmed by the owner. Keep customer accounts disabled until real sign-in is verified.

To disable customer sign-in, set `CUSTOMER_ACCOUNTS_ENABLED=false` and redeploy. Guest
checkout remains independent. Do not delete order storage or existing payment webhooks.
Netlify usage and Clerk quotas remain separate from Supabase; neither service's future
cost is guaranteed to be zero. Monitor usage in their respective dashboards.

## References

- https://clerk.com/docs/js-frontend/getting-started/quickstart
- https://clerk.com/docs/reference/backend/authenticate-request
- https://clerk.com/docs/guides/secure/best-practices/csp-headers
- https://docs.netlify.com/build/data-and-storage/netlify-blobs/

Dependency audit at implementation: the new Clerk backend dependency had no reported
advisories. Existing `fast-xml-parser`, `semver`, and `sharp` dependencies reported
advisories; unrelated upgrades were not included in this account feature.
