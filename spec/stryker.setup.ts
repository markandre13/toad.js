/// <reference types="vite/client" />
// Stryker's instrumentation reads the active mutant from process.env, which
// does not exist in the browser. vite.config.ts provides it as
// import.meta.env.STRYKER_ACTIVE_MUTANT when running under Stryker.
const activeMutant = import.meta.env.STRYKER_ACTIVE_MUTANT
if (activeMutant) {
    const g = globalThis as any
    g.__stryker__ = { ...(g.__stryker__ ?? {}), activeMutant }
}
