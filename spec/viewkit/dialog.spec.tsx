import { expect } from "chai"
import { TextModel } from "@toad/appkit/TextModel"
import { closeModalDialog, openModalDialog } from "@toad/viewkit/dialog"
import { describe, it } from "vitest"

describe("modal dialog", function () {
    it("disposes the effects of its content when it is closed", function () {
        const text = new TextModel("a")
        openModalDialog(() => (<span title={() => text.value} />) as Element)
        expect(text.signal.count).to.equal(1)

        closeModalDialog()
        expect(text.signal.count).to.equal(0)
    })
})
