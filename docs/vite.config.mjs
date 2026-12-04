//
// bundle the docs/ served by `npm start` (docs/index.dev.html) into a static site
// used scripts/publish-docs.sh
//

import { defineConfig } from 'vite'
import { fileURLToPath } from 'url'

const root = fileURLToPath(new URL('..', import.meta.url))

export default defineConfig({
    root: fileURLToPath(new URL('.', import.meta.url)),
    base: './',
    publicDir: false,
    resolve: {
        alias: {
            "@toad": `${root}src`,
            "src": `${root}src`,
        },
    },
    build: {
        outDir: fileURLToPath(new URL('../dist/docs-site', import.meta.url)),
        emptyOutDir: true,
        rollupOptions: {
            input: fileURLToPath(new URL('./index.dev.html', import.meta.url)),
            output: {
                manualChunks(id) {
                    // the tab pages (docs/NN_*) stay separate, everything else goes into one chunk
                    if (/\/docs\/\d\d_[^/]+\//.test(id)) {
                        return undefined
                    }
                    return "main"
                },
            },
        },
    },
})
