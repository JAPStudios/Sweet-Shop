// External services Digital Pantry is intended to work with.
// This file records the intended roles and the implementation status. It does
// not invent provider credentials, endpoints or an integration contract.

export const EXTERNAL_SERVICES = [
  {
    key: "jamail",
    name: "JaMail",
    role: "JaMail accounts and organisation/employee permissions, including revoking an employee’s access when employment ends.",
    requires: [
      "JAMAIL_ISSUER_URL",
      "JAMAIL_CLIENT_ID",
      "JAMAIL_CLIENT_SECRET",
      "JAMAIL_ORGANISATION_SCOPE",
    ],
    endpoints: [
      "JaMail account sign-in and organisation/employee permission integration are not implemented.",
    ],
    meanwhile:
      "The app currently uses Base44 email sign-in and records organisation memberships locally. It can revoke a recorded membership, but JaMail accounts and JaMail-confirmed employment are not connected.",
  },
  {
    key: "butter_bank",
    name: "Butter Bank",
    role: "Income eligibility recognised by Butter Bank determines the price reductions applied to essentials.",
    requires: ["BUTTER_BANK_API_BASE_URL", "BUTTER_BANK_API_KEY"],
    endpoints: [
      "The income-assessment and price-adjustment connection is not implemented.",
    ],
    meanwhile:
      "No Butter Bank assessment can currently be requested. The seller’s listed price remains unchanged; no income band or discount is invented.",
  },
  {
    key: "untersous",
    name: "UnterSous",
    role: "Drivers use the UnterSous mobile application to collect sellers’ packaged orders and deliver them. A multi-seller order requires collection from each seller; sellers at the same pickup location are grouped for delivery pricing.",
    requires: [],
    endpoints: [
      "The mobile-application handoff and delivery-status connection are not implemented.",
    ],
    meanwhile:
      "The current pickup board can group parcels by pickup location and record collection and delivery manually. It does not open the UnterSous mobile application, dispatch a run or assign a driver.",
  },
];

export const serviceByKey = (key) => EXTERNAL_SERVICES.find((service) => service.key === key);
