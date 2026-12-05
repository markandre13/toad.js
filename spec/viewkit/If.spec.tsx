import { expect } from "chai"
import { BooleanModel } from "@toad/appkit/BooleanModel"
import { TextModel } from "@toad/appkit/TextModel"
import { If } from "@toad/viewkit/If"
import { replaceChildren } from "toad.jsx"
import { beforeEach, describe, it } from "vitest"

describe("If", function () {
    beforeEach(function () {
        document.body.replaceChildren()
    })

    it("isTrue shows the content while the model is true", function () {
        const flag = new BooleanModel(true)
        replaceChildren(document.body, <If isTrue={flag}>content</If>)
        const view = document.body.children[0] as HTMLElement
        expect(view.style.display).to.equal("")

        flag.value = false
        expect(view.style.display).to.equal("none")

        flag.value = true
        expect(view.style.display).to.equal("")
    })

    it("isFalse shows the content while the model is false", function () {
        const flag = new BooleanModel(false)
        replaceChildren(document.body, <If isFalse={flag}>content</If>)
        const view = document.body.children[0] as HTMLElement
        expect(view.style.display).to.equal("")

        flag.value = true
        expect(view.style.display).to.equal("none")

        flag.value = false
        expect(view.style.display).to.equal("")
    })

    it("isEqual shows the content while the model has the given value", function () {
        const text = new TextModel("a")
        replaceChildren(document.body, <If model={text} isEqual="a">content</If>)
        const view = document.body.children[0] as HTMLElement
        expect(view.style.display).to.equal("")

        text.value = "b"
        expect(view.style.display).to.equal("none")

        text.value = "a"
        expect(view.style.display).to.equal("")
    })

    it("model alone shows the content while the model is true", function () {
        const flag = new BooleanModel(true)
        replaceChildren(document.body, <If model={flag}>content</If>)
        const view = document.body.children[0] as HTMLElement
        expect(view.style.display).to.equal("")

        flag.value = false
        expect(view.style.display).to.equal("none")

        flag.value = true
        expect(view.style.display).to.equal("")
    })

    it("does not hide the content while no model is set", function () {
        const props: any = { isEqual: "a" }
        replaceChildren(document.body, <If {...props}>content</If>)
        const view = document.body.children[0] as HTMLElement
        expect(view.style.display).to.equal("")
    })

    it("is upgraded from HTML without arguments", function () {
        document.body.innerHTML = `<tx-if></tx-if>`
        expect(document.body.children[0]).to.be.instanceOf(If)
    })
})
