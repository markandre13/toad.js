import { expect } from "chai"
import { Button } from "@toad/viewkit/Button"
import { ComboBox } from "@toad/viewkit/ComboBox"
import { Menu } from "@toad/viewkit/Menu"
import { Slider } from "@toad/viewkit/Slider"
import { ToolButton } from "@toad/viewkit/ToolButton"
import { Table } from "@toad/table/Table"
import { replaceChildren } from "toad.jsx"
import { beforeEach, describe, it } from "vitest"

// The browser upgrades custom elements created from HTML by calling their
// constructor without arguments. Errors thrown there are not reported to the
// caller of innerHTML, so the tests check that the element became an instance
// of its class.

describe("custom element upgrade without arguments", function () {
    beforeEach(function () {
        document.body.replaceChildren()
    })
    it("tx-button", function () {
        document.body.innerHTML = `<tx-button>Ok</tx-button>`
        expect(document.body.children[0]).to.be.instanceOf(Button)
    })
    it("tx-combobox", function () {
        document.body.innerHTML = `<tx-combobox></tx-combobox>`
        expect(document.body.children[0]).to.be.instanceOf(ComboBox)
    })
    it("tx-menu", function () {
        document.body.innerHTML = `<tx-menu></tx-menu>`
        expect(document.body.children[0]).to.be.instanceOf(Menu)
    })
    it("tx-slider", function () {
        document.body.innerHTML = `<tx-slider></tx-slider>`
        expect(document.body.children[0]).to.be.instanceOf(Slider)
    })
    it("tx-table", function () {
        document.body.innerHTML = `<tx-table></tx-table>`
        expect(document.body.children[0]).to.be.instanceOf(Table)
    })
    it("tx-toolbutton", function () {
        document.body.innerHTML = `<tx-toolbutton></tx-toolbutton>`
        expect(document.body.children[0]).to.be.instanceOf(ToolButton)
    })
})

describe("attributes read by constructors", function () {
    beforeEach(function () {
        document.body.replaceChildren()
    })
    it("Slider prop orientation is reflected as attribute for the stylesheet", function () {
        replaceChildren(document.body, <Slider orientation="vertical" />)
        const slider = document.body.children[0] as Slider
        expect(slider.getAttribute("orientation")).to.equal("vertical")
        expect((slider as any).vertical).to.equal(true)
    })
    it("tx-toolbutton value attribute", function () {
        document.body.innerHTML = `<tx-toolbutton value="a"></tx-toolbutton>`
        const button = document.body.children[0] as any
        expect(button.value).to.equal("a")
    })
    it("tx-toolbutton value prop sets the value attribute", function () {
        replaceChildren(document.body, <ToolButton value="b" />)
        const button = document.body.children[0] as ToolButton<string>
        expect(button.getAttribute("value")).to.equal("b")
        expect((button as any).value).to.equal("b")
    })
})
