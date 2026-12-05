import { expect } from "chai"
import { TextModel } from "@toad/appkit/TextModel"
import { BooleanModel } from "@toad/appkit/BooleanModel"
import { replaceChildren, scope } from "toad.jsx"
import { describe, it } from "vitest"

describe("ownership", function () {
    it("a function child disposes the effects of its previous content", function () {
        const flag = new BooleanModel(true)
        const text = new TextModel("a")
        replaceChildren(document.body, <div>{() => (flag.value ? <span title={() => text.value} /> : <i />)}</div>)
        expect(text.signal.count).to.equal(1)

        flag.value = false
        expect(text.signal.count).to.equal(0)

        flag.value = true
        expect(text.signal.count).to.equal(1)
    })

    it("disposing a scope removes the effects created in it", function () {
        const text = new TextModel("a")
        const [result, dispose] = scope(() => <span title={() => text.value} />)
        const span = result as HTMLElement
        expect(text.signal.count).to.equal(1)

        dispose()
        expect(text.signal.count).to.equal(0)

        text.value = "b"
        expect(span.getAttribute("title")).to.equal("a")
    })
})
