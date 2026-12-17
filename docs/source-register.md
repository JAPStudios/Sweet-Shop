# Digital Pantry source register

This register classifies the supplied source addresses by what they provide and how Digital Pantry can use them. A source address is not, by itself, evidence of API access, credentials, permission to copy data, or a successful import.

## Complete supplied address inventory

The following table preserves the exact addresses supplied for this work. A URL is classified by its function; it is not treated as proof of access, authorisation, a working API or a successful transfer.

| Supplied address | Classification | Repository action |
|---|---|---|
| `485dd0-2.myshopify.com` | Shopify catalogue source | Direct read-only importer; separate server-side token required. |
| `nsebj4-cj.myshopify.com` | Shopify catalogue source | Direct read-only importer; separate server-side token required. |
| `pgynix-jx.myshopify.com` | Shopify catalogue source | Direct read-only importer; separate server-side token required. |
| `japbstudios.myshopify.com` | Shopify destination | Destination only; outbound product publishing is not implemented. |
| `acggoods.com/store/sweet-shop` | Seller storefront | Seller-authorised CSV/data-file import; no scraping. |
| `depop.com/japstudios` | Seller profile | Seller-authorised CSV import; direct Selling API access requires partner approval. |
| `partnerapi.depop.com` | Depop API documentation | API research; private partner API, not a public catalogue feed. |
| `developer.etsy.com` | Etsy developer documentation | API research; direct import requires an app/API key and seller authorisation. |
| `japstudios.etsy.com` | Etsy seller shop | Seller-authorised CSV import; direct API integration is not implemented. |
| `patreon.com/JAPStudios/shop` | Patreon creator shop | Seller-authorised product export/CSV; no documented shop-catalogue API endpoint. |
| `pro-docs.svc.vinted.com` | Vinted Pro API documentation | API research; allowlisting and signed credentials required. |
| `vinted.com/member/3223706958` | Vinted seller profile | Seller-authorised CSV import; direct API integration is not implemented. |
| `vinted.com/invite/japbstudios/VcjvOv4ppHdVu56ugrobs72g075zu25md` | Vinted invitation/referral | Attribution/invitation reference; not a product feed. |
| `air-up.mention-me.com/m/ol/sa3vq-jenny-potter` | AIR UP / Mention Me referral | Referral attribution only; not a product feed. |
| `grove.co/referrer/387904518` | Grove referral | Referral attribution only; not a product feed. |
| `growi.io/affiliate/profile/6972522` | Growi affiliate profile | Affiliate attribution only; not a product feed. |
| `hellofresh.com/pages/raf_lp11` | HelloFresh referral | Referral attribution only; not a product feed. |
| `hotones.com/JENNY85282` | Hot Ones referral | Referral attribution only; not a product feed. |
| `joinhoney.com/ref/wk7iu8c` | Honey referral | Referral attribution only; not a product feed. |
| `magicspoon.attn.tv/l/wLe/-WV1k` | Magic Spoon campaign/referral | Campaign attribution only; not a product feed. |
| `misfitsmarket.com/?promo=COOKWME-KW6AGDJARDMKOV` | Misfits Market promotion | Promotion attribution only; not a product feed. |
| `ryzesuperfoods.com/?referral_code=yrZDdAggcexK43n1k` | RYZE referral | Referral attribution only; not a product feed. |
| `shopify.pxf.io/2RyvOg` | Shopify / PXF affiliate link | Affiliate attribution only; not a product feed or destination-store API. |
| `thinx.club/jennypotter` | Thinx referral | Referral attribution only; not a product feed. |
| `thrv.me/riQRRW` | Thrive Market referral | Referral attribution only; not a product feed. |
| `topofthemornincoffee.com/SFRCBVHV` | Top of the Mornin Coffee referral | Referral attribution only; not a product feed. |
| `github.com/JAPStudios/Sweet-Shop` | Digital Pantry source repository | Repository under active development; application source and documentation. |
| `github.com/orgs/amazon-archives/repositories` | GitHub organisation repository index | Inspect individual repositories; no blanket import or merge. |
| `github.com/orgs/AuroraOSS/repositories` | GitHub organisation repository index | Inspect individual repositories; no blanket import or merge. |
| `github.com/orgs/blueapron/repositories` | GitHub organisation repository index | Inspect individual repositories; no blanket import or merge. |
| `github.com/orgs/Cook-Unity/repositories` | GitHub organisation repository index | Inspect individual repositories; no blanket import or merge. |
| `github.com/orgs/depop/repositories` | GitHub organisation repository index | Inspect individual repositories; no blanket import or merge. |
| `github.com/orgs/etsy/repositories` | GitHub organisation repository index | Inspect individual repositories; no blanket import or merge. |
| `github.com/orgs/f-droid/repositories` | GitHub organisation repository index | Inspect individual repositories; no blanket import or merge. |
| `github.com/orgs/GoshPosh/repositories` | GitHub organisation repository index | Inspect individual repositories; no blanket import or merge. |
| `github.com/orgs/hellofresh/repositories` | GitHub organisation repository index | Inspect individual repositories; no blanket import or merge. |
| `github.com/orgs/M-China/repositories` | GitHub organisation repository index | Inspect individual repositories; no blanket import or merge. |
| `github.com/orgs/vinted/repositories` | GitHub organisation repository index | Inspect individual repositories; no blanket import or merge. |
| `sweet-shop-1.base44.app` | Base44 application address | Existing application URL; app source is edited and deployed through Base44, separately from GitHub commits. |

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
