# Digital Pantry source register

This register classifies the supplied source addresses by what they provide and how Digital Pantry can use them. A source address is not, by itself, evidence of API access, credentials, permission to copy data, or a successful import.

## Product catalogue sources

| Source | Source type | Current repository handling |
|---|---|---|
| `485dd0-2.myshopify.com` | Shopify store | Direct read-only Shopify Admin GraphQL importer; requires its own server-side token. |
| `nsebj4-cj.myshopify.com` | Shopify store | Direct read-only Shopify Admin GraphQL importer; requires its own server-side token. |
| `pgynix-jx.myshopify.com` | Shopify store | Direct read-only Shopify Admin GraphQL importer; requires its own server-side token. |
| `acggoods.com/store/sweet-shop` | Creator storefront | Seller-authorised CSV/data-file import only. Do not scrape; ACGGOODS terms prohibit unauthorised scraping. |
| `depop.com/japstudios` | Depop seller profile | Seller-authorised CSV import. Direct Selling API access is private and requires Depop partner approval. |
| `japstudios.etsy.com` | Etsy shop | Seller-authorised CSV import. Etsy Open API v3 provides shop-listing endpoints; a direct connection requires a registered Seller App/API key and the applicable authorisation. |
| `patreon.com/JAPStudios/shop` | Patreon creator shop | Seller-authorised product export/CSV import. The published API v2 resource endpoint list covers identity, campaigns, members, posts, lives and webhooks; it does not document a shop-product catalogue endpoint. |
| `vinted.com/member/<seller-id>` | Vinted seller profile | Seller-authorised CSV import. Direct Vinted Pro integration requires the account to be allowlisted. |

### Shopify destination

`japbstudios.myshopify.com` is the supplied destination store, not a catalogue-import source. The current importer reads from the three Shopify source stores above into private Digital Pantry drafts. It does not publish Digital Pantry listings to the destination store; outbound Shopify publishing is not implemented here.

## Direct Shopify integration

The direct Shopify importer is read-only. It imports active USD catalogue variants with available, positively tracked inventory into private Digital Pantry drafts. It does not publish to the source store or change source inventory. See [catalogue import and export rules](catalog-import.md).

The three Shopify source domains above are present in `src/lib/shopify-import-fns.js`. Each requires a distinct server-side Base44 secret. Presence in source code does not establish that the secret has been supplied, that API access works, or that products have been imported.

### Other marketplace API access

- **Etsy:** The Open API v3 supports listing retrieval for a shop. Etsy Seller App access is scoped to the registered seller's own shop. An application serving other sellers requires the applicable Commercial Access and seller OAuth consent. The repository does not currently implement Etsy OAuth or direct Etsy catalogue import.
- **Depop:** The Selling API documentation identifies the API as private and directs prospective partners to contact Depop. No partner credentials or direct Depop importer are present in this repository.
- **Vinted:** Vinted Pro Integrations are limited to allowlisted Vinted Pro businesses and use signed requests. No allowlist status, access key or signing key has been verified here; no direct Vinted importer is implemented.
- **Patreon:** The published API v2 documentation lists campaign, member, post, live and webhook resources, not a shop-product listing endpoint. The API v1 retirement date was October 7, 2026. No Patreon product importer is implemented.
- **ACGGOODS:** Its published terms prohibit unauthorised scraping. No public catalogue API or authorised export endpoint has been established from the supplied storefront URL. Use a seller-provided export or data file.

## Referral and promotional links

These addresses are referral, affiliate, reward, discount or campaign links—not catalogue APIs or product export endpoints. They should be retained as attribution references outside the product importer and must not be treated as permission to copy a merchant's catalogue.

- AIR UP / Mention Me
- Grove
- Growi
- HelloFresh
- Hot Ones
- Honey
- Magic Spoon
- Misfits Market
- RYZE Superfoods
- Shopify / PXF
- Thinx
- Thrive Market
- Top of the Mornin Coffee
- Vinted invitation link

The individual referral codes and tracking paths are intentionally not reproduced in this public source register.

## GitHub code and documentation sources

The supplied GitHub addresses are repository indexes for these organisations:

- `amazon-archives`
- `AuroraOSS`
- `blueapron`
- `Cook-Unity`
- `depop`
- `etsy`
- `f-droid`
- `GoshPosh`
- `hellofresh`
- `M-China`
- `vinted`

These are potential code-research sources, not product feeds. Repository code must be assessed individually for relevance, licence, dependencies, provenance, security and compatibility before any files are adapted or mirrored. An organisation's repository index is not a request or permission to merge every repository into Digital Pantry. No third-party repository has been bulk-merged by this source-register change.

The supplied `JAPStudios/Sweet-Shop` address identifies the GitHub repository being updated in this work. GitHub commits change that repository; they do not, by themselves, deploy the application or import external catalogue data.

## Current implementation boundary

- Direct API catalogue import: Shopify only.
- Seller-authorised file import: CSV with source metadata for Shopify, Etsy, Depop, Vinted, Patreon and ACGGOODS.
- Seller catalogue export: seller-owned catalogue records as CSV, excluding internal verification and other-seller data.
- Referral links: attribution references only; not imported as products.
- GitHub organisation indexes: code research only; no automatic repository mirroring or bulk merging.

Do not mark an external source as connected or imported until its required authorisation is present and a successful source request/import has been verified.
