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
            expect(wrangler.asDisplayString("cmd+q")).to.equal("Ctrl+Q")
        })
        it("matches the code and the modifiers of a keyboard event on a mac", () => {
            const wrangler = new ShortCutWrangler(true)
            expect(wrangler.matches("cmd+z", new KeyboardEvent("keydown", { code: "KeyZ", metaKey: true }))).to.equal(true)
            expect(wrangler.matches("cmd+z", new KeyboardEvent("keydown", { code: "KeyZ", ctrlKey: true }))).to.equal(false)
            expect(wrangler.matches("cmd+z", new KeyboardEvent("keydown", { code: "KeyZ", metaKey: true, shiftKey: true }))).to.equal(false)
            expect(wrangler.matches("cmd+1", new KeyboardEvent("keydown", { code: "Digit1", metaKey: true }))).to.equal(true)
        })
        it("matches cmd with the ctrl key on pc", () => {
            const wrangler = new ShortCutWrangler(false)
            expect(wrangler.matches("cmd+z", new KeyboardEvent("keydown", { code: "KeyZ", ctrlKey: true }))).to.equal(true)
            expect(wrangler.matches("cmd+z", new KeyboardEvent("keydown", { code: "KeyZ", metaKey: true }))).to.equal(false)
        })
        it("matches 'shift+++cmd'", () => {
            const wrangler = new ShortCutWrangler(true)
            expect(wrangler.matches("cmd+++shift", new KeyboardEvent("keydown", { code: "NumpadAdd", metaKey: true, shiftKey: true }))).to.equal(true)
            expect(wrangler.matches("cmd++", new KeyboardEvent("keydown", { code: "NumpadAdd", metaKey: true }))).to.equal(true)

            expect(wrangler.asDisplayString("cmd++")).to.equal("⌘+")
        })
    })
})
