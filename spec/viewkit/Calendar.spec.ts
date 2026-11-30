import { VALUE_LOADING, VALUE_UNKNOWN } from "@toad/appkit/ValueModel"
import { PlainDateModel } from "@toad/appkit/PlainDateModel"
import { ZonedDateTimeModel } from "@toad/appkit/ZonedDateTimeModel"
import { Calendar } from "@toad/viewkit/Calendar"
import { expect } from "chai"
import { afterEach, describe, it } from "vitest"
import { Temporal } from "temporal-polyfill"

function mount(model: PlainDateModel | ZonedDateTimeModel) {
    const calendar = new Calendar({ model })
    document.body.replaceChildren(calendar)
    return calendar
}

function setup(model: PlainDateModel | ZonedDateTimeModel) {
    return mount(model)
}

function press(calendar: Calendar, key: string) {
    const ev = new KeyboardEvent("keydown", { key, bubbles: true, composed: true, cancelable: true })
    calendar.dispatchEvent(ev)
    return ev
}

function caretDay(calendar: Calendar): HTMLElement | undefined {
    return calendar.shadowRoot!.querySelector<HTMLElement>("td > span.tx-caret") ?? undefined
}

function caretDate(calendar: Calendar): string {
    const day = caretDay(calendar)!
    return `${day.dataset.year}-${day.dataset.month!.padStart(2, "0")}-${day.dataset.day!.padStart(2, "0")}`
}

function caretRing(calendar: Calendar): string {
    return getComputedStyle(caretDay(calendar)!).outlineColor
}

