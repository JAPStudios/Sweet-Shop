# Digital Pantry catalogue imports and exports

See the [source register](source-register.md) for the complete supplied-source classification, API access requirements and current integration boundaries.

## Shopify catalogue imports

The seller import page exposes all four supplied Shopify addresses as individually selectable catalogue connections:

- 485dd0-2.myshopify.com
- nsebj4-cj.myshopify.com
- pgynix-jx.myshopify.com
- japbstudios.myshopify.com

Configure the corresponding Base44 secret for the selected connection:

| Shopify address | Base44 secret |
|---|---|
| 485dd0-2.myshopify.com | SHOPIFY_ADMIN_TOKEN_485DD0_2 |
| nsebj4-cj.myshopify.com | SHOPIFY_ADMIN_TOKEN_NSEBJ4_CJ |
| pgynix-jx.myshopify.com | SHOPIFY_ADMIN_TOKEN_PGYNIX_JX |
| japbstudios.myshopify.com | SHOPIFY_ADMIN_TOKEN_JAPBSTUDIOS |

The importer does not infer or assign a source/destination relationship among these addresses. The selected connection is queried through the Shopify Admin GraphQL API, and eligible variants are added to private Digital Pantry drafts. Each connection requires its own authorised token. A secret being present does not establish that Shopify authorisation succeeds.

Each token needs the Shopify Admin API scopes read_products and read_inventory. The importer uses the versioned Shopify Admin GraphQL API (2026-10). Tokens are read only on the server and are never returned to the browser.

The importer reads active products in pages of 10, up to 50 products per invocation. It initially reads 20 variants per product and then follows the Shopify variant cursor in pages of up to 250 when additional variants exist. The pagination loop is bounded to nine follow-up pages; if Shopify still reports more pages, the import fails rather than silently creating a partial listing set. Each available variant with positive tracked inventory becomes a separate Digital Pantry draft listing. Prices are imported only when the selected shop currency is USD. Unavailable variants, zero stock and untracked inventory are skipped. When more products remain, the next-cursor control continues the import.

A repeat import refreshes matching draft or rejected listings owned by the importing seller. Verified listings, listings in review and listings owned by another seller are left unchanged. New listings are private drafts and must pass Digital Pantry product verification before appearing publicly. The importer does not publish products or change inventory in the selected Shopify connection.


## CSV imports from other catalogue sources

The CSV importer recognises these source metadata columns:

- `source_platform`
- `source_store_domain`
- `source_product_id`
- `source_variant_id`
- `source_variant_label`
- `source_product_url`
- `source_sku`
- `source_vendor`
- `source_tags`
- `source_currency`

If `source_platform` is omitted, it is inferred from `source_product_url` for Shopify, Etsy, Depop, Vinted, Patreon and ACGoods domains. Reimporting a row with a matching source platform, store domain and source identifier refreshes an existing draft or rejected listing instead of creating another copy. Verified listings and listings in review are not overwritten.

The seller import page accepts CSV files up to 5 MB and processes valid rows in batches of up to 50. Each imported listing remains private until it passes Digital Pantry's verification process. If a batch fails after earlier batches have completed, the page reports the number already imported so those rows can be removed before retrying.

The current direct API integration in this repository is Shopify only. Etsy's Open API v3 can support a future direct connection to the seller's own shop through a registered Seller App, an API key and OAuth authorisation. Seller App access is limited to the registered shop; a marketplace serving other sellers would need the applicable Commercial Access. No Etsy credentials or OAuth connection are configured here. Depop's Selling API is private and requires partner access arranged with Depop. Vinted Pro API access is restricted to allowlisted Vinted Pro businesses and requires its signed-token authentication. Patreon API v2 documents campaign, member, post and live resources, but no shop product-catalogue endpoint; API v1 retired on October 7, 2026. Patreon shop products therefore need an authorised product export unless Patreon provides a separate supported feed. ACGoods' published terms prohibit scraping, and its public documentation does not establish a product-catalogue export or public API. ACGoods items may be imported only from an authorised product export or data file supplied by the seller. Affiliate and referral URLs are not product catalogues and are not imported as listings.

## Seller catalogue export

The seller dashboard's CSV export includes only catalogue records owned by the signed-in seller. It exports listing details, source platform and store identifiers, product and variant identifiers, source URLs, SKU, vendor, tags and currency. These identifiers allow an exported catalogue to be edited and re-imported without automatically creating duplicate draft listings.

The export is limited to 5,000 records per request. It excludes internal verification notes, legitimacy and test records, private identity data and other sellers' listings. Exporting a catalogue does not publish listings or change their verification status.
