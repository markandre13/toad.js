import { expect } from "chai"
import { txBase, txDark, txStatic } from "@toad/util/loadStyle"
import { TextModel } from "@toad/appkit/TextModel"
import { VALUE_UNKNOWN } from "@toad/appkit/ValueModel"
import { Search } from "@toad/viewkit/Search"
import { replaceChildren } from "toad.jsx"
import { beforeEach, describe, it } from "vitest"

function setup(model: TextModel) {
    replaceChildren(document.body, <Search model={model} />)
    const search = document.body.querySelector("tx-search") as Search
    return { search, input: search.input, button: search.button }
}

function type(input: HTMLInputElement, text: string) {
    input.value = text
    input.dispatchEvent(new Event("input"))
}

describe("Search", function () {
    beforeEach(function () {
        document.body.replaceChildren()
        document.head.replaceChildren(txBase, txStatic, txDark)
    })

    it("displays the model's value in the input", function () {
        const { input } = setup(new TextModel("hello"))
        expect(input.value).to.equal("hello")
    })

    it("a change of the model's value updates the input", function () {
        const model = new TextModel("hello")
        const { input } = setup(model)
        model.value = "world"
        expect(input.value).to.equal("world")
    })

    it("typing sets the model's value", function () {
        const model = new TextModel("")
        const { input } = setup(model)
        type(input, "abc")
        expect(model.value).to.equal("abc")
    })

    it("the button is hidden when the value is empty and shown otherwise", function () {
        const model = new TextModel("")
        const { input, button } = setup(model)
        expect(button.hidden).to.equal(true)

        type(input, "a")
        expect(button.hidden).to.equal(false)

        type(input, "")
        expect(button.hidden).to.equal(true)
    })

    it("pressing the button sets the model's value to an empty string", function () {
        const model = new TextModel("hello")
        const { input, button } = setup(model)
        button.click()
        expect(model.value).to.equal("")
        expect(input.value).to.equal("")
        expect(button.hidden).to.equal(true)
    })

    it("the input shows nothing for an unknown value and the button is hidden", function () {
        const model = new TextModel("hello")
        const { input, button } = setup(model)
        model.value = VALUE_UNKNOWN as any
        expect(input.value).to.equal("")
        expect(button.hidden).to.equal(true)
    })

    it("a disabled model disables the input and the button", function () {
        const model = new TextModel("hello", { enabled: false })
        const { input, button } = setup(model)
        expect(input.hasAttribute("disabled")).to.equal(true)
        expect(button.disabled).to.equal(true)
    })

    it("pressing the button of a disabled model does not change the value", function () {
        const model = new TextModel("hello", { enabled: false })
        const { button } = setup(model)
        button.click()
        expect(model.value).to.equal("hello")
    })
})
