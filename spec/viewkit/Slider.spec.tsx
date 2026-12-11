import { NumberModel } from "@toad/appkit/NumberModel"
import { VALUE_UNKNOWN } from "@toad/appkit/ValueModel"
import { TextModel } from "@toad/appkit/TextModel"
import { LengthModel } from "@toad/appkit/units/LengthModel"
import { Slider } from "@toad/viewkit/Slider"
import { TextField } from "@toad/viewkit/TextField"
import { txBase, txDark, txStatic } from "@toad/util/loadStyle"
import { expect } from "chai"
import { xit } from "../spec"
import { replaceChildren } from "toad.jsx"
import { beforeEach, describe, it } from "vitest"
import { userEvent } from "vitest/browser"

describe("view", function () {
    beforeEach(function () {
        document.body.replaceChildren()
        document.head.replaceChildren(txBase, txStatic, txDark)
    })

    describe("slider", function () {
        describe("NumberModel", function () {
            xit("updates the html element when the model changes", async function () {
                let model = new NumberModel(0.5, { min: 0.0, max: 1.0, step: 0.1 })
                replaceChildren(document.body, <Slider model={model} />)
                expect(getHTMLInputElement().value).to.equal("0.5")
                expect(model.signal.count).to.equal(1) // FIXME: in new test
            })

            xit("updates the model when the html element changes", function () {
                let model = new NumberModel(0.5, { min: 0.0, max: 1.0, step: 0.1 })
                replaceChildren(document.body, <Slider model={model} />)
                expect(getHTMLInputElement().value).to.equal("0.5")
            })
        })
        describe("UnitModel", function () {
            it("shows the value of a unit model", function () {
                let model = new LengthModel(42, { min: 0, max: 100, step: 1 })
                replaceChildren(document.body, <Slider model={model} />)
                expect(getHTMLInputElement().value).to.equal("42")
                model.value = 17
                expect(getHTMLInputElement().value).to.equal("17")
            })
        })
        describe("TextModel", function () {
            it("updates the html element when the model changes", function () {
                let model = new TextModel("alfa")
                replaceChildren(document.body, <TextField model={model} />)
                let input = getHTMLInputElement()
                expect(input.value).not.to.equal("bravo")
                model.value = "bravo"
                expect(input.value).to.equal("bravo")
            })

            it("updates the model when the html element changes", function () {
                let model = new TextModel("alfa")
                replaceChildren(document.body, <TextField model={model} />)
                let input = getHTMLInputElement()
                expect(model.value).not.to.equal("charly")
                input.value = "charly"
                input.dispatchEvent(new Event("input"))
                expect(model.value).to.equal("charly")
            })
        })
    })
})

function getHTMLInputElement(): HTMLInputElement {
    const sr = document.body.children[0].shadowRoot?.querySelector("input")
    if (!sr) {
        throw Error("yikes")
    }
    return sr
}

describe("slider pointer", function () {
    it("pressing the rail moves the knob there and dragging follows until release", { timeout: 8000 }, async function () {
        const model = new NumberModel(0, { min: 0, max: 100, step: 1 })
        replaceChildren(document.body, <div style={{ padding: "20px", width: "400px" }}><Slider model={model} /></div>)
        const slider = document.body.querySelector("tx-slider") as HTMLElement
        const b = slider.getBoundingClientRect()
        const at = (fraction: number) => ({ x: b.width * fraction, y: b.height / 2 })

        await userEvent.pointer({ keys: "[MouseLeft>]", target: slider, coords: at(0.25) })
        expect(model.value).to.be.closeTo(25, 0.01)

        await userEvent.pointer({ target: slider, coords: at(0.6) })
        expect(model.value).to.be.closeTo(60, 0.01)

        await userEvent.pointer({ target: slider, coords: at(0.75) })
        expect(model.value).to.be.closeTo(75, 0.01)

        await userEvent.pointer({ keys: "[/MouseLeft]" })
        await userEvent.pointer({ target: slider, coords: at(0.1) })
        expect(model.value).to.be.closeTo(75, 0.01)
    })
})

