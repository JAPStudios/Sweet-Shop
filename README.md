# Sweet Shop: Digital Pantry

Sweet Shop: Digital Pantry is an open online marketplace where individuals and organisations can offer their own creations independently. Its purpose includes making essential goods available at lower cost or free according to income eligibility recognised by Butter Bank, alongside reasonably priced non-essential goods.

The marketplace is designed around independent sellers, organisation worker accounts, seller-union membership, verified listings, made-to-order goods and compensated inmate-produced handicrafts. Sellers package the items in each order; UnterSous is the intended collection and delivery service. Orders involving multiple sellers require all seller parcels to be collected before the buyer's delivery begins.

This repository contains the Base44 application built with TanStack Start, React 19 and JavaScript. It is not a Shopify theme repository. Shopify is one of the external catalogues from which seller-owned listings can be imported.

## Application structure

- `src/routes/`: TanStack Start file routes.
- `src/lib/`: server functions, marketplace logic, authentication, imports and service integration boundaries.
- `src/components/`: marketplace, seller, organisation, driver and shared interface components.
- `base44/entities/`: Base44 data schemas and row-level access rules.
- `docs/`: operational notes, including catalogue import behavior.
- `.github/workflows/validate.yml`: dependency installation, lint and production-build validation.

## Current application capabilities

- Public browsing of listings that have passed Digital Pantry's verification process.
- Seller profiles and listing creation, editing, submission and administrator review.
- Organisation accounts, worker memberships and revocation of locally recorded memberships.
- Seller-provided CSV catalogue imports with source metadata and duplicate handling.
- A server-side, read-only Shopify Admin GraphQL catalogue importer for the three configured Shopify domains listed below.
- Basket management and delivery quotes based on distinct seller pickup locations.
- A driver pickup board that groups parcels by pickup location and records collection and delivery status manually.

## Integration boundaries

The application records the intended roles of JaMail, Butter Bank and UnterSous, but the corresponding external service connections are not implemented in this repository:

- JaMail is intended to provide account identity and organisation/worker permissions. The current app uses Base44 sign-in and local organisation membership records.
- Butter Bank recognition of income eligibility is intended to determine affordability adjustments on essential goods. The current app does not request or receive a Butter Bank determination; it does not invent an income category or adjustment.
- UnterSous is intended to receive seller pickup and delivery work. The current driver board records parcel status locally; it does not dispatch a run to UnterSous or assign a driver.

Checkout is intentionally closed until payment processing and order creation are implemented. A delivery quote is not a payment and does not create an order, reserve stock or charge a buyer. Do not treat the manual driver board as an external dispatch integration.

The missing service connections must be implemented against their actual service/API contracts. Do not add guessed endpoints, credentials or response formats.

## Shopify catalogue import

The seller import page supports these Shopify stores:

- `485dd0-2.myshopify.com`
- `nsebj4-cj.myshopify.com`
- `pgynix-jx.myshopify.com`

The importer requires one Base44 server secret per store:

| Shopify store | Base44 secret |
|---|---|
| `485dd0-2.myshopify.com` | `SHOPIFY_ADMIN_TOKEN_485DD0_2` |
| `nsebj4-cj.myshopify.com` | `SHOPIFY_ADMIN_TOKEN_NSEBJ4_CJ` |
| `pgynix-jx.myshopify.com` | `SHOPIFY_ADMIN_TOKEN_PGYNIX_JX` |

Each token needs the `read_products` and `read_inventory` scopes. Tokens are read on the server and are not returned to the browser. Imported listings remain private drafts until they pass Digital Pantry's verification process. See [docs/catalog-import.md](docs/catalog-import.md) for import rules and source limitations.

The storefront screenshot supplied on 16 December 2026 displays `35dd0-2.myshopify.com` in the browser address bar and shows Shopify's “This store is unavailable” page. This differs from the configured `485dd0-2.myshopify.com` domain above. The screenshot therefore does not establish the status of the configured store, and it does not establish whether either store's authenticated Shopify Admin API is available. Neither API connection has been verified with its store token.

## Development and validation

The application uses Node.js and npm.

```bash
npm install
npm run lint
npm run build
```

The GitHub Actions workflow runs dependency installation, lint and a production build on pushes to `main` and `feature/**`, and on pull requests targeting `main`.

## External catalogue sources

Direct API import is currently implemented for Shopify only. Other supplied marketplace and store references are not treated as APIs merely because a profile, affiliate link or repository exists. Etsy, Depop, Vinted, Patreon and ACGoods imports require an authorised product data export or a verified API agreement; the application must not scrape services whose terms prohibit it. Affiliate and referral URLs are not product catalogues.
