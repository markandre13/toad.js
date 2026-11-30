import { VALUE_LOADING, VALUE_UNKNOWN } from "@toad/appkit/ValueModel"
import { PlainDateModel } from "@toad/appkit/PlainDateModel"
import { ZonedDateTimeModel } from "@toad/appkit/ZonedDateTimeModel"
import { DatePicker } from "@toad/viewkit/DatePicker"
import { expect } from "chai"
import { afterEach, describe, it } from "vitest"
import { Temporal } from "temporal-polyfill"

function setup(value = "1969-07-20T20:17:40[America/New_York]") {
    const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from(value))
    const picker = new DatePicker({ model })
    document.body.replaceChildren(picker)
    const root = picker.shadowRoot!
    const calendar = root.querySelector("tx-calendar")!.shadowRoot!
    return {
        model,
        picker,
        label: root.querySelector<HTMLElement>(".tx-datepicker > span")!,
        button: root.querySelector<HTMLButtonElement>(".tx-datepicker > button")!,
        frame: root.querySelector<HTMLElement>(".tx-datepicker")!,
        popup: root.querySelector<HTMLElement>(".tx-datepicker-popup")!,
        calendar,
        heading: calendar.querySelector<HTMLElement>(".tx-calendar-heading-text")!,
        previous: calendar.querySelector<HTMLButtonElement>('[aria-label="previous month"]')!,
        day: (d: number) => calendar.querySelector<HTMLElement>(`[data-day="${d}"]`)!,
    }
}

function isOpen(popup: HTMLElement) {
    return popup.style.display === "block"
}

function pointerUp(element: Element) {
    element.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, composed: true, cancelable: true }))
}

function pointerDown(element: Element) {
    element.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true, cancelable: true }))
}

function keyDown(element: Element, key: string) {
    element.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, composed: true, cancelable: true }))
}

