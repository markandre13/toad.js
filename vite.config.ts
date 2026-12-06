//
// npm packages should contain *.js files
// 

import { defineConfig } from 'vitest/config'
import { playwright } from '@vitest/browser-playwright'
import { globSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import dts from 'unplugin-dts/vite'

const allSourceFiles = globSync(["src/**/*.{ts,tsx}"])
const allSourceFilesAsObject = Object.fromEntries(allSourceFiles.map((filename) => {
    // src/viewkit/TextField.ts -> viewkit/TextField
    const shortPath = filename.slice(4, filename.length - path.extname(filename).length)
    // src/viewkit/TextField.ts -> $(pwd)/src/viewkit/TextField.ts
    const absolutePath = fileURLToPath(new URL(filename, import.meta.url))
    return [shortPath, absolutePath]
}))

export default defineConfig({
    plugins: [
        // dts: a plugin to create *.d.ts files
        dts({
            include: allSourceFiles,
            outDirs: ["dist"],
            entryRoot: "src",
            insertTypesEntry: false,
            tsconfigPath: "tsconfig.json",
            pathsToAliases: false,
            aliases: {
                "@toad": path.resolve("dist")
            },
            compilerOptions: {
                rootDir: path.resolve("src")
            }
        })
    ],
    resolve: {
        alias: {
            "@toad": "/src",
            "src": "/src",
            "spec": "/spec",
        },
    },
    define: {
        "import.meta.env.STRYKER_ACTIVE_MUTANT": JSON.stringify(process.env.__STRYKER_ACTIVE_MUTANT__ ?? ""),
    },
    server: { port: 3000 },
    optimizeDeps: {
        include: ["expect-type"],
        noDiscovery: true
    },
    build: {
        target: 'esnext',
        sourcemap: true,
        lib: {
            formats: ['es'],
            entry: allSourceFiles
        },
        rolldownOptions: {
            external: /^(?!@toad\/)(@?[a-z])/,
            input: allSourceFilesAsObject,
            output: {
                minify: true,
                exports: "auto",
                generatedCode: {
                    preset: 'es5',
                    symbols: false
                },
            }
        },
    },
    test: {
        include: ["spec/**/*.spec.{ts,tsx}"],
        setupFiles: ["spec/stryker.setup.ts"],
        browser: {
            provider: playwright(),
            enabled: true,
            instances: [
                { browser: 'chromium', headless: true },
            ],
        },
        reporters: [
            ['tree', { summary: false }]
        ]
    },
})