import { ZonedDateTimeModel } from "@toad/appkit/ZonedDateTimeModel"
import { TimePicker } from "@toad/viewkit/TimePicker"
import { expect } from "chai"
import { afterEach, describe, it } from "vitest"
import { Temporal } from "temporal-polyfill"

function setup(value = "1969-07-20T20:17:40[America/New_York]") {
    const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from(value))
    const picker = new TimePicker({ model })
    document.body.replaceChildren(picker)
    const root = picker.shadowRoot!
    return {
        model,
        picker,
        hours: root.querySelectorAll("input")[0],
        minutes: root.querySelectorAll("input")[1],
        button: root.querySelector("button")!,
        popup: root.querySelector<HTMLElement>(".tx-timepicker-wheel-box")!,
        timepicker: root.querySelector<HTMLElement>(".tx-timepicker")!,
    }
}

function key(input: HTMLInputElement, k: string) {
    input.dispatchEvent(new KeyboardEvent("keydown", { key: k, cancelable: true }))
}

describe("view", function () {
    afterEach(() => {
        document.body.replaceChildren()
    })

    describe("TimePicker", function () {
        it("shows the hour and minute of the model", function () {
            const { hours, minutes } = setup()
            expect(hours.value).to.equal("20")
            expect(minutes.value).to.equal("17")
        })

        it("zero pads hour and minute", function () {
            const { hours, minutes } = setup("1969-07-20T09:05:00[America/New_York]")
            expect(hours.value).to.equal("09")
            expect(minutes.value).to.equal("05")
        })

        it("updates the inputs when the model changes", function () {
            const { model, hours, minutes } = setup()
            model.hour = 9
            model.minute = 45
            expect(hours.value).to.equal("09")
            expect(minutes.value).to.equal("45")
        })

        it("marks the component as erroneous when the model has an error", function () {
            const { model, timepicker } = setup()
            expect(timepicker.classList.contains("tx-error")).to.equal(false)
            model.error = "invalid time"
            expect(timepicker.classList.contains("tx-error")).to.equal(true)
            model.error = undefined
            expect(timepicker.classList.contains("tx-error")).to.equal(false)
        })

        it("ArrowUp decreases and ArrowDown increases the hour", function () {
            const { model, hours } = setup()
            key(hours, "ArrowDown")
            expect(model.hour).to.equal(21)
            key(hours, "ArrowUp")
            key(hours, "ArrowUp")
            expect(model.hour).to.equal(19)
        })

        it("the hour wraps around at 23 and 0", function () {
            const { model, hours } = setup("1969-07-20T23:00:00[America/New_York]")
            key(hours, "ArrowDown")
            expect(model.hour).to.equal(0)
            key(hours, "ArrowUp")
            expect(model.hour).to.equal(23)
        })

        it("ArrowUp and ArrowDown step the minute in steps of 5", function () {
            const { model, minutes } = setup()
            key(minutes, "ArrowDown")
            expect(model.minute).to.equal(20)
            key(minutes, "ArrowUp")
            expect(model.minute).to.equal(15)
        })

        it("the minute wraps around at 55 and 0", function () {
            const { model, minutes } = setup("1969-07-20T20:55:00[America/New_York]")
            key(minutes, "ArrowDown")
            expect(model.minute).to.equal(0)
            key(minutes, "ArrowUp")
            expect(model.minute).to.equal(55)
        })

        it("the mouse wheel changes the hour and minute", function () {
            const { model, hours, minutes } = setup()
            hours.dispatchEvent(new WheelEvent("wheel", { deltaY: 1, cancelable: true }))
            expect(model.hour).to.equal(21)
            minutes.dispatchEvent(new WheelEvent("wheel", { deltaY: -1, cancelable: true }))
            expect(model.minute).to.equal(10)
        })

        it("typing a valid hour and leaving the field updates the model", function () {
            const { model, hours } = setup()
            hours.value = "7"
            hours.dispatchEvent(new FocusEvent("blur"))
            expect(model.hour).to.equal(7)
            expect(hours.value).to.equal("07")
        })

        it("typing a valid minute and leaving the field updates the model", function () {
            const { model, minutes } = setup()
            minutes.value = "5"
            minutes.dispatchEvent(new FocusEvent("blur"))
            expect(model.minute).to.equal(5)
            expect(minutes.value).to.equal("05")
        })

        it("leaving the field with an out of range hour restores the hour of the model", function () {
            const { model, hours } = setup()
            hours.value = "25"
            hours.dispatchEvent(new FocusEvent("blur"))
            expect(model.hour).to.equal(20)
            expect(hours.value).to.equal("20")
        })

        it("leaving an empty minute field restores the minute of the model", function () {
            const { model, minutes } = setup()
            minutes.value = ""
            minutes.dispatchEvent(new FocusEvent("blur"))
            expect(model.minute).to.equal(17)
            expect(minutes.value).to.equal("17")
        })

        it("the button toggles the popup with the wheels", function () {
            const { button, popup } = setup()
            expect(popup.style.display).to.not.equal("block")
            button.click()
            expect(popup.style.display).to.equal("block")
            button.click()
            expect(popup.style.display).to.not.equal("block")
        })

        it("focusing an input opens the popup", function () {
            const { hours, popup } = setup()
            hours.focus()
            expect(popup.style.display).to.equal("block")
        })

        it("the popup closes when the focus leaves the picker", function () {
            const { hours, popup } = setup()
            hours.focus()
            expect(popup.style.display).to.equal("block")
            const outside = document.createElement("input")
            document.body.append(outside)
            outside.focus()
            expect(popup.style.display).to.not.equal("block")
        })

        it("the popup stays open when the focus moves within the picker", function () {
            const { hours, minutes, button, popup } = setup()
            hours.focus()
            minutes.focus()
            expect(popup.style.display).to.equal("block")
            button.focus()
            expect(popup.style.display).to.equal("block")
        })

        it("the popup closes when the focus leaves from the button", function () {
            const { button, popup } = setup()
            button.click()
            expect(popup.style.display).to.equal("block")
            button.focus()
            const outside = document.createElement("input")
            document.body.append(outside)
            outside.focus()
            expect(popup.style.display).to.not.equal("block")
        })

        it("a mouse down in the popup keeps the focus on the input", function () {
            const { hours, popup } = setup()
            hours.focus()
            popup.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }))
            expect(document.activeElement?.tagName.toLowerCase()).to.not.equal("body")
            expect(popup.style.display).to.equal("block")
        })

        it("a pointerdown outside the picker closes the popup", function () {
            const { button, popup } = setup()
            button.click()
            expect(popup.style.display).to.equal("block")
            document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }))
            expect(popup.style.display).to.not.equal("block")
        })
    })
})
