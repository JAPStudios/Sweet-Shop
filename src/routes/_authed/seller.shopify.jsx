import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/lib/AuthContext";
import {
  getShopifyDestinationStatus,
  pushVerifiedProductsToShopify,
} from "@/lib/shopify-import-fns";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/seller/shopify")({
  head: () => ({ meta: [{ title: "Shopify destination sync — Sweet Shop" }] }),
  component: ShopifyDestinationPage,
});

function ShopifyDestinationPage() {
  const { user } = useAuth();
  const loadStatus = useServerFn(getShopifyDestinationStatus);
  const pushProducts = useServerFn(pushVerifiedProductsToShopify);
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (user?.role !== "admin") return undefined;
    let active = true;
    loadStatus()
      .then((value) => {
        if (active) setStatus(value);
      })
      .catch((err) => {
        if (active) setError(err?.message || "Destination status could not be loaded.");
      });
    return () => {
      active = false;
    };
  }, [loadStatus, user?.role]);

  const submit = async () => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const value = await pushProducts({ data: { offset, limit: 10 } });
      setResult(value);
      setOffset(value.next_offset ?? 0);
      setMessage(
        value.synced + " verified listings synchronised; " +
        value.skipped + " skipped; " + value.failed + " failed.",
      );
    } catch (err) {
      setError(err?.message || "Shopify destination synchronisation failed.");
    } finally {
      setBusy(false);
    }
  };

  if (user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-3xl px-5 py-12">
        <h1 className="text-2xl">Shopify destination sync</h1>
        <p className="mt-3 text-sm text-muted-foreground">Administrator access is required.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <Link to="/seller/import" className="text-xs font-medium text-primary/80 hover:text-primary">
        ← Import listings
      </Link>
      <h1 className="mt-4 text-3xl">Shopify destination sync</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Synchronise verified, in-stock Digital Pantry listings to japbstudios.myshopify.com.
        This is an outbound operation; the destination is never treated as an import source.
      </p>

      <section className="sweet-card mt-7 p-6">
        <h2 className="font-heading text-xl">Destination store</h2>
        <p className="mt-2 text-sm">japbstudios.myshopify.com</p>
        {status ? (
          <div className="mt-3 space-y-2 text-xs text-muted-foreground">
            <p>{status.configured ? "Destination token configured." : "Destination token is not configured."}</p>
            {status.shop_name && <p>Connected store: {status.shop_name} · {status.currency}</p>}
            {status.locations?.map((location) => (
              <p key={location.id}>Inventory location: {location.name}</p>
            ))}
            {!status.configured && (
              <p>Required Base44 secret: {status.secret_name}. Required Admin API scopes: {status.required_scopes.join(", ")}.</p>
            )}
            {status.configured && !status.ready && (
              <p>The destination must use USD and have at least one active inventory location.</p>
            )}
          </div>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground">Checking destination connection…</p>
        )}
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          Only listings already marked verified in Digital Pantry are sent. Each listing is upserted
          using a stable Digital Pantry handle, its current USD price and stock are synchronised,
          and the Shopify product is set active. Listings without valid stock or price are skipped.
        </p>
        <Button
          onClick={submit}
          disabled={busy || !status?.ready}
          className="mt-5 rounded-full"
        >
          {busy ? "Synchronising…" : offset > 0 ? "Synchronise next batch" : "Synchronise verified listings"}
        </Button>
        {message && <p className="mt-4 rounded-xl bg-secondary/70 p-3 text-sm">{message}</p>}
        {error && <p className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
        {result && (
          <div className="mt-4 space-y-2 text-xs">
            <p>{result.processed} listings processed for {result.destination} at {result.location}.</p>
            <ul className="space-y-1 text-muted-foreground">
              {result.results.map((item) => (
                <li key={item.id}>
                  {item.title}: {item.status}{item.reason ? " — " + item.reason : ""}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
