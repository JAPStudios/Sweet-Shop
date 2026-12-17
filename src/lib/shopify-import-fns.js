import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { secrets } from "base44:runtime";
import { requireUser } from "@/lib/auth-middleware";
import { resolveOrganisation } from "@/lib/server-fns";

const API_VERSION = "2026-10";
const MAX_PRODUCT_PAGES = 5;
const MAX_VARIANT_PAGES = 9;

const SHOPIFY_STORES = {
  "485dd0-2": {
    label: "485dd0-2.myshopify.com",
    domain: "485dd0-2.myshopify.com",
    secretName: "SHOPIFY_ADMIN_TOKEN_485DD0_2",
  },
  "nsebj4-cj": {
    label: "nsebj4-cj.myshopify.com",
    domain: "nsebj4-cj.myshopify.com",
    secretName: "SHOPIFY_ADMIN_TOKEN_NSEBJ4_CJ",
  },
  "pgynix-jx": {
    label: "pgynix-jx.myshopify.com",
    domain: "pgynix-jx.myshopify.com",
    secretName: "SHOPIFY_ADMIN_TOKEN_PGYNIX_JX",
  },
  "japbstudios": {
    label: "japbstudios.myshopify.com",
    domain: "japbstudios.myshopify.com",
    secretName: "SHOPIFY_ADMIN_TOKEN_JAPBSTUDIOS",
  },
};

const PRODUCT_QUERY = [
  "query DigitalPantryCatalog($after: String) {",
  "  shop { name currencyCode }",
  "  products(first: 10, after: $after, query: " + JSON.stringify("status:active") + ") {",
  "    nodes {",
  "      id title descriptionHtml handle vendor productType tags onlineStoreUrl",
  "      featuredImage { url altText }",
  "      images(first: 5) { nodes { url altText } }",
  "      variants(first: 20) {",
  "        nodes {",
  "          id title sku price compareAtPrice inventoryQuantity availableForSale",
  "          inventoryItem { tracked }",
  "          image { url altText }",
  "          selectedOptions { name value }",
  "        }",
  "        pageInfo { hasNextPage endCursor }",
  "      }",
  "    }",
  "    pageInfo { hasNextPage endCursor }",
  "  }",
  "}",
].join("\n");

const VARIANT_QUERY = [
  "query DigitalPantryProductVariants($id: ID!, $after: String) {",
  "  node(id: $id) {",
  "    ... on Product {",
  "      variants(first: 250, after: $after) {",
  "        nodes {",
  "          id title sku price compareAtPrice inventoryQuantity availableForSale",
  "          inventoryItem { tracked }",
  "          image { url altText }",
  "          selectedOptions { name value }",
  "        }",
  "        pageInfo { hasNextPage endCursor }",
  "      }",
  "    }",
  "  }",
  "}",
].join("\n");

const cleanHtml = (value) =>
  String(value ?? "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();

const toCents = (value) => {
  if (value === null || value === undefined || String(value).trim() === "") return null;
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? Math.round(amount * 100) : null;
};

const safeImageUrl = (value) => {
  if (typeof value !== "string" || !value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : "";
  } catch {
    return "";
  }
};

const requireAdmin = (user) => {
  if (user?.role !== "admin") {
    throw Object.assign(new Error("Administrator access is required to import the connected organisation's Shopify catalogues."), {
      status: 403,
    });
  }
};

const getStoreToken = async (store) => {
  const value = await secrets.get(store.secretName);
  return typeof value === "string" && value.trim() ? value.trim() : "";
};

const requestShopify = async (store, token, after) => {
  const response = await fetch(
    "https://" + store.domain + "/admin/api/" + API_VERSION + "/graphql.json",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": token,
      },
      body: JSON.stringify({
        query: PRODUCT_QUERY,
        variables: { after: after || null },
      }),
    },
  );

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error("Shopify returned an unreadable response for " + store.domain + ".");
  }

  if (!response.ok) {
    throw new Error("Shopify returned HTTP " + response.status + " for " + store.domain + ".");
  }
  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    const messages = payload.errors.map((item) => item.message).filter(Boolean).join("; ");
    throw new Error(
      "Shopify could not read the catalogue for " + store.domain + ". Check that its Admin API token has read_products and read_inventory access. " +
      (messages || "The API returned a GraphQL error."),
    );
  }
  if (!payload.data?.shop || !payload.data?.products) {
    throw new Error("Shopify returned incomplete catalogue data for " + store.domain + ".");
  }
  return payload.data;
};

