import { expect } from "chai"
import { TextModel } from "@toad/appkit/TextModel"
import { closeModalDialog, openModalDialog } from "@toad/viewkit/dialog"
import { describe, it } from "vitest"

describe("modal dialog", function () {
    it("shows the content in an open dialog", function () {
        openModalDialog(() => (<span id="dialog-content" />) as Element)
        const dialog = document.body.lastElementChild as HTMLDialogElement
        expect(dialog.open).to.equal(true)
        expect(dialog.querySelector("#dialog-content")).to.not.equal(null)
        closeModalDialog()
    })
    it("closes the dialog and removes it from the document", async function () {
        openModalDialog(() => (<span />) as Element)
        const dialog = document.body.lastElementChild as HTMLDialogElement
        const closed = new Promise((resolve) => dialog.addEventListener("close", resolve, { once: true }))
        closeModalDialog()
        expect(dialog.open).to.equal(false)
        await closed
        expect(dialog.isConnected).to.equal(false)
    })
    it("closeModalDialog() without an open dialog does nothing", function () {
        expect(() => closeModalDialog()).not.to.throw()
    })
    it("disposes the effects of its content when it is closed", function () {
        const text = new TextModel("a")
        openModalDialog(() => (<span title={() => text.value} />) as Element)
        expect(text.signal.count).to.equal(1)

        closeModalDialog()
        expect(text.signal.count).to.equal(0)
    })
})