describe("slider scroll wheel", function () {
    function wheel(target: Element, deltaY: number, clientX: number, clientY: number) {
        target.dispatchEvent(new WheelEvent("wheel", { deltaY, clientX, clientY, bubbles: true, cancelable: true, composed: true }))
    }
    function rail(slider: HTMLElement): HTMLElement {
        return slider.shadowRoot!.querySelector(".tx-space") as HTMLElement
    }

    it("wheel down decrements and wheel up increments the value", function () {
        const model = new NumberModel(50, { min: 0, max: 100, step: 1 })
        replaceChildren(document.body, <div style={{ width: "400px" }}><Slider model={model} /></div>)
        const slider = document.body.querySelector("tx-slider") as HTMLElement
        const b = slider.getBoundingClientRect()
        wheel(rail(slider), 1, b.x + b.width / 2, b.y + b.height / 2)
        expect(model.value).to.equal(49)
        wheel(rail(slider), -1, b.x + b.width / 2, b.y + b.height / 2)
        wheel(rail(slider), -1, b.x + b.width / 2, b.y + b.height / 2)
        expect(model.value).to.equal(51)
    })
    it("the wheel does nothing for a disabled model", function () {
        const model = new NumberModel(50, { min: 0, max: 100, step: 1, enabled: false })
        replaceChildren(document.body, <div style={{ width: "400px" }}><Slider model={model} /></div>)
        const slider = document.body.querySelector("tx-slider") as HTMLElement
        const b = slider.getBoundingClientRect()
        wheel(rail(slider), -1, b.x + b.width / 2, b.y + b.height / 2)
        expect(model.value).to.equal(50)
    })
    it("the wheel does nothing for an unknown value", function () {
        const model = new NumberModel(VALUE_UNKNOWN as any, { min: 0, max: 100, step: 1 })
        replaceChildren(document.body, <div style={{ width: "400px" }}><Slider model={model} /></div>)
        const slider = document.body.querySelector("tx-slider") as HTMLElement
        const b = slider.getBoundingClientRect()
        wheel(rail(slider), -1, b.x + b.width / 2, b.y + b.height / 2)
        expect(model.isUnknown()).to.be.true
    })
    it("with a range the wheel changes the knob nearest to the pointer", function () {
        const low = new NumberModel(20, { min: 0, max: 100, step: 1 })
        const high = new NumberModel(70, { min: 0, max: 100, step: 1 })
        replaceChildren(document.body, <div style={{ width: "400px" }}><Slider model={[low, high]} /></div>)
        const slider = document.body.querySelector("tx-slider") as HTMLElement
        const b = slider.getBoundingClientRect()
        wheel(rail(slider), -1, b.x + b.width * 0.7, b.y + b.height / 2)
        expect(high.value).to.equal(71)
        expect(low.value).to.equal(20)
    })
})

describe("slider special values", function () {
    it("keeps the knob in place while the value is VALUE_UNKNOWN", function () {
        const model = new NumberModel(20, { min: 0, max: 100, step: 1 })
        replaceChildren(document.body, <div style={{ width: "400px" }}><Slider model={model} /></div>)
        const thumb = (document.body.querySelector("tx-slider") as HTMLElement).shadowRoot!.querySelector(".tx-thumb") as HTMLElement
        expect(thumb.style.left).to.equal("20%")

        model.value = VALUE_UNKNOWN
        expect(thumb.style.left).to.equal("20%")

        model.value = 80
        expect(thumb.style.left).to.equal("80%")
    })
    it("pressing the knob of an unknown value keeps the knob in place and the value unknown", { timeout: 8000 }, async function () {
        const model = new NumberModel(VALUE_UNKNOWN as any, { min: 0, max: 100, step: 1 })
        replaceChildren(document.body, <div style={{ padding: "20px", width: "400px" }}><Slider model={model} /></div>)
        const slider = document.body.querySelector("tx-slider") as HTMLElement
        const thumb = slider.shadowRoot!.querySelector(".tx-thumb") as HTMLElement
        const left = thumb.style.left
        const tb = thumb.getBoundingClientRect()

        await userEvent.pointer({ keys: "[MouseLeft]", target: thumb, coords: { x: tb.width / 2, y: tb.height / 2 } })
        expect(model.isUnknown()).to.equal(true)
        expect(thumb.style.left).to.equal(left)
    })
    it("dragging the knob of an unknown value sets the value", { timeout: 8000 }, async function () {
        const model = new NumberModel(VALUE_UNKNOWN as any, { min: 0, max: 100, step: 1 })
        replaceChildren(document.body, <div style={{ padding: "20px", width: "400px" }}><Slider model={model} /></div>)
        const slider = document.body.querySelector("tx-slider") as HTMLElement
        const thumb = slider.shadowRoot!.querySelector(".tx-thumb") as HTMLElement
        const tb = thumb.getBoundingClientRect()
        const b = slider.getBoundingClientRect()

        await userEvent.pointer({ keys: "[MouseLeft>]", target: thumb, coords: { x: tb.width / 2, y: tb.height / 2 } })
        await userEvent.pointer({ target: slider, coords: { x: b.width * 0.6, y: b.height / 2 } })
        await userEvent.pointer({ keys: "[/MouseLeft]" })
        expect(model.value).to.be.closeTo(60, 0.01)
    })
    it("pressing the rail moves the knob of an unknown value to the pointer", { timeout: 8000 }, async function () {
        const model = new NumberModel(VALUE_UNKNOWN as any, { min: 0, max: 100, step: 1 })
        replaceChildren(document.body, <div style={{ padding: "20px", width: "400px" }}><Slider model={model} /></div>)
        const slider = document.body.querySelector("tx-slider") as HTMLElement
        const b = slider.getBoundingClientRect()

        await userEvent.pointer({ keys: "[MouseLeft]", target: slider, coords: { x: b.width * 0.3, y: b.height / 2 } })
        expect(model.value).to.be.closeTo(30, 0.01)
    })
})
