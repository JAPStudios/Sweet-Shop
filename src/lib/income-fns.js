import { createServerFn } from "@tanstack/react-start";
import { requireUser } from "@/lib/auth-middleware";

// Income-adjusted essentials depend on a Butter Bank assessment. Until that
// connection exists there is no assessment, so every basket is priced at the
// seller's listed price — the app never invents a band, threshold or discount.
export const getIncomeAccess = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const rows = await context.getBase44().entities.IncomeAssessment.filter(
      { created_by_id: context.user.id },
      "-created_date",
      10,
    );
    return {
      connected: false,
      verified: rows.find((row) => row.status === "verified") ?? null,
      latest: rows[0] ?? null,
    };
  });

export const requestIncomeAssessment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async () => {
    throw Object.assign(
      new Error(
        "The Butter Bank income-assessment and price-adjustment connection is not implemented. No assessment was created and no price adjustment was applied.",
      ),
      { status: 503 },
    );
  });