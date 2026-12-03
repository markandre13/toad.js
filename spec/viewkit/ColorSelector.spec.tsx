import { RGBAModel } from "@toad/appkit/RGBAModel"
import { VALUE_LOADING, VALUE_UNKNOWN } from "@toad/appkit/ValueModel"
import { ColorSelector } from "@toad/viewkit/ColorSelector"
import type { RGB } from "@toad/util/color"
import { expect } from "chai"
import { afterEach, describe, it } from "vitest"

describe("view", function () {
    afterEach(() => {
        document.body.replaceChildren()
    })

    describe("ColorSelector", function () {
        function setup(color: RGB = { r: 255, g: 128, b: 0 }) {
            const model = new RGBAModel(color)
            const selector = new ColorSelector({ model })
            document.body.replaceChildren(selector)
            const root = selector.shadowRoot!
            const canvas = root.querySelector<HTMLCanvasElement>("#canvas")!
            const caret = root.querySelector<HTMLElement>("#hsv")!
            return { model, root, canvas, caret }
        }

        function rect(el: Element) {
            return el.getBoundingClientRect()
        }

        /** the caret centre relative to the centre of the canvas */
        function caretOffset(canvas: HTMLCanvasElement, caret: HTMLElement) {
            const c = rect(canvas)
            const k = rect(caret)
            return {
                x: k.x + k.width / 2 - (c.x + c.width / 2),
                y: k.y + k.height / 2 - (c.y + c.height / 2),
            }
        }

        function pointer(canvas: HTMLCanvasElement, type: string, x: number, y: number) {
            canvas.dispatchEvent(new PointerEvent(type, {
                bubbles: true, composed: true, cancelable: true, buttons: type === "pointerup" ? 0 : 1,
                clientX: x, clientY: y, pointerId: 1,
            }))
        }

        /** page coordinates of a point relative to the centre of the canvas */
        function at(canvas: HTMLCanvasElement, dx: number, dy: number) {
            const c = rect(canvas)
            return { x: c.x + c.width / 2 + dx, y: c.y + c.height / 2 + dy }
        }

        it("creates the parts of the shadow dom", function () {
            const { root } = setup()
            for (const id of ["canvas", "hsv", "sv", "sr", "sg", "sb", "lh", "ls", "lv", "lr", "lg", "lb", "th", "ts", "tv", "tr", "tg", "tb", "oc", "nc"]) {
                expect(root.querySelector(`#${id}`), `#${id}`).to.not.equal(null)
            }
        })

        it("shows the color of the model as the new color", function () {
            const { root } = setup({ r: 255, g: 128, b: 0 })
            expect(root.querySelector<HTMLElement>("#nc")!.style.backgroundColor).to.equal("rgb(255, 128, 0)")
        })

        it("the model follows changes of the red value", function () {
            const { model, root } = setup({ r: 255, g: 128, b: 0 })
            model.value = { r: 0, g: 128, b: 0 }
            expect(root.querySelector<HTMLElement>("#nc")!.style.backgroundColor).to.equal("rgb(0, 128, 0)")
        })

        it("the old and new color swatches are side by side and as tall as the fields", function () {
            const { root } = setup()
            const oc = rect(root.querySelector("#oc")!)
            const nc = rect(root.querySelector("#nc")!)
            expect(oc.height).to.be.greaterThan(0)
            expect(nc.height).to.equal(oc.height)
            expect(nc.left).to.be.at.least(oc.right - 1)
            expect(nc.top).to.equal(oc.top)
        })

        it("the caret is at the hue and saturation of the model", function () {
            const { canvas, caret } = setup({ r: 255, g: 0, b: 0 })
            const o = caretOffset(canvas, caret)
            expect(o.x).to.be.closeTo(-canvas.width / 2, 1)
            expect(o.y).to.be.closeTo(0, 1)
        })

        it("the caret is at the centre of the canvas for white", function () {
            const { canvas, caret } = setup({ r: 255, g: 255, b: 255 })
            const o = caretOffset(canvas, caret)
            expect(o.x).to.be.closeTo(0, 1)
            expect(o.y).to.be.closeTo(0, 1)
        })

        it("the caret follows changes of the model", function () {
            const { model, canvas, caret } = setup({ r: 255, g: 255, b: 255 })
            model.value = { r: 255, g: 0, b: 0 }
            const o = caretOffset(canvas, caret)
            expect(o.x).to.be.closeTo(-canvas.width / 2, 1)
            expect(o.y).to.be.closeTo(0, 1)
        })

        it("the caret is hidden for unknown and loading values", function () {
            const { model, caret } = setup()
            model.value = VALUE_UNKNOWN
            expect(caret.hidden).to.equal(true)
            model.value = VALUE_LOADING
            expect(caret.hidden).to.equal(true)
            model.value = { r: 0, g: 0, b: 255 }
            expect(caret.hidden).to.equal(false)
        })

        it("a press on the canvas moves the caret to the pointer", function () {
            const { canvas, caret, model } = setup({ r: 255, g: 255, b: 255 })
            const p = at(canvas, -50, 0)
            pointer(canvas, "pointerdown", p.x, p.y)
            pointer(canvas, "pointerup", p.x, p.y)
            const o = caretOffset(canvas, caret)
            expect(o.x).to.be.closeTo(-50, 1)
            expect(o.y).to.be.closeTo(0, 1)
            expect(model.value.r).to.equal(255)
            expect(model.value.g).to.be.lessThan(255)
        })

        it("a press outside the circle of the canvas is ignored", function () {
            const { canvas, model } = setup({ r: 255, g: 128, b: 0 })
            const before = { ...model.value }
            const p = at(canvas, -95, -95)
            pointer(canvas, "pointerdown", p.x, p.y)
            pointer(canvas, "pointerup", p.x, p.y)
            expect(model.value).to.deep.equal(before)
        })

        it("a move without a press does not move the caret", function () {
            const { canvas, caret } = setup({ r: 255, g: 255, b: 255 })
            const before = caretOffset(canvas, caret)
            const p = at(canvas, -50, 0)
            pointer(canvas, "pointermove", p.x, p.y)
            expect(caretOffset(canvas, caret)).to.deep.equal(before)
        })

        it("dragging on the canvas moves the caret", function () {
            const { canvas, caret } = setup({ r: 255, g: 255, b: 255 })
            const p = at(canvas, -50, 0)
            pointer(canvas, "pointerdown", p.x, p.y)
            const q = at(canvas, 0, -30)
            pointer(canvas, "pointermove", q.x, q.y)
            pointer(canvas, "pointerup", q.x, q.y)
            const o = caretOffset(canvas, caret)
            expect(o.x).to.be.closeTo(0, 1)
            expect(o.y).to.be.closeTo(-30, 1)
        })

        it("a press on the caret moves the caret by the movement of the pointer", function () {
            const { canvas, caret } = setup({ r: 255, g: 255, b: 255 })
            const start = caretOffset(canvas, caret)
            const p = at(canvas, start.x + 3, start.y + 2)
            pointer(canvas, "pointerdown", p.x, p.y)
            pointer(canvas, "pointermove", p.x + 10, p.y)
            pointer(canvas, "pointerup", p.x + 10, p.y)
            const o = caretOffset(canvas, caret)
            expect(o.x).to.be.closeTo(start.x + 10, 1)
            expect(o.y).to.be.closeTo(start.y, 1)
        })

        it("a press on a disabled model is ignored", function () {
            const { canvas, model, caret } = setup({ r: 255, g: 255, b: 255 })
            model.enabled = false
            const before = caretOffset(canvas, caret)
            const p = at(canvas, -50, 0)
            pointer(canvas, "pointerdown", p.x, p.y)
            pointer(canvas, "pointerup", p.x, p.y)
            expect(caretOffset(canvas, caret)).to.deep.equal(before)
        })

        it("the canvas is inset from the top and left of the component", function () {
            const { root, canvas } = setup()
            const host = root.host as HTMLElement
            const c = rect(canvas)
            const h = rect(host)
            expect(c.left - h.left).to.equal(8)
            expect(c.top - h.top).to.equal(8)
            expect(c.width).to.equal(canvas.width)
        })
    })
})
