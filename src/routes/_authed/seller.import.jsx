import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { PlugZap } from "lucide-react";
import { importProducts } from "@/lib/server-fns";
import { getShopifyImportSources, importShopifyCatalog } from "@/lib/shopify-import-fns";
import { useAuth } from "@/lib/AuthContext";
import { getMyMemberships } from "@/lib/organisation-fns";
import { CATEGORIES, MAKER_TYPES } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authed/seller/import")({
  head: () => ({ meta: [{ title: "Import listings — Sweet Shop" }] }),
  component: ImportPage,
});

const HEADER = "title,price,category,description,provenance,stock,maker_type,organisation_id,maker_name,maker_compensation,is_on_demand,lead_time_days,image_url,source_platform,source_store_domain,source_product_id,source_variant_id,source_variant_label,source_product_url,source_sku,source_vendor,source_tags,source_currency";

function normalizeHeader(value) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function inferSourceDomain(value) {
  try {
    return new URL(value).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

function inferSourcePlatform(value) {
  const host = inferSourceDomain(value);
  if (!host) return "";
  if (host.endsWith(".myshopify.com") || host === "shopify.com" || host.endsWith(".shopify.com")) return "shopify";
  if (host === "etsy.com" || host.endsWith(".etsy.com")) return "etsy";
  if (host === "depop.com" || host.endsWith(".depop.com")) return "depop";
  if (host === "vinted.com" || host.endsWith(".vinted.com")) return "vinted";
  if (host === "patreon.com" || host.endsWith(".patreon.com")) return "patreon";
  if (host === "acggoods.com" || host.endsWith(".acggoods.com")) return "acg_goods";
  return "other";
}

function parseCsvRecords(text) {
  const records = [];
  let record = [];
  let value = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '"' && quoted && text[index + 1] === '"') {
      value += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      record.push(value.trim());
      value = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      record.push(value.trim());
      value = "";
      if (record.some((field) => field.length > 0)) records.push(record);
      record = [];
    } else {
      value += char;
    }
  }

  if (quoted) throw new Error("The CSV contains an unmatched quotation mark.");
  if (value.length > 0 || record.length > 0) {
    record.push(value.trim());
    if (record.some((field) => field.length > 0)) records.push(record);
  }
  return records;
}

