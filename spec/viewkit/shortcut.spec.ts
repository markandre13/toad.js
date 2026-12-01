import { ShortCutWrangler } from "@toad/util/shortcut"
import { describe, expect, it } from "vitest"

describe("view", function () {
    const wrangler = new ShortCutWrangler()
    describe("ShortCutWrangler", function () {
        it("asDisplayString", () => {
            expect(wrangler.asDisplayString("ctrl+shift+a")).to.equal("⌃⇧A")
        })
    })
})