const requestShopifyVariants = async (store, token, productId, after) => {
  const response = await fetch(
    "https://" + store.domain + "/admin/api/" + API_VERSION + "/graphql.json",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": token,
      },
      body: JSON.stringify({
        query: VARIANT_QUERY,
        variables: { id: productId, after: after || null },
      }),
    },
  );

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error("Shopify returned an unreadable variant response for " + store.domain + ".");
  }
  if (!response.ok) {
    throw new Error("Shopify returned HTTP " + response.status + " while reading variants for " + store.domain + ".");
  }
  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    const messages = payload.errors.map((item) => item.message).filter(Boolean).join("; ");
    throw new Error(
      "Shopify could not read all variants for " + store.domain + ". " +
      (messages || "The API returned a GraphQL error."),
    );
  }
  const connection = payload.data?.node?.variants;
  if (!connection) {
    throw new Error("Shopify returned incomplete variant data for product " + productId + " in " + store.domain + ".");
  }
  return connection;
};

const variantLabel = (variant) => {
  const title = String(variant.title ?? "").trim();
  if (title && title !== "Default Title") return title;
  return (variant.selectedOptions ?? [])
    .filter((option) => option.value && option.value !== "Default Title")
    .map((option) => option.name + ": " + option.value)
    .join(" · ");
};

const mapVariant = (product, variant, store, shop, seller, sellerId, organisation, syncedAt) => {
  const price = toCents(variant.price);
  const stock = Number(variant.inventoryQuantity);
  if (
    !variant.availableForSale ||
    variant.inventoryItem?.tracked !== true ||
    !Number.isInteger(stock) ||
    stock < 1 ||
    price === null ||
    !variant.id
  ) {
    return null;
  }

  const label = variantLabel(variant);
  const title = String(product.title ?? "").trim();
  if (!title) return null;

  const images = [
    safeImageUrl(variant.image?.url),
    safeImageUrl(product.featuredImage?.url),
    ...(product.images?.nodes ?? []).map((image) => safeImageUrl(image.url)),
  ].filter((url, index, values) => url && values.indexOf(url) === index);

  const sourceUrl =
    safeImageUrl(product.onlineStoreUrl) ||
    "https://" + store.domain + "/products/" + encodeURIComponent(product.handle ?? "");

  return {
    title: label ? title + " — " + label : title,
    description: cleanHtml(product.descriptionHtml) || title,
    category: String(product.productType ?? "").trim() || product.tags?.[0] || "Other",
    price_cents: price,
    compare_at_price_cents: toCents(variant.compareAtPrice) ?? 0,
    image_url: images[0] ?? "",
    images,
    seller_id: sellerId,
    seller_name: organisation?.name ?? seller.shop_name,
    organisation_id: organisation?.id ?? "",
    organisation_name: organisation?.name ?? "",
    badge: "",
    rating: 0,
    verification_status: "draft",
    verification_notes: "",
    provenance: "",
    maker_type: organisation ? "organisation" : "self",
    maker_name: String(product.vendor ?? "").trim(),
    maker_compensation_cents: 0,
    is_on_demand: false,
    lead_time_days: 0,
    stock,
    source: "imported",
    source_platform: "shopify",
    source_store_domain: store.domain,
    source_product_id: product.id,
    source_variant_id: variant.id,
    source_variant_label: label,
    source_product_url: sourceUrl,
    source_sku: String(variant.sku ?? ""),
    source_vendor: String(product.vendor ?? ""),
    source_tags: Array.isArray(product.tags) ? product.tags.slice(0, 50) : [],
    source_currency: shop.currencyCode,
    source_last_synced_at: syncedAt,
    test_completed: false,
    legitimacy_confirmed: false,
    test_notes: "",
    verified_at: "",
    verified_by: "",
  };
};

export const getShopifyImportSources = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    requireAdmin(context.user);
    const sources = await Promise.all(
      Object.entries(SHOPIFY_STORES).map(async ([key, store]) => ({
        key,
        label: store.label,
        domain: store.domain,
        configured: Boolean(await getStoreToken(store)),
        secret_name: store.secretName,
      })),
    );
    return { api_version: API_VERSION, sources };
  });

