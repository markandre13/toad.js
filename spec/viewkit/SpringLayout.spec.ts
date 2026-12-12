import { SpringLayout } from "src/viewkit/SpringLayout"
import { afterEach, describe, expect, it } from "vitest"

const parents: HTMLElement[] = []

afterEach(() => {
    for (const parent of parents) {
        parent.remove()
    }
    parents.length = 0
})

describe("SpringLayout", () => {
    describe("attach child to parent", () => {
        it("attach top to parent", async () => {
            const parent = makeParent(1920, 1080)
            const child = makeElement(parent, 100, 100, 320, 200)
            SpringLayout.create()
                .element(child).top()
                .build()
            await frames()
            expect(styleOf(child)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "100px",
                "top": "0px",
                "width": "320px",
                "height": "200px",
            })
        })
        it("attach left to parent", async () => {
            const parent = makeParent(1920, 1080)
            const child = makeElement(parent, 100, 100, 320, 200)
            SpringLayout.create()
                .element(child).left()
                .build()
            await frames()
            expect(styleOf(child)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "0px",
                "top": "100px",
                "width": "320px",
                "height": "200px",
            })
        })
        it("attach right to parent", async () => {
            const parent = makeParent(1920, 1080)
            const child = makeElement(parent, 100, 100, 320, 200)
            SpringLayout.create()
                .element(child).right()
                .build()
            await frames()
            expect(styleOf(child)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": `${1920 - 320}px`,
                "top": "100px",
                "width": "320px",
                "height": "200px",
            })
        })
        it("attach bottom to parent", async () => {
            const parent = makeParent(1920, 1080)
            const child = makeElement(parent, 100, 100, 320, 200)
            SpringLayout.create()
                .element(child).bottom()
                .build()
            await frames()
            expect(styleOf(child)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "100px",
                "top": `${1080 - 200}px`,
                "width": "320px",
                "height": "200px",
            })
        })
        it("attach top, left, right, bottom to parent", async () => {
            const parent = makeParent(1920, 1080)
            const child = makeElement(parent, 100, 100, 320, 200)
            SpringLayout.create()
                .element(child).top().left().right().bottom()
                .build()
            await frames()
            expect(styleOf(child)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "0px",
                "top": "0px",
                "width": "1920px",
                "height": "1080px",
            })
        })
        it("attach top, left, right to parent", async () => {
            const parent = makeParent(1920, 1080)
            const child = makeElement(parent, 100, 100, 320, 200)
            SpringLayout.create()
                .element(child).top().left().right()
                .build()
            await frames()
            expect(styleOf(child)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "0px",
                "top": "0px",
                "width": "1920px",
                "height": "200px",
            })
        })
        it("attach top, left to parent", async () => {
            const parent = makeParent(1920, 1080)
            const child = makeElement(parent, 100, 100, 320, 200)
            SpringLayout.create()
                .element(child).top().left()
                .build()
            await frames()
            expect(styleOf(child)).to.deep.equal({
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
        it("attach left to child", async () => {
            const parent = makeParent(1920, 1080)
            const child0 = makeElement(parent, 30, 40, 50, 60)
            const child1 = makeElement(parent, 70, 80, 90, 100)
            SpringLayout.create()
                .element(child0).top().left()
                .element(child1).left(child0)
                .build()
            await frames()
            expect(styleOf(child0)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "0px",
                "top": "0px",
                "width": "50px",
                "height": "60px",
            })
            expect(styleOf(child1)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "50px",
                "top": "80px",
                "width": "90px",
                "height": "100px",
            })
        })
        it("attach top to child", async () => {
            const parent = makeParent(1920, 1080)
            const child0 = makeElement(parent, 30, 40, 50, 60)
            const child1 = makeElement(parent, 70, 80, 90, 100)
            SpringLayout.create()
                .element(child0).top().left()
                .element(child1).top(child0)
                .build()
            await frames()
            expect(styleOf(child0)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "0px",
                "top": "0px",
                "width": "50px",
                "height": "60px",
            })
            expect(styleOf(child1)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "70px",
                "top": "60px",
                "width": "90px",
                "height": "100px",
            })
        })
        it("attach right to child", async () => {
            const parent = makeParent(1920, 1080)
            const child0 = makeElement(parent, 30, 40, 50, 60)
            const child1 = makeElement(parent, 70, 80, 90, 100)
            SpringLayout.create()
                .element(child0).top().right()
                .element(child1).right(child0)
                .build()
            await frames()
            expect(styleOf(child0)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "1870px",
                "top": "0px",
                "width": "50px",
                "height": "60px",
            })
            expect(styleOf(child1)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "1780px",
                "top": "80px",
                "width": "90px",
                "height": "100px",
            })
        })
        it("attach bottom to child", async () => {
            const parent = makeParent(1920, 1080)
            const child0 = makeElement(parent, 30, 40, 50, 60)
            const child1 = makeElement(parent, 70, 80, 90, 100)
            SpringLayout.create()
                .element(child0).bottom().right()
                .element(child1).bottom(child0)
                .build()
            await frames()
            expect(styleOf(child0)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "1870px",
                "top": "1020px",
                "width": "50px",
                "height": "60px",
            })
            expect(styleOf(child1)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "70px",
                "top": "920px",
                "width": "90px",
                "height": "100px",
            })
        })
        it("attach left, right to child", async () => {
            const parent = makeParent(1920, 1080)
            const child0 = makeElement(parent, 30, 40, 50, 60)
            const child1 = makeElement(parent, 70, 80, 90, 100)
            SpringLayout.create()
                .element(child0)
                .element(child1).left(child0).right(child0)
                .build()
            await frames()
            expect(styleOf(child0)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "30px",
                "top": "40px",
                "width": "50px",
                "height": "60px",
            })
            expect(styleOf(child1)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "30px",
                "top": "80px",
                "width": "50px",
                "height": "100px",
            })
        })
        it("attach top, bottom to child", async () => {
            const parent = makeParent(1920, 1080)
            const child0 = makeElement(parent, 30, 40, 50, 60)
            const child1 = makeElement(parent, 70, 80, 90, 100)
            SpringLayout.create()
                .element(child0)
                .element(child1).top(child0).bottom(child0)
                .build()
            await frames()
            expect(styleOf(child0)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "30px",
                "top": "40px",
                "width": "50px",
                "height": "60px",
            })
            expect(styleOf(child1)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "70px",
                "top": "40px",
                "width": "90px",
                "height": "60px",
            })
        })
        it("attach to parent and two children", async () => {
            const parent = makeParent(1920, 1080)
            const child0 = makeElement(parent, 31, 41, 51, 11)
            const child1 = makeElement(parent, 32, 43, 52, 12)
            const child2 = makeElement(parent, 33, 43, 53, 13)

            SpringLayout.create()
                .element(child0).top().left().right()
                .element(child1).top(child0).right().bottom(child2)
                .element(child2).bottom().left().right()
                .build()
            await frames()
            expect(styleOf(child0)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "0px",
                "top": "0px",
                "width": "1920px",
                "height": "11px",
            })
            expect(styleOf(child1)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": `${1920 - 52}px`,
                "top": "11px",
                "width": "52px",
                "height": `${1080 - 11 - 13}px`,
            })
            expect(styleOf(child2)).to.deep.equal({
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
        it("horizontal position of an element depends on the width of an element positioned vertically below another", async () => {
            const parent = makeParent(1920, 1080)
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
            await frames()
            expect(styleOf(hruler)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "68px",
                "top": "58px",
                "width": "1852px",
                "height": "20px",
            })
            expect(styleOf(vruler)).to.deep.equal({
                "boxSizing": "border-box",
                "position": "absolute",
                "left": "48px",
                "top": "78px",
                "width": "20px",
                "height": "978px",
            })
            expect(styleOf(toolbar)).to.deep.equal({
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
    describe("content sized elements", () => {
        it("keeps the inline size of an element which is not attached on both sides", async () => {
            const parent = makeParent(1920, 1080)
            const toolbar = makeElement(parent, 0, 0, 48, 100)
            SpringLayout.create()
                .element(toolbar).top().left()
                .build()
            await frames()
            expect(toolbar.getBoundingClientRect().width).to.equal(48)
            expect(toolbar.style.width).to.equal("48px")
        })
        it("height follows the wrapping of its content when the width of the parent changes", async () => {
            const parent = makeParent(575, 300)
            const panel = document.createElement("div")
            panel.style.lineHeight = "32px"
            for (let i = 0; i < 7; i++) {
                const item = document.createElement("span")
                item.style.display = "inline-block"
                item.style.width = "100px"
                item.textContent = "item"
                panel.appendChild(item)
            }
            parent.appendChild(panel)
            const below = makeElement(parent, 0, 0, 100, 50)
            SpringLayout.create()
                .element(panel).top().left().right()
                .element(below).top(panel).left()
                .build()
            await frames()
            expect(panel.getBoundingClientRect().height).to.equal(64)
            expect(below.getBoundingClientRect().top).to.equal(64)

            parent.style.width = "808px"
            await frames()
            expect(panel.getBoundingClientRect().height).to.equal(32)
            expect(below.getBoundingClientRect().top).to.equal(32)
        })
    })
    describe("error handling", () => {
        it("left and right recursion", () => {
            const parent = makeParent(1920, 1080)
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
            const parent = makeParent(1920, 1080)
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

function makeParent(w: number, h: number): HTMLElement {
    const parent = document.createElement("div")
    parent.style.position = "absolute"
    parent.style.left = "0px"
    parent.style.top = "0px"
    parent.style.width = `${w}px`
    parent.style.height = `${h}px`
    document.body.appendChild(parent)
    parents.push(parent)
    return parent
}

function makeElement(parent: HTMLElement, x: number, y: number, w: number, h: number): HTMLElement {
    const element = document.createElement("div")
    element.style.position = "absolute"
    element.style.left = `${x}px`
    element.style.top = `${y}px`
    element.style.width = `${w}px`
    element.style.height = `${h}px`
    parent.appendChild(element)
    return element
}

function styleOf(element: HTMLElement) {
    const style = element.style
    return {
        position: style.position,
        boxSizing: style.boxSizing,
        left: style.left,
        top: style.top,
        width: style.width,
        height: style.height,
    }
}

// SpringLayout arranges on the next animation frame, and a parent resize is
// observed by a ResizeObserver which schedules another frame
async function frames(count = 3) {
    for (let i = 0; i < count; i++) {
        await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
    }
}
