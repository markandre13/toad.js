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

        it("the layout is at the positions of the 256 pixel canvas", function () {
            const { root } = setup()
            const host = root.host as HTMLElement
            const at = (id: string) => {
                const r = root.querySelector<HTMLElement>(`#${id}`)!.getBoundingClientRect()
                const h = host.getBoundingClientRect()
                return { left: r.left - h.left, top: r.top - h.top }
            }
            expect(at("canvas")).to.deep.equal({ left: 8, top: 8 })
            expect(at("sv").left).to.equal(264)
            expect(at("sr").left).to.equal(294)
            expect(at("sg").left).to.equal(314)
            expect(at("sb").left).to.equal(332)
            expect(at("lh").top).to.equal(272)
            expect(at("lr").top).to.equal(308)
            expect(at("nc").top).to.equal(280)
        })

        it("the layout follows the size of the canvas", function () {
            const { root } = setup()
            const host = root.host as HTMLElement
            host.style.setProperty("--tx-colorselector-size", "200px")
            const r = root.querySelector<HTMLElement>("#sv")!.getBoundingClientRect()
            const h = host.getBoundingClientRect()
            expect(r.left - h.left).to.equal(208)
            expect(root.querySelector<HTMLElement>("#lh")!.getBoundingClientRect().top - h.top).to.equal(216)
        })
    })
})