export const importShopifyCatalog = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      source_key: z.enum(["485dd0-2", "nsebj4-cj", "pgynix-jx", "japbstudios"]),
      organisation_id: z.string().max(128).optional(),
      after: z.string().max(2000).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    requireAdmin(context.user);

    const store = SHOPIFY_STORES[data.source_key];
    const token = await getStoreToken(store);
    if (!token) {
      throw Object.assign(
        new Error(
          "The Shopify Admin API token is not configured for " + store.domain +
          ". Add the Base44 secret " + store.secretName +
          " with read_products and read_inventory access.",
        ),
        { status: 503 },
      );
    }

    const asUser = context.getBase44();
    const profiles = await asUser.entities.SellerProfile.filter({ created_by_id: context.user.id });
    const seller = profiles[0];
    if (!seller) {
      throw Object.assign(new Error("Create the Digital Pantry seller profile before importing a store catalogue."), {
        status: 400,
      });
    }

    const organisation = await resolveOrganisation(asUser, context.user, data.organisation_id);
    const syncedAt = new Date().toISOString();
    let after = data.after || null;
    let shop = null;
    let productsScanned = 0;
    let skippedOutOfStock = 0;
    let productsWithPaginatedVariants = 0;
    let nextCursor = null;
    const mappedRows = [];

    for (let page = 0; page < MAX_PRODUCT_PAGES; page += 1) {
      const result = await requestShopify(store, token, after);
      shop = shop ?? result.shop;
      if (shop.currencyCode !== "USD") {
        throw Object.assign(
          new Error(
            store.domain + " uses " + shop.currencyCode +
            ". Digital Pantry currently stores prices in USD, so this catalogue was not imported.",
          ),
          { status: 400 },
        );
      }

      const connection = result.products;
      for (const product of connection.nodes ?? []) {
        productsScanned += 1;
        const variants = [...(product.variants?.nodes ?? [])];
        let variantCursor = product.variants?.pageInfo?.endCursor ?? null;
        let hasMoreVariants = Boolean(product.variants?.pageInfo?.hasNextPage);
        if (hasMoreVariants) productsWithPaginatedVariants += 1;

        let variantPage = 0;
        while (hasMoreVariants && variantPage < MAX_VARIANT_PAGES) {
          const connection = await requestShopifyVariants(store, token, product.id, variantCursor);
          variants.push(...(connection.nodes ?? []));
          hasMoreVariants = Boolean(connection.pageInfo?.hasNextPage);
          variantCursor = connection.pageInfo?.endCursor ?? null;
          variantPage += 1;
        }
        if (hasMoreVariants) {
          throw new Error(
            "Shopify returned more variants than the importer can safely page for product " +
            product.id + " in " + store.domain + ". The product was not partially imported.",
          );
        }

        for (const variant of variants) {
          const row = mapVariant(product, variant, store, shop, seller, context.user.id, organisation, syncedAt);
          if (row) mappedRows.push(row);
          else skippedOutOfStock += 1;
        }
      }

      if (!connection.pageInfo?.hasNextPage) {
        nextCursor = null;
        break;
      }
      after = connection.pageInfo.endCursor;
      nextCursor = after;
    }

    const sourceVariantIds = [...new Set(mappedRows.map((row) => row.source_variant_id))];
    const existingRows = sourceVariantIds.length
      ? await asUser.entities.Product.filter(
          {
            source_platform: "shopify",
            source_store_domain: store.domain,
            source_variant_id: { $in: sourceVariantIds },
          },
          "-created_date",
          5000,
          0,
        )
      : [];
    const existingByVariant = new Map();
    for (const item of existingRows) {
      if (!item.source_variant_id) continue;
      const current = existingByVariant.get(item.source_variant_id);
      if (!current || item.seller_id === context.user.id) {
        existingByVariant.set(item.source_variant_id, item);
      }
    }

    const createRows = [];
    let updated = 0;
    let skippedReviewed = 0;
    let skippedOtherSeller = 0;

    for (const row of mappedRows) {
      const existing = existingByVariant.get(row.source_variant_id);
      if (!existing) {
        createRows.push(row);
        continue;
      }
      if (existing.seller_id !== context.user.id) {
        skippedOtherSeller += 1;
        continue;
      }
      if (existing.verification_status === "verified" || existing.verification_status === "pending") {
        skippedReviewed += 1;
        continue;
      }

      const update = { ...row, verification_status: existing.verification_status };
      delete update.seller_id;
      delete update.test_completed;
      delete update.legitimacy_confirmed;
      delete update.test_notes;
      delete update.verified_at;
      delete update.verified_by;
      await asUser.asServiceRole.entities.Product.update(existing.id, update);
      updated += 1;
    }

    let imported = 0;
    for (let start = 0; start < createRows.length; start += 50) {
      const batch = createRows.slice(start, start + 50);
      const created = await asUser.entities.Product.bulkCreate(batch);
      imported += created?.length ?? batch.length;
    }

    return {
      source: store.domain,
      shop_name: shop?.name ?? store.domain,
      currency: shop?.currencyCode ?? "USD",
      products_scanned: productsScanned,
      variants_ready: mappedRows.length,
      imported,
      updated,
      skipped_out_of_stock_or_unavailable: skippedOutOfStock,
      products_with_paginated_variants: productsWithPaginatedVariants,
      skipped_already_verified_or_in_review: skippedReviewed,
      skipped_owned_by_another_seller: skippedOtherSeller,
      next_cursor: nextCursor,
      truncated: Boolean(nextCursor),
      verification: "All imported or refreshed listings remain private drafts or retain their existing rejected status until reviewed.",
    };
  });
