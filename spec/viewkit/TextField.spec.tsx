import { expect } from "chai"
import { txBase, txDark, txStatic } from "@toad/util/loadStyle"

import { TextModel } from "@toad/appkit/TextModel"
import { Converter } from "@toad/appkit/Converter"
import { VALUE_LOADING, VALUE_UNKNOWN } from "@toad/appkit/ValueModel"
import { TextField } from "@toad/viewkit/TextField"
import { NumberModel } from "@toad/appkit/NumberModel"
import { LengthModel } from "@toad/appkit/units/LengthModel"
import { RotationModel } from "@toad/appkit/units/RotationModel"
import { Fragment, replaceChildren } from "toad.jsx"
import { beforeEach, describe, it } from "vitest"

describe("view", function () {
    beforeEach(async function () {
        document.body.replaceChildren()
        document.head.replaceChildren(txBase, txStatic, txDark)
    })

    describe("Text", function () {
        describe("layout", function () {
            it("style.width", async function () {
                const model = new TextModel("A")
                replaceChildren(document.body, <TextField model={model} style={{ width: "16px" }} />)
            })
        })

        describe("NumberModel", function () {
            it("view and model are in sync", function () {
                const model = new NumberModel(42, { min: 0, max: 100, step: 1 })

                const content = (
                    <>
                        <TextField model={model} />
                    </>
                ) as Fragment
                replaceChildren(document.body, content)
                const view = content[0] as TextField

                expect(view.value).to.equal(`${model.value}`)

                model.value = 17
                expect(view.value).to.equal(`${model.value}`)

                view.value = "81"
                expect(view.value).to.equal(`${model.value}`)
            })
            it("works when using JSX", function () {
                const model = new NumberModel(0.5, { min: 0.0, max: 1.0, step: 0.1 })

                replaceChildren(document.body, <TextField model={model} />)

                let view = document.body.children[0]
                expect(view.getAttribute("value")).to.equal("0.5")
            })
            describe("scrollwheel", function () {
                it("down", function () {
                    const model = new NumberModel(0.5, { min: 0.0, max: 1.0, step: 0.1 })
                    replaceChildren(document.body, <TextField model={model} />)
                    let view = document.body.children[0]
                    let input = view.shadowRoot!.children[0]

                    input.dispatchEvent(
                        new WheelEvent("wheel", {
                            deltaY: 1,
                        })
                    )

                    expect(view.getAttribute("value")).to.equal("0.4")
                })

                it("up", function () {
                    const model = new NumberModel(0.5, { min: 0.0, max: 1.0, step: 0.1 })

                    replaceChildren(document.body, <TextField model={model} />)
                    let view = document.body.children[0]
                    let input = view.shadowRoot!.children[0]

                    input.dispatchEvent(
                        new WheelEvent("wheel", {
                            deltaY: -1,
                        })
                    )

                    expect(view.getAttribute("value")).to.equal("0.6")
                })

            })
            // range
            // scroll wheel
        })
        describe("TextModel", function () {
            describe("initialize view from model", function () {
                it("works when using JSX", async function () {
                    // const model = new NumberModel(0.5, { min: 0.0, max: 1.0, step: 0.1 })
                    const model = new TextModel("alpha")

                    replaceChildren(document.body, <TextField model={model} />)

                    let view = document.body.children[0]
                    expect(view.getAttribute("value")).to.equal("alpha")
                })
            })
            describe("converter with special output", function () {
                class Special extends Converter<string, string> {
                    convert(value: string): string {
                        return value
                    }
                    revert(value: string): string {
                        return value
                    }
                }
                it("shows an empty field and does not throw", function () {
                    replaceChildren(document.body, <TextField model={new Special(new TextModel(VALUE_UNKNOWN))} />)
                    const view = document.body.children[0] as TextField
                    expect(view.input.value).to.equal("")
                })
                it("marks an unknown output as unknown", function () {
                    replaceChildren(document.body, <TextField model={new Special(new TextModel(VALUE_UNKNOWN))} />)
                    const view = document.body.children[0] as TextField
                    expect(view.input.classList.contains("tx-unknown")).to.be.true
                    expect(view.input.hasAttribute("disabled")).to.be.false
                })
                it("marks a loading output as loading and disabled", function () {
                    replaceChildren(document.body, <TextField model={new Special(new TextModel(VALUE_LOADING))} />)
                    const view = document.body.children[0] as TextField
                    expect(view.input.classList.contains("tx-loading")).to.be.true
                    expect(view.input.hasAttribute("disabled")).to.be.true
                })
            })
            describe("password", function () {
                it("shows the input as a password with autocomplete current-password", function () {
                    const model = new TextModel("secret", { password: true })
                    replaceChildren(document.body, <TextField model={model} />)
                    const input = (document.body.children[0] as TextField).input
                    expect(input.type).to.equal("password")
                    expect(input.autocomplete).to.equal("current-password")
                })
                it("is a plain text input by default", function () {
                    replaceChildren(document.body, <TextField model={new TextModel("alpha")} />)
                    const input = (document.body.children[0] as TextField).input
                    expect(input.type).to.equal("text")
                    expect(input.hasAttribute("autocomplete")).to.be.false
                })
                it("follows changes of the model", function () {
                    const model = new TextModel("secret")
                    replaceChildren(document.body, <TextField model={model} />)
                    const input = (document.body.children[0] as TextField).input

                    model.password = true
                    expect(input.type).to.equal("password")
                    expect(input.autocomplete).to.equal("current-password")

                    model.password = undefined
                    expect(input.type).to.equal("text")
                    expect(input.hasAttribute("autocomplete")).to.be.false
                    expect(input.value).to.equal("secret")
                })
            })
            describe("placeholder", function () {
                it("is shown in the input when the model has one", function () {
                    const model = new TextModel("", { placeholder: "enter a name" })

                    replaceChildren(document.body, <TextField model={model} />)

                    const input = (document.body.children[0] as TextField).input
                    expect(input.placeholder).to.equal("enter a name")
                })
                it("follows changes of the model", function () {
                    const model = new TextModel("")

                    replaceChildren(document.body, <TextField model={model} />)
                    const input = (document.body.children[0] as TextField).input
                    expect(input.placeholder).to.equal("")

                    model.placeholder = "enter a name"
                    expect(input.placeholder).to.equal("enter a name")

                    model.placeholder = undefined
                    expect(input.placeholder).to.equal("")
                })
                it("is empty for models without a placeholder", function () {
                    const model = new NumberModel(0.5)

                    replaceChildren(document.body, <TextField model={model} />)

                    const input = (document.body.children[0] as TextField).input
                    expect(input.placeholder).to.equal("")
                })
            })
        })
        describe("UnitModel", function () {
            it("displays value with symbol", function () {
                const model = new LengthModel(1)
                replaceChildren(document.body, <TextField model={model} />)
                const view = document.body.children[0] as TextField

                expect(view.value).to.equal("1 m")
            })
            it("entering 42cm sets model to 0.42m", function () {
                const model = new LengthModel(1)
                replaceChildren(document.body, <TextField model={model} />)
                const view = document.body.children[0] as TextField

                view.value = "42cm"

                expect(model.toNumber()).to.equal(0.42)
                expect(view.value).to.equal("0.42 m")
            })
            it("unchanged value with unit symbol is not an error on blur", function () {
                const model = new RotationModel(42)
                replaceChildren(document.body, <TextField model={model} />)
                const view = document.body.children[0] as TextField

                expect(view.value).to.equal("42 °")
                view.shadowRoot!.children[0].dispatchEvent(new Event("blur"))

                expect(model.error).to.be.undefined
                expect(model.toNumber()).to.equal(42)
            })
        })
    })
})
