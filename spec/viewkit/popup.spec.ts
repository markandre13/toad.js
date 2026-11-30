import { OptionModel } from "@toad/appkit/OptionModel"
import { ComboBox } from "@toad/viewkit/ComboBox"
import { Select } from "@toad/viewkit/Select"
import { expect } from "chai"
import { afterEach, describe, it } from "vitest"
import { userEvent } from "vitest/browser"

const list = ["Alpha", "Bravo", "Charly"]

function popupOf(view: HTMLElement): Element | null {
    return view.shadowRoot!.querySelector(".tx-popover")
}

function pointerDown(element: Element) {
    element.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true, cancelable: true }))
}

describe("view", function () {
    afterEach(() => {
        document.body.replaceChildren()
    })

    describe("ComboBox popup", function () {
        function setup() {
            const combo = new ComboBox({ model: new OptionModel("Bravo", list) })
            document.body.replaceChildren(combo)
            const input = combo.shadowRoot!.querySelector("input")!
            return { combo, input }
        }

        it("the popup closes when the browser loses the focus", function () {
            const { combo, input } = setup()
            input.focus()
            input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, composed: true }))
            expect(popupOf(combo)).to.not.equal(null)
            window.dispatchEvent(new Event("blur"))
            expect(popupOf(combo)).to.equal(null)
        })

        it("the popup closes on a pointer down outside of the component", function () {
            const { combo, input } = setup()
            input.focus()
            input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, composed: true }))
            expect(popupOf(combo)).to.not.equal(null)
            pointerDown(document.body)
            expect(popupOf(combo)).to.equal(null)
        })

        it("a pointer down inside the component keeps the popup open", function () {
            const { combo, input } = setup()
            input.focus()
            input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, composed: true }))
            pointerDown(input)
            expect(popupOf(combo)).to.not.equal(null)
        })
    })

    describe("Select popup", function () {
        function setup() {
            const select = new Select({ model: new OptionModel("Bravo", list) })
            document.body.replaceChildren(select)
            return select
        }

        it("the popup closes when the browser loses the focus", async function () {
            const select = setup()
            await userEvent.click(select.displayElement)
            expect(popupOf(select)).to.not.equal(null)
            window.dispatchEvent(new Event("blur"))
            expect(popupOf(select)).to.equal(null)
        })

        it("the popup closes on a pointer down outside of the component", async function () {
            const select = setup()
            await userEvent.click(select.displayElement)
            expect(popupOf(select)).to.not.equal(null)
            pointerDown(document.body)
            expect(popupOf(select)).to.equal(null)
        })
    })
})
