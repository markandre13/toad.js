import { expect } from "chai"
import { txBase, txDark, txStatic } from "@toad/util/loadStyle"
import { OptionModel } from "@toad/appkit/OptionModel"
import { TextOptionModel } from "@toad/appkit/TextOptionModel"
import { ComboBox } from "@toad/viewkit/ComboBox"
import { replaceChildren } from "toad.jsx"
import { beforeEach, describe, it } from "vitest"

const list = ["Alpha", "Bravo", "Charly"]

function setup(model: OptionModel<string> | TextOptionModel) {
    replaceChildren(document.body, <ComboBox model={model as OptionModel<string>} />)
    const combobox = document.body.querySelector("tx-combobox") as ComboBox<string>
    const root = combobox.shadowRoot!
    return {
        input: root.querySelector("input") as HTMLInputElement,
        popup: () => root.querySelector(".tx-popover") as HTMLElement | null,
        items: () => Array.from(root.querySelectorAll(".tx-popover li")) as HTMLElement[],
        visible: () => Array.from(root.querySelectorAll(".tx-popover li"))
            .filter((li) => (li as HTMLElement).style.display !== "none")
            .map((li) => li.textContent),
        caret: () => root.querySelector(".tx-popover li.tx-caret")?.textContent,
        selected: () => root.querySelector(".tx-popover li.tx-selected")?.textContent,
    }
}

function type(input: HTMLInputElement, text: string) {
    input.value = text
    input.dispatchEvent(new Event("input"))
}

function press(input: HTMLInputElement, key: string) {
    input.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }))
}

describe("ComboBox", function () {
    beforeEach(function () {
        document.body.replaceChildren()
        document.head.replaceChildren(txBase, txStatic, txDark)
    })

    describe("OptionModel (read-only text field)", function () {
        it("the text field is editable", function () {
            const { input } = setup(new OptionModel("Bravo", list))
            expect(input.value).equals("Bravo")
            expect(input.readOnly).to.equal(false)
        })
        it("typing filters the popup and applies only a label of an item", function () {
            const model = new OptionModel("Bravo", list)
            const { input, popup, visible } = setup(model)
            type(input, "Brav")
            expect(popup()).not.to.equal(null)
            expect(visible()).deep.equals(["Bravo"])
            expect(model.value).equals("Bravo")

            type(input, "Charly")
            expect(model.value).equals("Charly")
        })
        it("Enter with text which is not a valid value restores the value's label", function () {
            const model = new OptionModel("Bravo", list)
            const { input, popup } = setup(model)
            type(input, "Forward")
            press(input, "Enter")
            expect(model.value).equals("Bravo")
            expect(input.value).equals("Bravo")
            expect(popup()).to.equal(null)
        })
        it("Escape restores the value's label", function () {
            const model = new OptionModel("Bravo", list)
            const { input } = setup(model)
            type(input, "Brav")
            press(input, "Escape")
            expect(input.value).equals("Bravo")
            expect(model.value).equals("Bravo")
        })
        it("the first ArrowDown opens the popup without changing the value", function () {
            const model = new OptionModel("Bravo", list)
            const { input, popup } = setup(model)
            press(input, "ArrowDown")
            expect(popup()).not.to.equal(null)
            expect(model.value).equals("Bravo")
        })
        it("ArrowDown changes the value right away when delayUpdate is false", function () {
            const model = new OptionModel("Bravo", list)
            const { input } = setup(model)
            press(input, "ArrowDown")
            press(input, "ArrowDown")
            expect(model.value).equals("Charly")
            expect(input.value).equals("Charly")
        })
        it("ArrowUp changes the value right away when delayUpdate is false", function () {
            const model = new OptionModel("Bravo", list)
            const { input } = setup(model)
            press(input, "ArrowUp")
            press(input, "ArrowUp")
            expect(model.value).equals("Alpha")
            expect(input.value).equals("Alpha")
        })
    })

    describe("TextOptionModel with delayUpdate: false", function () {
        it("typing changes the value right away", function () {
            const model = new TextOptionModel("Bravo", list)
            const { input } = setup(model)
            expect(input.readOnly).to.equal(false)
            type(input, "Forward")
            expect(model.value).equals("Forward")
        })
        it("ArrowDown changes the value right away", function () {
            const model = new TextOptionModel("Bravo", list)
            const { input } = setup(model)
            press(input, "ArrowDown")
            press(input, "ArrowDown")
            expect(model.value).equals("Charly")
        })
    })

    describe("TextOptionModel with delayUpdate: true", function () {
        function setupDelayed() {
            const model = new TextOptionModel("Bravo", list, { delayUpdate: true })
            return { model, ...setup(model) }
        }
        it("the initial value is shown and nothing is open", function () {
            const { input, popup } = setupDelayed()
            expect(input.value).equals("Bravo")
            expect(popup()).to.equal(null)
        })
        it("typing opens the popup and shows only the matching items", function () {
            const { model, input, popup, visible, caret } = setupDelayed()
            type(input, "Brav")
            expect(popup()).not.to.equal(null)
            expect(visible()).deep.equals(["Bravo"])
            expect(caret()).to.equal(undefined)
            expect(model.value).equals("Bravo")
        })
        it("typing a text which matches no item does not open the popup", function () {
            const { input, popup } = setupDelayed()
            type(input, "xyz")
            expect(popup()).to.equal(null)
        })
        it("ArrowDown opens the popup with the value as selected and caret", function () {
            const { model, input, popup, selected, caret, visible } = setupDelayed()
            press(input, "ArrowDown")
            expect(popup()).not.to.equal(null)
            expect(visible()).deep.equals(list)
            expect(selected()).equals("Bravo")
            expect(caret()).equals("Bravo")
            expect(model.value).equals("Bravo")
        })
        it("ArrowDown and ArrowUp move the caret without changing the value", function () {
            const { model, input, caret } = setupDelayed()
            press(input, "ArrowDown")
            press(input, "ArrowDown")
            expect(caret()).equals("Charly")
            press(input, "ArrowUp")
            expect(caret()).equals("Bravo")
            expect(model.value).equals("Bravo")
        })
        it("Enter selects the item with the caret", function () {
            const { model, input, popup } = setupDelayed()
            press(input, "ArrowDown")
            press(input, "ArrowDown")
            press(input, "Enter")
            expect(model.value).equals("Charly")
            expect(input.value).equals("Charly")
            expect(popup()).to.equal(null)
        })
        it("Enter without a caret sets the typed text as value", function () {
            const { model, input, popup } = setupDelayed()
            type(input, "Forward")
            press(input, "Enter")
            expect(model.value).equals("Forward")
            expect(popup()).to.equal(null)
        })
        it("Escape closes the popup without changing the value", function () {
            const { model, input, popup } = setupDelayed()
            press(input, "ArrowDown")
            expect(popup()).not.to.equal(null)
            press(input, "Escape")
            expect(popup()).to.equal(null)
            expect(model.value).equals("Bravo")
        })
        it("arrow keys skip items filtered out by the typed text", function () {
            const { input, caret } = setupDelayed()
            type(input, "h")
            expect(caret()).to.equal(undefined)
            press(input, "ArrowDown")
            expect(caret()).equals("Alpha")
            press(input, "ArrowDown")
            expect(caret()).equals("Charly")
            press(input, "ArrowDown")
            expect(caret()).equals("Charly")
        })
    })
})
