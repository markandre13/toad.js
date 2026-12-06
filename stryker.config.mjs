/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
export default {
    testRunner: "command",
    commandRunner: {
        command: "npx vitest --run spec/reactive spec/viewkit/dialog.spec.tsx spec/viewkit/If.spec.tsx spec/viewkit/upgrade.spec.tsx",
    },
    mutate: [
        "src/reactive/Computed.ts",
        "src/reactive/Signal.ts",
        "src/viewkit/dialog.ts",
    ],
    coverageAnalysis: "off",
    reporters: ["clear-text", "progress"],
    concurrency: 2,
    timeoutMS: 60000,
}
