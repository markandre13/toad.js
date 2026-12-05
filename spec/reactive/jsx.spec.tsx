import { describe, expect, it } from "vitest"
import { TextModel } from "@toad/appkit/TextModel"
import { BooleanModel } from "@toad/appkit/BooleanModel"
import { replaceChildren, type JSX } from "toad.jsx"

describe("reactivity in JSX", () => {
    it("title", () => {
        const value = new TextModel("Hi")
        const dom0 = render(<div title={() => value.value} />)
        expect(dom0.innerHTML).toBe(render(`<div title="Hi" />`).innerHTML)

        value.value = "Yoo"
        expect(dom0.innerHTML).toBe(render(`<div title="Yoo" />`).innerHTML)
    })

    it("classList", () => {
        const active = new BooleanModel(true)
        const dom0 = render(<div classList={{ active: () => active.value, static: true, hidden: false }} />)
        expect(dom0.innerHTML).toBe(render(`<div class="active static" />`).innerHTML)

        active.value = false
        expect(dom0.innerHTML).toBe(render(`<div class="static" />`).innerHTML)
    })

    it("child text", () => {
        const value = new TextModel("Hi")
        const dom0 = render(<div>{() => value.value}</div>)
        expect(dom0.innerHTML).toBe(render(`<div>Hi</div>`).innerHTML)

        value.value = "Yoo"
        expect(dom0.innerHTML).toBe(render(`<div>Yoo</div>`).innerHTML)
    })

    it("child element", () => {
        const bold = new BooleanModel(true)
        const dom0 = render(<div>{() => (bold.value ? <b>Hi</b> : <i>Hi</i>)}</div>)
        expect(dom0.innerHTML).toBe(render(`<div><b>Hi</b></div>`).innerHTML)

        bold.value = false
        expect(dom0.innerHTML).toBe(render(`<div><i>Hi</i></div>`).innerHTML)
    })

    it("style", () => {
        const color = new TextModel("red")
        const dom0 = render(<div style={{ color: () => color.value, fontSize: 12, opacity: 0.5 }} />)
        expect(dom0.innerHTML).toBe(render(`<div style="color: red; font-size: 12px; opacity: 0.5;" />`).innerHTML)

        color.value = "blue"
        expect(dom0.innerHTML).toBe(render(`<div style="color: blue; font-size: 12px; opacity: 0.5;" />`).innerHTML)
    })
})

function render(jsx: JSX.Element | string) {
    const dom = document.createElement("div")
    if (typeof jsx === "string") {
        dom.innerHTML = jsx
    } else {
        replaceChildren(dom, jsx)
    }
    return dom
}
