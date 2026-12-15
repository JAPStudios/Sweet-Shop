# Sweet Shop: Digital Pantry

Sweet Shop: Digital Pantry is an online marketplace for independently operated sellers and organisations. It is designed to bring product discovery, seller listings, listing verification, organisation-worker permissions, affordability support and consolidated delivery into one marketplace.

## Current application

The application is built with React 19 and TanStack Start. It uses Base44 for application data and authentication, with server-side functions for marketplace and account operations.

The current source includes:

- A public marketplace that displays verified product listings.
- Seller profiles and product listing workflows. New and imported listings enter draft status and must pass the verification workflow before appearing publicly.
- Organisation accounts and active worker-membership checks for listings created on an organisation's behalf.
- Seller-union membership recorded on seller profiles.
- Delivery quotes that group sellers sharing a pickup location.
- Order, shipment and driver-console workflows for recording parcel preparation, collection and delivery.
- Product provenance fields and maker-compensation requirements for listings identified as made by incarcerated artisans.

## Current implementation limits

The repository does not yet implement every planned service or transaction flow. These limits are important and should not be represented as completed functionality:

- Checkout is currently closed. The checkout page identifies Wix Payments as the selected provider, but the order-creation server function deliberately returns an unavailable response. No payment is confirmed and no order or stock reservation is created through checkout.
- Butter Bank income-assessment requests are not implemented. Until that workflow is implemented, the application does not apply income-based price reductions.
- The driver console records parcel and shipment status in the application. The UnterSous pickup-run request is currently a placeholder and does not dispatch a run.
- JaMail authentication and organisation-employment verification are not implemented as a connected identity flow. The current application uses its existing Base44 sign-in and in-app organisation membership records.

These are implementation-status notes, not restrictions on the intended scope of Digital Pantry.

## Development

The project uses Node.js and npm.

```bash
npm install
npm run dev
```

Available checks and build commands:

```bash
npm run lint
npm run build
```

The app is configured for the Base44 runtime and Cloudflare Workers build environment. Use the Base44 CLI for Base44-specific development and deployment workflows:

```bash
base44 dev
base44 deploy
```

Secrets, when a real server-side integration has been implemented and its configuration is defined, belong in Base44's server-side secrets store. Never place credentials in browser code or commit them to this repository.

## Repository structure

- `src/routes/`: file-based TanStack Router pages.
- `src/lib/`: server functions, authentication middleware, marketplace operations and service workflows.
- `src/components/`: shared application and interface components.
- `base44/entities/`: Base44 entity schemas.
- `docs/`: project documentation.
- `upstream/`: Git submodule references to external repositories. A submodule reference is not, by itself, a source-code integration into the Digital Pantry application.

## Contribution and integration

Changes should preserve the existing JavaScript/JSX and TanStack Start conventions. Read `AGENTS.md` before making application changes. Run `npm run lint` before completing code changes and run the build when the available environment supports it.

External projects should only be incorporated after their relevance, source contents, licence and compatibility have been reviewed. Do not describe a linked repository or submodule as an implemented Digital Pantry feature unless its code has actually been integrated and verified.
