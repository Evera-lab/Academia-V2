// State and functions that are reassigned or used before their module runs.
// Modules read and write them as shared.name so every module sees the latest value.
export const shared = {};
