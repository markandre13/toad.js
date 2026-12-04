//
// builds the web page served by `npm start` (docs/index.dev.html) into a static site
// see scripts/publish-docs.sh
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
            "spec": `${root}spec`,
        },
    },
    build: {
        outDir: fileURLToPath(new URL('../dist/docs-site', import.meta.url)),
        emptyOutDir: true,
        rollupOptions: {
            input: fileURLToPath(new URL('./index.dev.html', import.meta.url)),
        },
    },
})
