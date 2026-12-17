# Sweet Shop: Digital Pantry

Sweet Shop: Digital Pantry is an open online marketplace where individuals and organisations can sell their own creations independently, without cost or restriction, and where people can order life essentials at reduced or no cost according to income eligibility recognised by Butter Bank.

The project is designed around affordable life essentials while also accommodating other reasonably priced goods. Sellers package all items belonging to one order together. For a multi-seller order, the delivery model has the driver collect the packages from each seller before delivering the consolidated order to the buyer. Checkout is intended to calculate delivery charges, with a discount when multiple items come from the same seller pickup location.

The marketplace is intended to make every user part of the seller union. Individuals and organisations can sell their own goods; organisations use employee accounts associated with the organisation. When an employee leaves, the organisation's worker access is revoked and the account remains a regular marketplace account. JaMail is the intended account and organisation identity service.

The catalogue also includes handcrafted, made-to-order products made by incarcerated artisans. Their work is offered internationally and the maker receives financial compensation. Product listings are not made public until Digital Pantry has checked the seller's legitimacy and tested the product. Shopify and other seller-authorised catalogue sources are inputs to this marketplace, not replacements for the Digital Pantry listing-verification process.

## Project components in this repository

This repository contains the application source for Sweet Shop: Digital Pantry. The application uses TanStack Start, React 19 and JavaScript, with Base44 entities and server functions for application data and operations. Its Shopify integration is a read-only catalogue importer that transfers seller-authorised product data into Digital Pantry listings. This repository does not contain a Shopify theme or Hydrogen storefront implementation, and changes committed here do not directly modify or publish the Shopify storefront.

- `src/routes/` contains the application pages.
- `src/lib/` contains server-side marketplace, seller, catalogue, organisation, income, order and integration functions.
- `base44/entities/` contains the application data models.
- `docs/catalog-import.md` describes catalogue import and export rules.
- `docs/source-register.md` classifies every supplied source address and records the verified integration boundaries.
- `AGENTS.md` contains development and security conventions for the Base44 application.

## Current application behaviour

- Public marketplace results include listings with a `verified` status only. New and imported listings remain private drafts until the Digital Pantry verification process is completed.
- Seller accounts can create listings and import seller-authorised catalogue data. The application records seller-union membership on seller profiles.
- The direct Shopify catalogue importer reads the configured Shopify source domains listed in `src/lib/shopify-import-fns.js`. It reads catalogue data through the Shopify Admin GraphQL API and requires a separate server-side Base44 secret for each configured source. The presence of a configured source in code does not mean its API token has been supplied or that its catalogue has been imported.
- CSV imports support source metadata for Shopify, Etsy, Depop, Vinted, Patreon and ACGoods. Direct API import is implemented for Shopify; other sources require authorised exports or separately authorised integrations.
- The seller dashboard can export the signed-in seller's own catalogue records as UTF-8 CSV, including source identifiers used for re-import matching. The export excludes internal verification notes and other sellers' records.
- Organisation records and employee memberships are currently maintained within Digital Pantry. JaMail account, organisation and employment synchronisation is not implemented. Revoking a local worker membership removes that worker's listing access in this application.
- Butter Bank is the intended source of income eligibility decisions and affordability adjustments. The Butter Bank assessment connection is not implemented; the application does not create an external assessment or invent/apply an income-based price adjustment.
- Delivery quotes group sellers by pickup location and use the configured delivery-rate schedule. Payment processing is not configured, so checkout does not create paid orders or reserve stock.
- UnterSous is the intended driver and delivery service. The current application records parcel and pickup information locally; it does not send orders or pickup details to the UnterSous mobile application, dispatch a driver or receive delivery-status updates.

These statements distinguish the intended Digital Pantry service model from functions currently implemented in this repository. They do not imply that JaMail, Butter Bank or UnterSous themselves do not exist.

## Shopify catalogue connections

The seller import interface exposes all four supplied Shopify addresses as individually selectable connections:

| Shopify address | Base44 server secret |
|---|---|
| 485dd0-2.myshopify.com | SHOPIFY_ADMIN_TOKEN_485DD0_2 |
| nsebj4-cj.myshopify.com | SHOPIFY_ADMIN_TOKEN_NSEBJ4_CJ |
| pgynix-jx.myshopify.com | SHOPIFY_ADMIN_TOKEN_PGYNIX_JX |
| japbstudios.myshopify.com | SHOPIFY_ADMIN_TOKEN_JAPBSTUDIOS |

The importer does not assign source or destination roles to these addresses. It uses the connection selected in the seller import interface to read catalogue data and create or refresh private Digital Pantry listings. Each connection requires its own authorised Admin API token. A configured secret is not proof that the token works or that an import has succeeded.

Each token requires the Shopify Admin API scopes read_products and read_inventory. Tokens are read server-side and are not returned to the browser. Imported listings remain private until the Digital Pantry verification process is completed. See [the catalogue import guide](docs/catalog-import.md) for pagination, variant, inventory and re-import rules.

## Development

The application uses Node.js and npm. The Base44 CLI provides the local application environment and deployment commands:

```bash
npm ci
base44 login
base44 link
base44 dev
```

Validate changes with:

```bash
npm run lint
npm run build
```

Build and publish through the Base44 workflow:

```bash
npm run build
base44 deploy
```

The Base44 deployment is separate from committing and pushing changes to this GitHub repository. A GitHub commit does not, by itself, deploy the Base44 application or import live Shopify catalogues.
