import { PlainDateModel } from "@toad/appkit/PlainDateModel"
import { ZonedDateTimeModel } from "@toad/appkit/ZonedDateTimeModel"
import { Calendar } from "@toad/viewkit/Calendar"
import { expect } from "chai"
import { afterEach, describe, it } from "vitest"
import { Temporal } from "temporal-polyfill"

function setup(model: PlainDateModel | ZonedDateTimeModel) {
    const calendar = new Calendar({ model })
    document.body.replaceChildren(calendar)
    return calendar
}

function press(calendar: Calendar, key: string) {
    const ev = new KeyboardEvent("keydown", { key, bubbles: true, composed: true, cancelable: true })
    calendar.dispatchEvent(ev)
    return ev
}

describe("view", function () {
    afterEach(() => {
        document.body.replaceChildren()
    })

    describe("Calendar keyboard", function () {
        it("ArrowDown moves the day forward by a week", function () {
            const model = new PlainDateModel("1969-07-20")
            press(setup(model), "ArrowDown")
            expect(model.value.toString()).to.equal("1969-07-27")
        })

        it("ArrowUp moves the day backward by a week", function () {
            const model = new PlainDateModel("1969-07-20")
            press(setup(model), "ArrowUp")
            expect(model.value.toString()).to.equal("1969-07-13")
        })

        it("ArrowRight moves the day forward by a day", function () {
            const model = new PlainDateModel("1969-07-31")
            press(setup(model), "ArrowRight")
            expect(model.value.toString()).to.equal("1969-08-01")
        })

        it("ArrowLeft moves the day backward by a day", function () {
            const model = new PlainDateModel("1969-08-01")
            press(setup(model), "ArrowLeft")
            expect(model.value.toString()).to.equal("1969-07-31")
        })

        it("PageDown moves the day forward by a month", function () {
            const model = new PlainDateModel("1969-07-20")
            press(setup(model), "PageDown")
            expect(model.value.toString()).to.equal("1969-08-20")
        })

        it("PageUp moves the day backward by a month", function () {
            const model = new PlainDateModel("1969-07-20")
            press(setup(model), "PageUp")
            expect(model.value.toString()).to.equal("1969-06-20")
        })

        it("PageDown uses the last day when the next month is shorter", function () {
            const model = new PlainDateModel("1970-01-31")
            press(setup(model), "PageDown")
            expect(model.value.toString()).to.equal("1970-02-28")
        })

        it("PageUp uses the last day when the previous month is shorter", function () {
            const model = new PlainDateModel("1970-03-31")
            press(setup(model), "PageUp")
            expect(model.value.toString()).to.equal("1970-02-28")
        })

        it("moves across the year boundary", function () {
            const model = new PlainDateModel("1969-12-30")
            press(setup(model), "ArrowDown")
            expect(model.value.toString()).to.equal("1970-01-06")
        })

        it("keeps the time of a ZonedDateTimeModel", function () {
            const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
            press(setup(model), "ArrowRight")
            expect(model.value.toString()).to.equal("1969-07-21T20:17:40-04:00[America/New_York]")
        })

        it("the displayed month follows the day", function () {
            const model = new PlainDateModel("1969-07-31")
            const calendar = setup(model)
            press(calendar, "PageDown")
            const heading = calendar.shadowRoot!.querySelector(".tx-calendar-heading-text")!
            expect(heading.textContent).to.equal("August 1969")
        })

        it("prevents the default action of handled keys", function () {
            const model = new PlainDateModel("1969-07-20")
            const ev = press(setup(model), "ArrowDown")
            expect(ev.defaultPrevented).to.equal(true)
        })

        it("ignores other keys", function () {
            const model = new PlainDateModel("1969-07-20")
            const ev = press(setup(model), "a")
            expect(model.value.toString()).to.equal("1969-07-20")
            expect(ev.defaultPrevented).to.equal(false)
        })
    })
})
