// External services Digital Pantry is intended to work with.
// This file records the intended roles and the implementation status. It does
// not invent provider credentials, endpoints or an integration contract.

export const EXTERNAL_SERVICES = [
  {
    key: "jamail",
    name: "JaMail",
    role: "Sign-in for individuals and organisation workers, and the record of who is employed by which organisation.",
    requires: [
      "JAMAIL_ISSUER_URL",
      "JAMAIL_CLIENT_ID",
      "JAMAIL_CLIENT_SECRET",
      "JAMAIL_ORGANISATION_SCOPE",
    ],
    endpoints: [
      "Identity and organisation-membership integration is not implemented.",
    ],
    meanwhile:
      "Accounts sign in with Base44 email sign-in. Organisation memberships and revocations are recorded in this app and enforced when a worker lists goods, but JaMail has not confirmed any identity or employment status.",
  },
  {
    key: "butter_bank",
    name: "Butter Bank",
    role: "Verification of a buyer's income so essentials can be priced according to the institution's assessment.",
    requires: ["BUTTER_BANK_API_BASE_URL", "BUTTER_BANK_API_KEY"],
    endpoints: [
      "Income-assessment integration is not implemented.",
    ],
    meanwhile:
      "No assessment can be requested, so no income-adjusted price is calculated. Every basket is priced at the seller's listed price.",
  },
  {
    key: "untersous",
    name: "UnterSous",
    role: "Driver pickup and delivery, including collecting parcels from several sellers before delivering them.",
    requires: [],
    endpoints: [
      "The dispatch workflow and its integration contract have not been implemented or verified.",
    ],
    meanwhile:
      "The pickup console groups parcels by pickup location and records collection and delivery by hand. The app does not currently dispatch a run or assign a driver through UnterSous.",
  },
];

export const serviceByKey = (key) => EXTERNAL_SERVICES.find((service) => service.key === key);