function parseCsv(text) {
  const records = parseCsvRecords(text);
  if (records.length === 0) return [];

  const firstHeaders = records[0].map(normalizeHeader);
  const hasHeader =
    firstHeaders.some((header) => ["title", "name", "productname", "producttitle", "listingtitle"].includes(header)) &&
    firstHeaders.some((header) => ["price", "pricecents", "variantprice", "regularprice", "listingprice", "productprice"].includes(header));
  const headers = hasHeader
    ? records.shift().map(normalizeHeader)
    : HEADER.split(",").map(normalizeHeader);

  return records.map((row) => {
    const column = (...aliases) => {
      const index = headers.findIndex((header) => aliases.includes(header));
      return index < 0 ? "" : String(row[index] ?? "").trim();
    };
    const priceCentsRaw = column("pricecents");
    const priceRaw = column("price", "variantprice", "regularprice", "listingprice", "unitprice", "productprice");
    const compareCentsRaw = column("compareatpricecents");
    const compareRaw = column("compareatprice", "variantcompareatprice");
    const stockRaw = column("stock", "quantity", "inventory", "inventoryquantity", "variantinventoryqty", "variantinventoryquantity", "productstock");
    const onDemandRaw = column("isondemand", "ondemand", "madetoorder").toLowerCase();
    const is_on_demand = onDemandRaw === ""
      ? false
      : ["true", "1", "yes", "y"].includes(onDemandRaw)
        ? true
        : ["false", "0", "no", "n"].includes(onDemandRaw)
          ? false
          : undefined;
    const compensationCentsRaw = column("makercompensationcents");
    const compensationRaw = column("makercompensation", "compensationrate", "makercompensationrate");

    return {
      title: column("title", "name", "productname", "producttitle", "listingtitle"),
      price_cents: priceCentsRaw !== ""
        ? Number(priceCentsRaw)
        : priceRaw === "" ? Number.NaN : Math.round(Number(priceRaw) * 100),
      compare_at_price_cents: compareCentsRaw !== ""
        ? Number(compareCentsRaw)
        : compareRaw === "" ? undefined : Math.round(Number(compareRaw) * 100),
      category: column("category", "producttype", "productcategory", "type"),
      description: column("description", "bodyhtml", "body", "productdescription"),
      provenance: column("provenance", "materials", "productmaterials", "madefrom"),
      stock: stockRaw === "" ? (is_on_demand === true ? 0 : Number.NaN) : Number(stockRaw),
      maker_type: column("makertype", "madeby") || "self",
      organisation_id: column("organisationid", "orgid") || undefined,
      maker_name: column("makername", "vendor", "seller", "shopname") || undefined,
      maker_compensation_cents: compensationCentsRaw !== ""
        ? Number(compensationCentsRaw)
        : compensationRaw === "" ? undefined : Math.round(Number(compensationRaw) * 100),
      is_on_demand,
      lead_time_days: column("leadtimedays", "leadtime", "processingdays") === ""
        ? undefined
        : Number(column("leadtimedays", "leadtime", "processingdays")),
      image_url: column("imageurl", "imagesrc", "image", "image1", "photo", "primaryimage", "productimageurl") || undefined,
      source_platform: column("sourceplatform", "platform", "marketplace").toLowerCase() || inferSourcePlatform(column("sourceproducturl", "producturl", "listingurl", "url", "permalink", "link")) || undefined,
      source_store_domain: column("sourcestoredomain", "storedomain") || inferSourceDomain(column("sourceproducturl", "producturl", "listingurl", "url", "permalink", "link")) || undefined,
      source_product_id: column("sourceproductid", "externalproductid", "listingid", "externalid") || undefined,
      source_variant_id: column("sourcevariantid", "externalvariantid", "variantid") || undefined,
      source_variant_label: column("sourcevariantlabel", "varianttitle", "variant") || undefined,
      source_product_url: column("sourceproducturl", "producturl", "listingurl", "url", "permalink", "link") || undefined,
      source_sku: column("sourcesku", "sku", "variantsku") || undefined,
      source_vendor: column("sourcevendor", "vendor", "brand") || undefined,
      source_tags: column("sourcetags", "tags", "producttags").split(/[;,|]/).map((tag) => tag.trim()).filter(Boolean).slice(0, 50),
      source_currency: column("sourcecurrency", "currency").toUpperCase() || undefined,
    };
  });
}

function rowErrors(row, defaultOrganisationId = "") {
  const errors = [];
  const validMaker = Object.prototype.hasOwnProperty.call(MAKER_TYPES, row.maker_type);
  const validOnDemand = typeof row.is_on_demand === "boolean";
  const validStock = row.is_on_demand
    ? row.stock === 0 && Number.isInteger(row.lead_time_days) && row.lead_time_days >= 1
    : Number.isInteger(row.stock) && row.stock >= 1;
  const validLeadTime = row.lead_time_days === undefined ||
    (Number.isInteger(row.lead_time_days) && row.lead_time_days >= 1);
  const validCompareAtPrice = row.compare_at_price_cents === undefined ||
    (Number.isInteger(row.compare_at_price_cents) && row.compare_at_price_cents >= 0);
  const validCompensationValue = row.maker_compensation_cents === undefined ||
    (Number.isInteger(row.maker_compensation_cents) && row.maker_compensation_cents >= 0);
  const validCompensation = validCompensationValue && (row.maker_type !== "incarcerated_artisan" ||
    (Number.isInteger(row.maker_compensation_cents) && row.maker_compensation_cents > 0));

  const validSourcePlatform = !row.source_platform ||
    ["shopify", "etsy", "depop", "vinted", "patreon", "acg_goods", "other"].includes(row.source_platform);
  if (!validSourcePlatform) errors.push("source platform");
  if (row.source_currency && row.source_currency !== "USD") errors.push("source currency must be USD");
  if (row.source_product_url) {
    try {
      if (new URL(row.source_product_url).protocol !== "https:") errors.push("source product URL must use HTTPS");
    } catch {
      errors.push("source product URL");
    }
  }
  if (!row.title.trim()) errors.push("title");
  if (!Number.isInteger(row.price_cents) || row.price_cents < 0) errors.push("price");
  if (!row.category.trim()) errors.push("category");
  if (!row.description.trim()) errors.push("description");
  if (!validMaker) errors.push("maker type");
  if (row.maker_type === "organisation" && !row.organisation_id && !defaultOrganisationId) errors.push("organisation ID");
  if (!validOnDemand) errors.push("made-to-order flag");
  if (!validStock) errors.push("stock or made-to-order lead time");
  if (!validLeadTime) errors.push("lead time");
  if (!validCompareAtPrice) errors.push("compare-at price");
  if (!validCompensation) errors.push("maker compensation");
  return errors;
}

