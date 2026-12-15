import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

export const getIntegrationStatus = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user.role !== "admin") {
      throw Object.assign(new Error("Administrator access is required."), { status: 403 });
    }
    const { serviceConfigStatus } = await import("@/lib/service-config.server");
    return { statuses: serviceConfigStatus() };
  });

// The selected stops are validated, but this function does not dispatch them.
// No UnterSous API contract has been supplied or verified in this repository.
export const requestUnterSousPickupRun = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      stops: z
        .array(
          z.object({
            pickup_location_key: z.string().min(1).max(400),
            parcel_count: z.number().int().min(1).max(200),
          }),
        )
        .min(1)
        .max(20),
    }),
  )
  .handler(async ({ context }) => {
    if (context.user.role !== "admin" && context.user.role !== "driver") {
      throw Object.assign(new Error("Driver access is required."), { status: 403 });
    }
    throw Object.assign(
      new Error(
        "UnterSous dispatch is not implemented. No pickup run was sent and no driver was assigned.",
      ),
      { status: 503 },
    );
  });
