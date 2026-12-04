import { type SpringLayoutElementApi, SpringLayout } from "src/viewkit/SpringLayout"
import { describe, expect, it } from "vitest"

describe("SpringLayout", () => {
    describe("attach child to parent", () => {
        it("attach top to parent", () => {
            const parent = makeElement(null, 10, 20, 1920, 1080)
            const child = makeElement(parent, 100, 100, 320, 200)
            SpringLayout.create()
                .element(child).top()
                .build()
            expect(child.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "100px",
                "top": "0px",
                "width": "320px",
                "height": "200px",
            })
        })
        it("attach left to parent", () => {
            const parent = makeElement(null, 10, 20, 1920, 1080)
            const child = makeElement(parent, 100, 100, 320, 200)
            SpringLayout.create()
                .element(child).left()
                .build()
            expect(child.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "0px",
                "top": "100px",
                "width": "320px",
                "height": "200px",
            })
        })
        it("attach right to parent", () => {
            const parent = makeElement(null, 10, 20, 1920, 1080)
            const child = makeElement(parent, 100, 100, 320, 200)
            SpringLayout.create()
                .element(child).right()
                .build()
            expect(child.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": `${1920 - 320}px`,
                "top": "100px",
                "width": "320px",
                "height": "200px",
            })
        })
        it("attach bottom to parent", () => {
            const parent = makeElement(null, 10, 20, 1920, 1080)
            const child = makeElement(parent, 100, 100, 320, 200)
            SpringLayout.create()
                .element(child).bottom()
                .build()
            expect(child.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "100px",
                "top": `${1080 - 200}px`,
                "width": "320px",
                "height": "200px",
            })
        })
        it("attach top, left, right, bottom to parent", () => {
            const parent = makeElement(null, 10, 20, 1920, 1080)
            const child = makeElement(parent, 100, 100, 320, 200)
            SpringLayout.create()
                .element(child).top().left().right().bottom()
                .build()
            expect(child.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "0px",
                "top": "0px",
                "width": "1920px",
                "height": "1080px",
            })
        })
        it("attach top, left, right to parent", () => {
            const parent = makeElement(null, 10, 20, 1920, 1080)
            const child = makeElement(parent, 100, 100, 320, 200)
            SpringLayout.create()
                .element(child).top().left().right()
                .build()
            expect(child.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "0px",
                "top": "0px",
                "width": "1920px",
                "height": "200px",
            })
        })
        it("attach top, left to parent", () => {
            const parent = makeElement(null, 10, 20, 1920, 1080)
            const child = makeElement(parent, 100, 100, 320, 200)
            SpringLayout.create()
                .element(child).top().left()
                .build()
            expect(child.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "0px",
                "top": "0px",
                "width": "320px",
                "height": "200px",
            })
        })
    })
    describe("attach child to child", () => {
        it("attach left to child", () => {
            const parent = makeElement(null, 10, 20, 1920, 1080)
            const child0 = makeElement(parent, 30, 40, 50, 60)
            const child1 = makeElement(parent, 70, 80, 90, 100)
            SpringLayout.create()
                .element(child0).top().left()
                .element(child1).left(child0)
                .build()
            expect(child0.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "0px",
                "top": "0px",
                "width": "50px",
                "height": "60px",
            })
            expect(child1.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "50px",
                "top": "80px",
                "width": "90px",
                "height": "100px",
            })
        })
        it("attach top to child", () => {
            const parent = makeElement(null, 10, 20, 1920, 1080)
            const child0 = makeElement(parent, 30, 40, 50, 60)
            const child1 = makeElement(parent, 70, 80, 90, 100)
            SpringLayout.create()
                .element(child0).top().left()
                .element(child1).top(child0)
                .build()
            expect(child0.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "0px",
                "top": "0px",
                "width": "50px",
                "height": "60px",
            })
            expect(child1.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "70px",
                "top": "60px",
                "width": "90px",
                "height": "100px",
            })
        })
        it("attach right to child", () => {
            const parent = makeElement(null, 10, 20, 1920, 1080)
            const child0 = makeElement(parent, 30, 40, 50, 60)
            const child1 = makeElement(parent, 70, 80, 90, 100)
            SpringLayout.create()
                .element(child0).top().right()
                .element(child1).right(child0)
                .build()
            expect(child0.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "1870px",
                "top": "0px",
                "width": "50px",
                "height": "60px",
            })
            expect(child1.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "1780px",
                "top": "80px",
                "width": "90px",
                "height": "100px",
            })
        })
        it("attach bottom to child", () => {
            const parent = makeElement(null, 10, 20, 1920, 1080)
            const child0 = makeElement(parent, 30, 40, 50, 60)
            const child1 = makeElement(parent, 70, 80, 90, 100)
            SpringLayout.create()
                .element(child0).bottom().right()
                .element(child1).bottom(child0)
                .build()
            expect(child0.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "1870px",
                "top": "1020px",
                "width": "50px",
                "height": "60px",
            })
            expect(child1.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "70px",
                "top": "920px",
                "width": "90px",
                "height": "100px",
            })
        })
        it("attach left, right to child", () => {
            const parent = makeElement(null, 10, 20, 1920, 1080)
            const child0 = makeElement(parent, 30, 40, 50, 60)
            const child1 = makeElement(parent, 70, 80, 90, 100)
            SpringLayout.create()
                .element(child0)
                .element(child1).left(child0).right(child0)
                .build()
            expect(child0.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "30px",
                "top": "40px",
                "width": "50px",
                "height": "60px",
            })
            expect(child1.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "30px",
                "top": "80px",
                "width": "50px",
                "height": "100px",
            })
        })
        it("attach top, bottom to child", () => {
            const parent = makeElement(null, 10, 20, 1920, 1080)
            const child0 = makeElement(parent, 30, 40, 50, 60)
            const child1 = makeElement(parent, 70, 80, 90, 100)
            SpringLayout.create()
                .element(child0)
                .element(child1).top(child0).bottom(child0)
                .build()
            expect(child0.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "30px",
                "top": "40px",
                "width": "50px",
                "height": "60px",
            })
            expect(child1.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "70px",
                "top": "40px",
                "width": "90px",
                "height": "60px",
            })
        })
        it("attach to parent and two children", () => {
            const parent = makeElement(null, 10, 20, 1920, 1080)
            const child0 = makeElement(parent, 31, 41, 51, 11)
            const child1 = makeElement(parent, 32, 43, 52, 12)
            const child2 = makeElement(parent, 33, 43, 53, 13)

            SpringLayout.create()
                .element(child0).top().left().right()
                .element(child1).top(child0).right().bottom(child2)
                .element(child2).bottom().left().right()
                .build()
            expect(child0.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "0px",
                "top": "0px",
                "width": "1920px",
                "height": "11px",
            })
            expect(child1.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": `${1920 - 52}px`,
                "top": "11px",
                "width": "52px",
                "height": `${1080 - 11 - 13}px`,
            })
            expect(child2.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "0px",
                "top": `${1080 - 13}px`,
                "width": "1920px",
                "height": "13px",
            })
        })
    })
    describe("cross axis dependencies", () => {
        it("horizontal position of an element depends on the width of an element positioned vertically below another", () => {
            const parent = makeElement(null, 0, 0, 1920, 1080)
            const menu = makeElement(parent, 0, 0, 1920, 26)
            const controls = makeElement(parent, 0, 26, 1920, 32)
            const hint = makeElement(parent, 0, 1056, 1920, 24)
            const toolbar = makeElement(parent, 1, 83, 48, 100)
            const vruler = makeElement(parent, 49, 78, 20, 100)
            const hruler = makeElement(parent, 69, 58, 100, 20)
            const editor = makeElement(parent, 69, 78, 100, 100)
            SpringLayout.create()
                .element(menu).top().left().right()
                .element(controls).top(menu).left().right()
                .element(hruler).top(controls).left(vruler).right()
                .element(toolbar).top(hruler).left().bottom(hint)
                .element(vruler).top(hruler).left(toolbar).bottom(hint)
                .element(editor).top(hruler).left(vruler).right().bottom(hint)
                .element(hint).bottom().left().right()
                .build()
            expect(hruler.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "68px",
                "top": "58px",
                "width": "1852px",
                "height": "20px",
            })
            expect(vruler.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "48px",
                "top": "78px",
                "width": "20px",
                "height": "978px",
            })
            expect(toolbar.style).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "0px",
                "top": "78px",
                "width": "48px",
                "height": "978px",
            })
            expect(editor.style.left).to.equal("68px")
            expect(editor.style.top).to.equal("78px")
            expect(editor.style.width).to.equal("1852px")
            expect(editor.style.height).to.equal("978px")
        })
    })
    describe("error handling", () => {
        it("left and right recursion", () => {
            const parent = makeElement(null, 10, 20, 1920, 1080)
            const child0 = makeElement(parent, 31, 41, 51, 11)
            const child1 = makeElement(parent, 32, 43, 52, 12)
            expect(() => {
                SpringLayout.create()
                    .element(child0).left(child1)
                    .element(child1).right(child0)
                    .build()
            }).toThrow("FormLayout: circular dependency between left and right")
        })
        it("top and bottom recursion", () => {
            const parent = makeElement(null, 10, 20, 1920, 1080)
            const child0 = makeElement(parent, 31, 41, 51, 11)
            const child1 = makeElement(parent, 32, 43, 52, 12)
            expect(() => {
                SpringLayout.create()
                    .element(child0).top(child1)
                    .element(child1).bottom(child0)
                    .build()
            }).toThrow("FormLayout: circular dependency between top and bottom")
        })
    })
})

function makeElement(parent: SpringLayoutElementApi | null, x: number, y: number, w: number, h: number): SpringLayoutElementApi {
    return {
        parentElement: parent,
        getBoundingClientRect: () => ({ left: x, top: y, width: w, height: h }),
        style: { position: "", boxSizing: "", left: "", top: "", width: "", height: "" }
    }
}