function isValidRow(row, defaultOrganisationId = "") {
  return rowErrors(row, defaultOrganisationId).length === 0;
}

function ImportPage() {
  const run = useServerFn(importProducts);
  const loadMemberships = useServerFn(getMyMemberships);
  const loadShopifySources = useServerFn(getShopifyImportSources);
  const importShopify = useServerFn(importShopifyCatalog);
  const { user } = useAuth();
  const [shopifySources, setShopifySources] = useState([]);
  const [shopifySourceKey, setShopifySourceKey] = useState("");
  const [shopifyAfter, setShopifyAfter] = useState("");
  const [shopifyBusy, setShopifyBusy] = useState(false);
  const [shopifyResult, setShopifyResult] = useState(null);
  const [shopifyMessage, setShopifyMessage] = useState("");
  const [shopifyError, setShopifyError] = useState("");
  const selectedShopifySource = shopifySources.find((source) => source.key === shopifySourceKey);
  const [memberships, setMemberships] = useState([]);
  const [organisationId, setOrganisationId] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    loadMemberships()
      .then((result) => {
        if (active) setMemberships(result.memberships ?? []);
      })
      .catch(() => {
        if (active) setMemberships([]);
      });
    return () => {
      active = false;
    };
  }, [loadMemberships]);

  useEffect(() => {
    if (user?.role !== "admin") return undefined;
    let active = true;
    loadShopifySources()
      .then((result) => {
        if (!active) return;
        const sources = result.sources ?? [];
        setShopifySources(sources);
        setShopifySourceKey((current) => current || sources[0]?.key || "");
      })
      .catch((err) => {
        if (active) setShopifyError(err?.message || "Shopify source status could not be loaded.");
      });
    return () => {
      active = false;
    };
  }, [loadShopifySources, user?.role]);

  const submitShopifyImport = async () => {
    setShopifyBusy(true);
    setShopifyError("");
    setShopifyMessage("");
    try {
      const result = await importShopify({
        data: {
          source_key: shopifySourceKey,
          organisation_id: organisationId || undefined,
          after: shopifyAfter || undefined,
        },
      });
      setShopifyResult(result);
      setShopifyAfter(result.next_cursor || "");
      setShopifyMessage(
        result.imported + " new listings imported; " + result.updated +
        " existing drafts refreshed. All new listings remain private pending verification.",
      );
    } catch (err) {
      setShopifyError(err?.message || "The Shopify catalogue import failed.");
    } finally {
      setShopifyBusy(false);
    }
  };

  const parsed = (() => {
    try {
      return { rows: parseCsv(text), error: "" };
    } catch (err) {
      return { rows: [], error: err?.message || "The CSV could not be parsed." };
    }
  })();
  const rows = parsed.rows;
  const invalidRows = rows.filter((row) => !isValidRow(row, organisationId));
  const validRows = rows.filter((row) => isValidRow(row, organisationId));

  const loadFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    setMessage("");
    if (file.size > 5 * 1024 * 1024) {
      setError("CSV files must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    try {
      setText(await file.text());
    } catch {
      setError("The selected CSV file could not be read.");
    }
  };

  const submit = async () => {
    setBusy(true);
    setError("");
    setMessage("");
    let imported = 0;
    let updated = 0;
    let skipped = 0;
    try {
      for (let start = 0; start < validRows.length; start += 50) {
        const result = await run({
          data: {
            rows: validRows.slice(start, start + 50).map((row) => ({
              ...row,
              organisation_id: row.organisation_id || organisationId || undefined,
            })),
          },
        });
        imported += result.imported ?? 0;
        updated += result.updated ?? 0;
        skipped += result.skipped ?? 0;
      }
      setMessage(`${imported} new listings imported, ${updated} existing drafts refreshed and ${skipped} reviewed or other-seller listings left unchanged. New listings remain private until verification.`);
      setText("");
    } catch (err) {
      const detail = err?.message || "The import failed. Check the rows and try again.";
      setError(
        imported > 0
          ? `${imported} listings were imported as private drafts before the import stopped. Remove those rows from the CSV before retrying. ${detail}`
          : detail,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <Link to="/seller" className="text-xs font-medium text-primary/80 hover:text-primary">
        ← Seller dashboard
      </Link>
      {user?.role === "admin" && (
        <Link to="/seller/shopify" className="ml-4 text-xs font-medium text-primary/80 hover:text-primary">
          Shopify destination sync →
        </Link>
      )}
      <h1 className="mt-4 text-3xl">Import listings</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Import product rows from a CSV export. Common Shopify, Etsy, Wix and Squarespace product headers are recognised alongside the normalized template below. Imported listings remain private drafts and go through the same testing and legitimacy review as other listings.
      </p>

      <div className="mt-8 rounded-2xl border border-dashed border-primary/30 bg-white/60 p-5">
        <p className="flex items-center gap-2 text-sm font-medium">
          <PlugZap className="h-4 w-4 text-primary/70" /> Store catalogue imports
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Direct Shopify catalogue import is available for configured Shopify sources when the corresponding Admin API token is configured. Other marketplaces are not connected directly; import only seller-authorised product CSVs where the source service provides them. ACGGoods is not scraped.
        </p>
      </div>
      {user?.role === "admin" && (
        <section className="sweet-card mt-6 p-6">
          <h2 className="font-heading text-xl">Import from Shopify</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Import active products from the selected Shopify source. Each available variant becomes its own Digital Pantry draft listing so its price and tracked stock remain distinct. The import does not change the source store or publish listings here.
          </p>
          {memberships.length > 0 && (
            <div className="mt-5">
              <label htmlFor="shopify-organisation" className="block text-sm font-medium">List on behalf of</label>
              <select
                id="shopify-organisation"
                value={organisationId}
                onChange={(event) => setOrganisationId(event.target.value)}
                className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Your own shop</option>
                {memberships.map((membership) => (
                  <option key={membership.id} value={membership.organisation_id} disabled={!membership.can_list}>
                    {membership.organisation_name}{membership.can_list ? "" : " — pending verification"}
                  </option>
                ))}
              </select>
            </div>
          )}
          <label htmlFor="shopify-source" className="mt-5 block text-sm font-medium">Source store</label>
          <select
            id="shopify-source"
            value={shopifySourceKey}
            onChange={(event) => {
              setShopifySourceKey(event.target.value);
              setShopifyAfter("");
              setShopifyResult(null);
              setShopifyMessage("");
              setShopifyError("");
            }}
            className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            {shopifySources.map((source) => (
              <option key={source.key} value={source.key}>{source.label}</option>
            ))}
          </select>
          {selectedShopifySource ? (
            <p className="mt-2 text-xs text-muted-foreground">
              {selectedShopifySource.configured
                ? "Admin API token configured."
                : "Missing Base44 secret: " + selectedShopifySource.secret_name + ". Required scopes: read_products and read_inventory."}
            </p>
          ) : (
            <p className="mt-2 text-xs text-muted-foreground">Loading configured Shopify stores…</p>
          )}
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Only USD products with available variants and positive tracked inventory are imported. Additional variants are retrieved through Shopify's variant pagination rather than deferring products with more than 20 variants. Re-imports refresh this seller's drafts or rejected listings; verified listings and listings in review are left unchanged. Every new listing remains private pending product verification.
          </p>
          <Button
            onClick={submitShopifyImport}
            disabled={shopifyBusy || !selectedShopifySource?.configured || !shopifySourceKey}
            className="mt-5 rounded-full"
          >
            {shopifyBusy ? "Importing…" : shopifyAfter ? "Import next batch" : "Import products"}
          </Button>
          {shopifyMessage && <p className="mt-4 rounded-xl bg-secondary/70 p-3 text-sm">{shopifyMessage}</p>}
          {shopifyError && <p className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{shopifyError}</p>}
          {shopifyResult && (
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {shopifyResult.products_scanned} source products scanned; {shopifyResult.variants_ready} available variants found; {shopifyResult.imported} new listings created; {shopifyResult.updated} drafts refreshed; {shopifyResult.skipped_out_of_stock_or_unavailable} unavailable or untracked variants skipped; {shopifyResult.products_with_paginated_variants} products required additional variant pages; {shopifyResult.skipped_already_verified_or_in_review + shopifyResult.skipped_owned_by_another_seller} existing listings left unchanged.
            </p>
          )}
        </section>
      )}

      <div className="sweet-card mt-6 p-6">
        {memberships.length > 0 && (
          <div className="mb-5">
            <label htmlFor="import-organisation" className="text-sm font-medium">
              Import listings on behalf of
            </label>
            <select
              id="import-organisation"
              value={organisationId}
              onChange={(event) => setOrganisationId(event.target.value)}
              className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">Your own shop</option>
              {memberships.map((membership) => (
                <option key={membership.id} value={membership.organisation_id} disabled={!membership.can_list}>
                  {membership.organisation_name}{membership.can_list ? "" : " — pending verification"}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-muted-foreground">
              The selected organisation is the default for rows without an organisation_id column. A row-level organisation_id takes precedence; every organisation must be active and the importing account must hold an active membership.
            </p>
          </div>
        )}
        <label htmlFor="csv" className="text-sm font-medium">
          CSV columns
        </label>
        <p className="mt-1 text-xs text-muted-foreground">
          {HEADER}
        </p>
        <div className="mt-3">
          <label htmlFor="csv-file" className="text-sm font-medium">Choose a CSV export</label>
          <input
            id="csv-file"
            type="file"
            accept=".csv,text/csv"
            onChange={loadFile}
            className="mt-2 block w-full text-xs file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-primary-foreground"
          />
        </div>
        <Textarea
          id="csv"
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={9}
          placeholder={HEADER}
          className="mt-2 font-mono text-xs"
        />
        <div className="mt-3 space-y-1 text-xs text-muted-foreground">
          <p>Any category name is accepted. Suggested categories: {CATEGORIES.map((item) => item.value).join(", ")}.</p>
          <p>Maker types: {Object.keys(MAKER_TYPES).join(", ")}.</p>
          <p>Use true or false for is_on_demand. Made-to-order rows require stock 0 and a lead time; stocked rows require stock of at least 1.</p>
          <p>Description is required. Provenance details are optional. Incarcerated-artisan rows require a positive compensation rate per item. image_url is optional.</p>
          <p>Quote fields containing commas or line breaks. Common export headers are mapped automatically; provenance/materials, category, price and stock or made-to-order details must still be present. Rows are processed in batches of 50; there is no app-imposed total listing limit.</p>
        </div>

        {parsed.error && <p className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{parsed.error}</p>}

        {rows.length > 0 && (
          <div className="mt-4 rounded-xl bg-muted/60 p-4 text-xs">
            <p className="font-semibold">{validRows.length} valid rows · {invalidRows.length} invalid rows</p>
            <ul className="mt-2 space-y-1 text-muted-foreground">
              {rows.slice(0, 5).map((row, index) => (
                <li key={index} className={isValidRow(row, organisationId) ? "" : "text-destructive"}>
                  {row.title || `Row ${index + 1}`} · {Number.isFinite(row.price_cents) ? (row.price_cents / 100).toFixed(2) : "invalid price"} · {row.category || "no category"}
                  {!isValidRow(row, organisationId) ? ` · missing/invalid: ${rowErrors(row, organisationId).join(", ")}` : ""}
                </li>
              ))}
              {rows.length > 5 && <li>and {rows.length - 5} more…</li>}
            </ul>
          </div>
        )}

        {message && <p className="mt-4 rounded-xl bg-secondary/70 p-3 text-sm">{message}</p>}
        {error && <p className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}

        <Button
          onClick={submit}
          className="mt-5 rounded-full"
          disabled={busy || validRows.length === 0 || invalidRows.length > 0}
        >
          {busy ? "Importing…" : `Import ${validRows.length || ""} listings`}
        </Button>
      </div>
    </div>
  );
}
