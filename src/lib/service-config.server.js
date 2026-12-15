// No provider configuration is declared until each service's actual connection
// requirements and integration contract have been confirmed and implemented.
export function serviceConfigStatus() {
  return {
    jamail: { configured: false, missing: [] },
    butter_bank: { configured: false, missing: [] },
  };
}
