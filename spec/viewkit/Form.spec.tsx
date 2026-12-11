import { expect } from "chai"
import { txBase, txDark, txStatic } from "@toad/util/loadStyle"

import { PlainDateModel } from "@toad/appkit/PlainDateModel"
import { TextModel } from "@toad/appkit/TextModel"
import { ZonedDateTimeModel } from "@toad/appkit/ZonedDateTimeModel"
import { Action } from "@toad/appkit/Action"
import { Temporal } from "temporal-polyfill"
import { FormButton } from "@toad/viewkit/FormButton"
import { FormDatePicker } from "@toad/viewkit/FormDatePicker"
import { FormText } from "@toad/viewkit/FormText"
import { FormTimePicker } from "@toad/viewkit/FormTimePicker"
import { replaceChildren } from "toad.jsx"
import { beforeEach, describe, it } from "vitest"

describe("view", function () {
    beforeEach(async function () {
        document.body.replaceChildren()
        document.head.replaceChildren(txBase, txStatic, txDark)
    })

    describe("Form*", function () {
        it("FormText renders label, field and help in this order", function () {
            const model = new TextModel("alpha", { label: "Name", description: "your name" })
            replaceChildren(document.body, <FormText model={model} />)

            const [label, field, help] = [...document.body.children]
            expect(label.tagName).to.equal("LABEL")
            expect(label.textContent).to.equal("Name")
            expect(field.tagName).to.equal("TX-FORMFIELD")
            expect(field.querySelector("tx-text")).to.not.be.null
            expect(help.tagName).to.equal("TX-FORMHELP")
            expect(help.innerHTML).to.equal("your name")
        })
        it("FormButton renders the field and help, but no label", function () {
            const action = new Action(() => {}, { label: "Save", description: "stores the data" })
            replaceChildren(document.body, <FormButton action={action} />)

            const [field, help] = [...document.body.children]
            expect(document.body.querySelector("label")).to.be.null
            expect(field.tagName).to.equal("TX-FORMFIELD")
            expect(field.querySelector("tx-button")).to.not.be.null
            expect(help.innerHTML).to.equal("stores the data")
        })
        it("FormDatePicker renders label, DatePicker and help", function () {
            const model = new PlainDateModel("1969-07-20", { label: "Date", description: "a date" })
            replaceChildren(document.body, <FormDatePicker model={model} />)

            const [label, field, help] = [...document.body.children]
            expect(label.textContent).to.equal("Date")
            expect(field.querySelector("tx-datepicker")).to.not.be.null
            expect(help.innerHTML).to.equal("a date")
        })
        it("FormTimePicker renders label, TimePicker and help", function () {
            const model = new ZonedDateTimeModel(
                Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"),
                { label: "Time", description: "a time" }
            )
            replaceChildren(document.body, <FormTimePicker model={model} />)

            const [label, field, help] = [...document.body.children]
            expect(label.textContent).to.equal("Time")
            expect(field.querySelector("tx-timepicker")).to.not.be.null
            expect(help.innerHTML).to.equal("a time")
        })
    })
})
