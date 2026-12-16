# Digital Pantry catalogue imports

## Shopify stores

The seller import page has a direct, read-only catalogue importer for these configured stores:

- 485dd0-2.myshopify.com
- nsebj4-cj.myshopify.com
- pgynix-jx.myshopify.com

Configure one Base44 secret for each store:

| Store | Base44 secret |
|---|---|
| 485dd0-2.myshopify.com | SHOPIFY_ADMIN_TOKEN_485DD0_2 |
| nsebj4-cj.myshopify.com | SHOPIFY_ADMIN_TOKEN_NSEBJ4_CJ |
| pgynix-jx.myshopify.com | SHOPIFY_ADMIN_TOKEN_PGYNIX_JX |

Each token needs the Shopify Admin API scopes read_products and read_inventory. The importer uses the versioned Shopify Admin GraphQL API (2026-10). Tokens are read only on the server and are never returned to the browser.

The importer reads active products and up to 20 variants per product. Each available variant with positive tracked inventory becomes a separate Digital Pantry draft listing. Prices are imported only when the source shop currency is USD. Products with more than 20 variants, unavailable variants, zero stock and untracked inventory are skipped rather than assigning invented inventory. It reads up to 50 source products per invocation; when more products remain, the next-cursor control continues the import.

A repeat import refreshes matching draft or rejected listings owned by the importing seller. Verified listings, listings in review and listings owned by another seller are left unchanged. New listings are private drafts and must pass Digital Pantry's product verification before appearing publicly. The import does not change the source Shopify store, its inventory, or its product publication status.

## CSV imports from other stores

The CSV importer recognises source metadata columns:

- source_platform
- source_store_domain
- source_product_id
- source_variant_id
- source_variant_label
- source_product_url
- source_sku
- source_vendor
- source_tags
- source_currency

If source_platform is omitted, it is inferred from source_product_url for Shopify, Etsy, Depop, Vinted, Patreon and ACGoods domains. Reimporting a row with a matching source store domain and source identifier refreshes an existing draft or rejected listing instead of creating another copy. Verified listings and listings in review are not overwritten.

The current direct API integration is Shopify only. Etsy and Patreon product records can be imported from seller-authorised product exports when those account tools provide them. Depop's Selling API is private and requires partner access; Vinted Pro integrations are limited to allowlisted businesses. ACGGOODS' published terms prohibit scraping, and its public documentation does not establish a product-catalogue export or public API. No automated collection from those services is implemented. ACGGOODS items may be imported only from an authorised product export or data file supplied by the seller. The affiliate and referral URLs in the project notes are not product catalogues and are not imported as listings.