describe("view", function () {
    afterEach(() => {
        document.body.replaceChildren()
    })

    describe("DatePicker", function () {
        it("displays the current date", function () {
            const { label } = setup()
            expect(label.textContent).to.include("July 20, 1969")
        })

        it("updates the display when the model changes", function () {
            const { model, label } = setup()
            model.add({ days: 1 })
            expect(label.textContent).to.include("July 21, 1969")
        })

        it("marks the component as erroneous when the model has an error", function () {
            const { model, frame } = setup()
            expect(frame.classList.contains("tx-error")).to.equal(false)
            model.error = "invalid date"
            expect(frame.classList.contains("tx-error")).to.equal(true)
        })

        describe("popup", function () {
            it("pointer up on the frame opens and closes the popup", function () {
                const { frame, popup } = setup()
                expect(isOpen(popup)).to.equal(false)
                pointerUp(frame)
                expect(isOpen(popup)).to.equal(true)
                pointerUp(frame)
                expect(isOpen(popup)).to.equal(false)
            })

            it("shows the month of the date and marks the selected day", function () {
                const { frame, heading, calendar } = setup()
                pointerUp(frame)
                expect(heading.textContent).to.equal("July 1969")
                const selected = calendar.querySelectorAll(".tx-selected")
                expect(selected.length).to.equal(1)
                expect(selected[0].textContent).to.equal("20")
            })

            it("the grid starts with the sunday before the first of the month", function () {
                const { frame, calendar } = setup()
                pointerUp(frame)
                // 1969-07-01 was a Tuesday, so the grid starts with Sunday 1969-06-29
                const first = calendar.querySelector<HTMLElement>("td > span")!
                expect(first.dataset.year).to.equal("1969")
                expect(first.dataset.month).to.equal("6")
                expect(first.dataset.day).to.equal("29")
            })

            it("the grid starts on the first of the month when it is a sunday", function () {
                const { frame, calendar } = setup("1970-02-01T12:00:00[America/New_York]")
                pointerUp(frame)
                const first = calendar.querySelector<HTMLElement>("td > span")!
                expect(first.dataset.month).to.equal("2")
                expect(first.dataset.day).to.equal("1")
            })

            it("previous month button shows the previous month", function () {
                const { frame, previous, heading } = setup()
                pointerUp(frame)
                previous.click()
                expect(heading.textContent).to.equal("June 1969")
            })

            it("clicking a day sets the date and closes the popup", function () {
                const { model, frame, popup, day } = setup()
                pointerUp(frame)
                day(22).click()
                expect(model.value.toPlainDate().toString()).to.equal("1969-07-22")
                expect(isOpen(popup)).to.equal(false)
            })

            it("clicking a day of the previous month sets the date to that day", function () {
                const { model, frame, previous, day } = setup()
                pointerUp(frame)
                previous.click()
                day(22).click()
                expect(model.value.toPlainDate().toString()).to.equal("1969-06-22")
            })

            it("a pointer down outside the component closes the popup", function () {
                const { frame, popup } = setup()
                pointerUp(frame)
                expect(isOpen(popup)).to.equal(true)
                pointerDown(document.body)
                expect(isOpen(popup)).to.equal(false)
            })

            it("pointer down on the frame moves the focus to the button", function () {
                const { picker, frame, button } = setup()
                pointerDown(frame)
                expect(picker.shadowRoot!.activeElement).to.equal(button)
            })
        })

        describe("keyboard", function () {
            it("space toggles the popup", function () {
                const { button, popup } = setup()
                keyDown(button, " ")
                expect(isOpen(popup)).to.equal(true)
                keyDown(button, " ")
                expect(isOpen(popup)).to.equal(false)
            })

            it("escape closes the popup", function () {
                const { button, popup } = setup()
                keyDown(button, " ")
                expect(isOpen(popup)).to.equal(true)
                keyDown(button, "Escape")
                expect(isOpen(popup)).to.equal(false)
            })
        })
    })

    describe("DatePicker with PlainDateModel", function () {
        function setupPlain(value = "1969-07-20") {
            const model = new PlainDateModel(value)
            const picker = new DatePicker({ model })
            document.body.replaceChildren(picker)
            const root = picker.shadowRoot!
            const calendar = root.querySelector("tx-calendar")!.shadowRoot!
            return {
                model,
                label: root.querySelector<HTMLElement>(".tx-datepicker > span")!,
                frame: root.querySelector<HTMLElement>(".tx-datepicker")!,
                popup: root.querySelector<HTMLElement>(".tx-datepicker-popup")!,
                calendar,
                heading: calendar.querySelector<HTMLElement>(".tx-calendar-heading-text")!,
                day: (d: number) => calendar.querySelector<HTMLElement>(`[data-day="${d}"]`)!,
            }
        }

        it("displays the current date", function () {
            const { label } = setupPlain()
            expect(label.textContent).to.include("July 20, 1969")
        })

        it("updates the display when the model changes", function () {
            const { model, label } = setupPlain()
            model.add({ days: 1 })
            expect(label.textContent).to.include("July 21, 1969")
        })

        it("popup shows the month of the date and marks the selected day", function () {
            const { frame, popup, heading, calendar } = setupPlain()
            pointerUp(frame)
            expect(isOpen(popup)).to.equal(true)
            expect(heading.textContent).to.equal("July 1969")
            const selected = calendar.querySelectorAll(".tx-selected")
            expect(selected.length).to.equal(1)
            expect(selected[0].textContent).to.equal("20")
        })

        it("clicking a day sets the date and closes the popup", function () {
            const { model, frame, popup, day } = setupPlain()
            pointerUp(frame)
            day(22).click()
            expect(model.value.toString()).to.equal("1969-07-22")
            expect(isOpen(popup)).to.equal(false)
        })
    })

    describe("DatePicker keyboard in popup", function () {
        it("opening the popup focuses the calendar", function () {
            const { picker, frame } = setup()
            pointerUp(frame)
            expect(picker.shadowRoot!.activeElement?.tagName.toLowerCase()).to.equal("tx-calendar")
        })

        it("cursor keys in the popup move the caret, space sets the date and closes the popup", function () {
            const { model, picker, frame, popup } = setup()
            pointerUp(frame)
            const calendar = picker.shadowRoot!.querySelector("tx-calendar")!
            keyDown(calendar, "ArrowRight")
            expect(model.value.toPlainDate().toString()).to.equal("1969-07-20")
            keyDown(calendar, " ")
            expect(model.value.toPlainDate().toString()).to.equal("1969-07-21")
            expect(isOpen(popup)).to.equal(false)
        })

        it("enter in the popup sets the date and closes the popup", function () {
            const { model, picker, frame, popup } = setup()
            pointerUp(frame)
            const calendar = picker.shadowRoot!.querySelector("tx-calendar")!
            keyDown(calendar, "ArrowRight")
            keyDown(calendar, "Enter")
            expect(model.value.toPlainDate().toString()).to.equal("1969-07-21")
            expect(isOpen(popup)).to.equal(false)
        })

        it("escape in the popup closes it and focuses the button", function () {
            const { picker, frame, popup, button } = setup()
            pointerUp(frame)
            const calendar = picker.shadowRoot!.querySelector("tx-calendar")!
            keyDown(calendar, "Escape")
            expect(isOpen(popup)).to.equal(false)
            expect(picker.shadowRoot!.activeElement).to.equal(button)
        })
    })

    describe("DatePicker focus", function () {
        it("the popup closes when the focus leaves the picker", function () {
            const { frame, popup } = setup()
            pointerUp(frame)
            expect(isOpen(popup)).to.equal(true)
            const outside = document.createElement("input")
            document.body.append(outside)
            outside.focus()
            expect(isOpen(popup)).to.equal(false)
        })

        it("the popup stays open when the focus moves from the calendar to the button", function () {
            const { picker, frame, popup, button } = setup()
            pointerUp(frame)
            button.focus()
            expect(isOpen(popup)).to.equal(true)
            expect(picker.shadowRoot!.activeElement).to.equal(button)
        })
    })

    describe("DatePicker keyboard with closed popup", function () {
        it("ArrowRight changes the date right away", function () {
            const { model, button } = setup()
            keyDown(button, "ArrowRight")
            expect(model.value.toPlainDate().toString()).to.equal("1969-07-21")
        })

        it("ArrowDown and ArrowUp change the date by a week", function () {
            const { model, button } = setup()
            keyDown(button, "ArrowDown")
            expect(model.value.toPlainDate().toString()).to.equal("1969-07-27")
            keyDown(button, "ArrowUp")
            keyDown(button, "ArrowUp")
            expect(model.value.toPlainDate().toString()).to.equal("1969-07-13")
        })

        it("PageDown keeps the position in the grid of the month", function () {
            const { model, button } = setup()
            keyDown(button, "PageDown")
            expect(model.value.toPlainDate().toString()).to.equal("1969-08-17")
        })

        it("the label shows the date after a key", function () {
            const { label, button } = setup()
            keyDown(button, "ArrowRight")
            expect(label.textContent).to.include("July 21, 1969")
        })

        it("with the popup open the keys move the caret, not the date", function () {
            const { model, frame, picker } = setup()
            pointerUp(frame)
            const calendar = picker.shadowRoot!.querySelector("tx-calendar")!
            keyDown(calendar, "ArrowRight")
            expect(model.value.toPlainDate().toString()).to.equal("1969-07-20")
        })

        it("other keys do not change the date", function () {
            const { model, button } = setup()
            keyDown(button, "a")
            expect(model.value.toPlainDate().toString()).to.equal("1969-07-20")
        })
    })

    describe("DatePicker wheel", function () {
        function wheel(element: Element, deltaY: number) {
            const ev = new WheelEvent("wheel", { deltaY, bubbles: true, composed: true, cancelable: true })
            element.dispatchEvent(ev)
            return ev
        }

        it("scrolling up moves back one day", function () {
            const { model, button } = setup()
            const ev = wheel(button, -1)
            expect(model.value.toPlainDate().toString()).to.equal("1969-07-19")
            expect(ev.defaultPrevented).to.equal(true)
        })

        it("scrolling down moves forward one day", function () {
            const { model, button } = setup()
            wheel(button, 1)
            expect(model.value.toPlainDate().toString()).to.equal("1969-07-21")
        })

        it("the date label follows the wheel", function () {
            const { label, button } = setup()
            wheel(button, 1)
            expect(label.textContent).to.include("July 21, 1969")
        })

        it("with the popup open the wheel does not change the date", function () {
            const { model, frame, picker } = setup()
            pointerUp(frame)
            const calendar = picker.shadowRoot!.querySelector("tx-calendar")!
            const ev = wheel(calendar, 1)
            expect(model.value.toPlainDate().toString()).to.equal("1969-07-20")
            expect(ev.defaultPrevented).to.equal(false)
        })
    })

    describe("popup window focus", function () {
        it("the popup closes when the browser loses the focus", function () {
            const { frame, popup } = setup()
            pointerUp(frame)
            expect(isOpen(popup)).to.equal(true)
            window.dispatchEvent(new Event("blur"))
            expect(isOpen(popup)).to.equal(false)
        })
    })
    describe("DatePicker special values", function () {
        it("unknown shows the special style on the frame", function () {
            const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
            model.value = VALUE_UNKNOWN
            const picker = new DatePicker({ model })
            document.body.replaceChildren(picker)
            const frame = picker.shadowRoot!.querySelector<HTMLElement>(".tx-datepicker")!
            expect(frame.classList.contains("tx-unknown")).to.equal(true)
        })

        it("loading shows the special style and the popup does not open", function () {
            const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
            model.value = VALUE_LOADING
            const picker = new DatePicker({ model })
            document.body.replaceChildren(picker)
            const frame = picker.shadowRoot!.querySelector<HTMLElement>(".tx-datepicker")!
            const popup = picker.shadowRoot!.querySelector<HTMLElement>(".tx-datepicker-popup")!
            expect(frame.classList.contains("tx-loading")).to.equal(true)
            pointerUp(frame)
            expect(isOpen(popup)).to.equal(false)
        })
    })

})