describe("view", function () {
    afterEach(() => {
        document.body.replaceChildren()
    })

    describe("Calendar caret", function () {
        it("the caret starts on the model's day", function () {
            const calendar = mount(new PlainDateModel("1969-07-20"))
            expect(caretDate(calendar)).to.equal("1969-07-20")
        })

        it("the caret is only visible while the calendar has the focus", function () {
            const calendar = setup(new PlainDateModel("1969-07-20"))
            const unfocused = caretRing(calendar)
            calendar.focus()
            expect(caretRing(calendar)).to.not.equal(unfocused)
            calendar.blur()
            expect(caretRing(calendar)).to.equal(unfocused)
        })

        it("the calendar itself shows no outline when it has the focus", function () {
            const calendar = setup(new PlainDateModel("1969-07-20"))
            calendar.focus()
            expect(getComputedStyle(calendar).outlineStyle).to.equal("none")
        })
    })

    describe("Calendar focus", function () {
        it("losing the focus moves the caret back to the model's day", function () {
            const calendar = mount(new PlainDateModel("1969-07-20"))
            calendar.focus()
            press(calendar, "PageDown")
            expect(caretDate(calendar)).to.equal("1969-08-17")
            calendar.blur()
            expect(caretDate(calendar)).to.equal("1969-07-20")
        })

        it("losing the focus moves the displayed month back to the model's month", function () {
            const calendar = mount(new PlainDateModel("1969-07-20"))
            calendar.focus()
            press(calendar, "PageDown")
            calendar.blur()
            const heading = calendar.shadowRoot!.querySelector(".tx-calendar-heading-text")!
            expect(heading.textContent).to.equal("July 1969")
        })

        it("the caret stays where it is when the model's day is still visible", function () {
            const calendar = mount(new PlainDateModel("1969-07-20"))
            calendar.focus()
            press(calendar, "ArrowRight")
            calendar.blur()
            expect(caretDate(calendar)).to.equal("1969-07-21")
        })

        it("the caret is on the model's day when the focus comes back and the model's day was not visible", function () {
            const calendar = mount(new PlainDateModel("1969-07-20"))
            calendar.focus()
            press(calendar, "PageDown")
            calendar.blur()
            calendar.focus()
            expect(caretDate(calendar)).to.equal("1969-07-20")
        })

        it("moving the focus to a month button keeps the caret and the month", function () {
            const calendar = mount(new PlainDateModel("1969-07-20"))
            calendar.focus()
            press(calendar, "PageDown")
            const next = calendar.shadowRoot!.querySelector<HTMLButtonElement>('[aria-label="next month"]')!
            next.focus()
            expect(caretDate(calendar)).to.equal("1969-08-17")
        })
    })

    describe("Calendar tab order", function () {
        it("the calendar is the only tab stop", function () {
            const calendar = mount(new PlainDateModel("1969-07-20"))
            const buttons = calendar.shadowRoot!.querySelectorAll("button")
            expect(buttons.length).to.equal(2)
            for (const b of buttons) {
                expect(b.tabIndex).to.equal(-1)
            }
            expect(calendar.tabIndex).to.equal(0)
        })
    })

    describe("Calendar keyboard", function () {
        it("ArrowDown moves the caret forward by a week, the model stays unchanged", function () {
            const model = new PlainDateModel("1969-07-20")
            const calendar = setup(model)
            const start = caretDate(calendar)
            press(calendar, "ArrowDown")
            expect(caretDate(calendar)).to.equal(Temporal.PlainDate.from(start).add({ weeks: 1 }).toString())
            expect(model.value.toString()).to.equal("1969-07-20")
        })

        it("ArrowUp moves the caret backward by a week", function () {
            const calendar = setup(new PlainDateModel("1969-07-20"))
            const start = caretDate(calendar)
            press(calendar, "ArrowUp")
            expect(caretDate(calendar)).to.equal(Temporal.PlainDate.from(start).add({ weeks: -1 }).toString())
        })

        it("ArrowRight and ArrowLeft move the caret by a day", function () {
            const calendar = setup(new PlainDateModel("1969-07-20"))
            const start = Temporal.PlainDate.from(caretDate(calendar))
            press(calendar, "ArrowRight")
            expect(caretDate(calendar)).to.equal(start.add({ days: 1 }).toString())
            press(calendar, "ArrowLeft")
            press(calendar, "ArrowLeft")
            expect(caretDate(calendar)).to.equal(start.add({ days: -1 }).toString())
        })

        it("PageDown and PageUp keep the caret at the same position in the grid", function () {
            const calendar = setup(new PlainDateModel("1969-07-20"))
            press(calendar, "PageDown")
            expect(caretDate(calendar)).to.equal("1969-08-17")
            press(calendar, "PageUp")
            expect(caretDate(calendar)).to.equal("1969-07-20")
            press(calendar, "PageUp")
            expect(caretDate(calendar)).to.equal("1969-06-22")
        })

        it("the month shown follows the caret", function () {
            const calendar = setup(new PlainDateModel("1969-07-20"))
            press(calendar, "PageDown")
            const heading = calendar.shadowRoot!.querySelector(".tx-calendar-heading-text")!
            const caret = Temporal.PlainDate.from(caretDate(calendar))
            expect(heading.textContent).to.equal(`${caret.toLocaleString(undefined, { month: "long" })} ${caret.year}`)
        })

        it("PageDown keeps the position in the grid when the next month is shorter", function () {
            const calendar = setup(new PlainDateModel("1970-01-31"))
            press(calendar, "PageDown")
            expect(caretDate(calendar)).to.equal("1970-03-07")
        })

        it("PageUp keeps the position in the grid when the previous month is shorter", function () {
            const calendar = setup(new PlainDateModel("1970-03-31"))
            press(calendar, "PageUp")
            expect(caretDate(calendar)).to.equal("1970-03-03")
        })

        it("space sets the model to the caret's day", function () {
            const model = new PlainDateModel("1969-07-20")
            const calendar = setup(model)
            press(calendar, "ArrowDown")
            const caret = caretDate(calendar)
            press(calendar, " ")
            expect(model.value.toString()).to.equal(caret)
        })

        it("enter sets the model to the caret's day", function () {
            const model = new PlainDateModel("1969-07-20")
            const calendar = setup(model)
            press(calendar, "ArrowRight")
            const caret = caretDate(calendar)
            press(calendar, "Enter")
            expect(model.value.toString()).to.equal(caret)
        })

        it("space keeps the time of a ZonedDateTimeModel", function () {
            const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
            const calendar = setup(model)
            press(calendar, "ArrowRight")
            press(calendar, " ")
            expect(model.value.toPlainDate().toString()).to.equal(caretDate(calendar))
            expect(model.value.hour).to.equal(20)
        })

        it("a model change moves the caret to the model's day", function () {
            const model = new PlainDateModel("1969-07-20")
            const calendar = setup(model)
            model.value = Temporal.PlainDate.from("1969-08-03")
            expect(caretDate(calendar)).to.equal("1969-08-03")
        })

        it("clicking a day sets the model and moves the caret there", function () {
            const model = new PlainDateModel("1969-07-20")
            const calendar = setup(model)
            const day = calendar.shadowRoot!.querySelector<HTMLElement>('[data-day="22"]')!
            day.click()
            expect(model.value.toString()).to.equal("1969-07-22")
            expect(caretDate(calendar)).to.equal("1969-07-22")
        })

        it("prevents the default action of handled keys", function () {
            const calendar = setup(new PlainDateModel("1969-07-20"))
            expect(press(calendar, "ArrowDown").defaultPrevented).to.equal(true)
            expect(press(calendar, " ").defaultPrevented).to.equal(true)
        })

        it("ignores other keys", function () {
            const calendar = setup(new PlainDateModel("1969-07-20"))
            const start = caretDate(calendar)
            const ev = press(calendar, "a")
            expect(caretDate(calendar)).to.equal(start)
            expect(ev.defaultPrevented).to.equal(false)
        })
    })

    describe("Calendar heading", function () {
        function wheel(element: Element, deltaY: number) {
            const ev = new WheelEvent("wheel", { deltaY, bubbles: true, composed: true, cancelable: true })
            element.dispatchEvent(ev)
            return ev
        }
        function heading(calendar: Calendar) {
            return calendar.shadowRoot!.querySelector(".tx-calendar-heading-text")!.textContent
        }
        function monthOf(calendar: Calendar) {
            return calendar.shadowRoot!.querySelector<HTMLElement>(".tx-calendar-heading-text > span")!
        }
        function yearOf(calendar: Calendar) {
            return calendar.shadowRoot!.querySelectorAll<HTMLElement>(".tx-calendar-heading-text > span")[1]
        }

        it("the wheel up over the month moves back a month", function () {
            const calendar = mount(new PlainDateModel("1969-07-20"))
            wheel(monthOf(calendar), -1)
            expect(heading(calendar)).to.equal("June 1969")
        })

        it("the wheel down over the month moves forward a month", function () {
            const calendar = mount(new PlainDateModel("1969-07-20"))
            const ev = wheel(monthOf(calendar), 1)
            expect(heading(calendar)).to.equal("August 1969")
            expect(ev.defaultPrevented).to.equal(true)
        })

        it("the wheel over the year moves a year back and forward", function () {
            const calendar = mount(new PlainDateModel("1969-07-20"))
            wheel(yearOf(calendar), -1)
            expect(heading(calendar)).to.equal("July 1968")
            wheel(yearOf(calendar), 1)
            wheel(yearOf(calendar), 1)
            expect(heading(calendar)).to.equal("July 1970")
        })

        it("the wheel does not change the caret or the model", function () {
            const model = new PlainDateModel("1969-07-20")
            const calendar = mount(model)
            wheel(monthOf(calendar), 1)
            wheel(monthOf(calendar), -1)
            expect(caretDate(calendar)).to.equal("1969-07-20")
            expect(model.value.toString()).to.equal("1969-07-20")
        })

        it("a double click on the month shows the current month", function () {
            const calendar = mount(new PlainDateModel("1969-07-20"))
            monthOf(calendar).dispatchEvent(new MouseEvent("dblclick", { bubbles: true, composed: true }))
            const today = Temporal.Now.plainDateISO()
            expect(heading(calendar)).to.equal(`${today.toLocaleString(undefined, { month: "long" })} ${today.year}`)
        })

        it("a double click on the year shows the current month", function () {
            const calendar = mount(new PlainDateModel("1969-07-20"))
            yearOf(calendar).dispatchEvent(new MouseEvent("dblclick", { bubbles: true, composed: true }))
            const today = Temporal.Now.plainDateISO()
            expect(heading(calendar)).to.equal(`${today.toLocaleString(undefined, { month: "long" })} ${today.year}`)
        })
    })
    describe("Calendar special values", function () {
        it("unknown fills the circle of today and the model can be set", function () {
            const model = new PlainDateModel(Temporal.Now.plainDateISO())
            model.value = VALUE_UNKNOWN
            const calendar = mount(model)
            const today = calendar.shadowRoot!.querySelector("td > span.tx-today")!
            expect(today.classList.contains("tx-unknown")).to.equal(true)
            expect(calendar.shadowRoot!.querySelector("table")!.classList.contains("tx-unknown")).to.equal(false)
            press(calendar, " ")
            expect(model.value?.toString()).to.equal(caretDate(calendar))
        })

        it("loading fills the circle of today and a day cannot be picked", function () {
            const model = new PlainDateModel(Temporal.Now.plainDateISO())
            model.value = VALUE_LOADING
            const calendar = mount(model)
            const today = calendar.shadowRoot!.querySelector("td > span.tx-today")!
            expect(today.classList.contains("tx-loading")).to.equal(true)
            press(calendar, " ")
            expect(model.isLoading()).to.equal(true)
        })

        it("the other days do not show the special style", function () {
            const model = new PlainDateModel(Temporal.Now.plainDateISO())
            model.value = VALUE_UNKNOWN
            const calendar = mount(model)
            const others = calendar.shadowRoot!.querySelectorAll("td > span:not(.tx-today)")
            for (const day of others) {
                expect(day.classList.contains("tx-unknown")).to.equal(false)
            }
        })
    })

})
