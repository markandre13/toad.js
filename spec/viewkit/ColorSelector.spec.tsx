import { RGBModel } from "@toad/appkit/RGBModel"
import { ColorSelector } from "@toad/viewkit/ColorSelector"
import { expect } from "chai"
import { afterEach, describe, it } from "vitest"

describe("view", function () {
    afterEach(() => {
        document.body.replaceChildren()
    })

    describe("ColorSelector", function () {
        function setup(color = { r: 255, g: 128, b: 0 }) {
            const model = new RGBModel(color)
            const selector = new ColorSelector({ model })
            document.body.replaceChildren(selector)
            return { model, root: selector.shadowRoot! }
        }

        it("creates the parts of the shadow dom", function () {
            const { root } = setup()
            for (const id of ["canvas", "sv", "sr", "sg", "sb", "lh", "ls", "lv", "lr", "lg", "lb", "th", "ts", "tv", "tr", "tg", "tb", "oc", "nc", "hsv"]) {
                expect(root.querySelector(`#${id}`), `#${id}`).to.not.equal(null)
            }
        })

        it("shows the color of the model as the new color", function () {
            const { root } = setup({ r: 255, g: 128, b: 0 })
            expect(root.querySelector<HTMLElement>("#nc")!.style.backgroundColor).to.equal("rgb(255, 128, 0)")
        })

        it("the model follows changes of the red value", function () {
            const { model, root } = setup({ r: 255, g: 128, b: 0 })
            const red = root.querySelector<HTMLElement>("#tr")!
            expect(red).to.not.equal(null)
            model.value = { r: 0, g: 128, b: 0 }
            expect(root.querySelector<HTMLElement>("#nc")!.style.backgroundColor).to.equal("rgb(0, 128, 0)")
        })
    })
})
