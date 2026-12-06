import { expect } from "chai"
import { TextModel } from "@toad/appkit/TextModel"
import { BooleanModel } from "@toad/appkit/BooleanModel"
import { replaceChildren, scope } from "toad.jsx"
import { effect, Owner, runWithOwner } from "@toad/reactive/Computed"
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

    it("a disposed scope is unregistered from its owner", function () {
        const owner = new Owner()
        for (let i = 0; i < 10; i++) {
            const [, dispose] = runWithOwner(owner, () => scope(() => 1))
            dispose()
        }
        expect((owner as any).disposers.size).to.equal(0)
    })

    it("effects created by a re-run belong to the owner of the effect", function () {
        const flag = new BooleanModel(true)
        const text = new TextModel("a")
        const owner = new Owner()
        runWithOwner(owner, () =>
            effect(() => {
                flag.value
                effect(() => text.value)
            })
        )
        flag.value = false
        flag.value = true
        expect(text.signal.count).to.be.greaterThan(0)

        owner.dispose()
        expect(text.signal.count).to.equal(0)
    })

    it("a function child does not keep effects created while its value is unchanged", function () {
        const flag = new BooleanModel(true)
        const text = new TextModel("a")
        replaceChildren(
            document.body,
            <div>
                {() => {
                    flag.value
                    effect(() => text.value)
                    return "same"
                }}
            </div>
        )
        const count = text.signal.count
        flag.value = false
        flag.value = true
        flag.value = false
        expect(text.signal.count).to.equal(count)
    })
})
