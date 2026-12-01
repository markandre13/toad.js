import { ShortCutWrangler } from "@toad/util/shortcut"
import { describe, expect, it } from "vitest"

describe("view", function () {
    describe("ShortCutWrangler", function () {
        it("asDisplayString uses mac symbols on a mac", () => {
            const wrangler = new ShortCutWrangler(true)
            expect(wrangler.asDisplayString("ctrl+shift+a")).to.equal("⌃⇧A")
        })
        it("asDisplayString uses pc symbols elsewhere", () => {
            const wrangler = new ShortCutWrangler(false)
            expect(wrangler.asDisplayString("ctrl+shift+a")).to.equal("Ctrl+⇧+A")
        })
    })
})
