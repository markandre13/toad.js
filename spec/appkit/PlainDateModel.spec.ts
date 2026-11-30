import { PlainDateModel } from "@toad/appkit/PlainDateModel"
import { VALUE_UNKNOWN } from "@toad/appkit/ValueModel"
import { getUrlHashValue, setUrlHashValue } from "@toad/util/urlHash"
import { afterEach, describe, expect, it } from "vitest"
import { Temporal } from "temporal-polyfill"

let keySequence = 0

/**
 * fragment keys may only be used by one model per page, so every test needs its own key
 */
function uniqueKey(prefix: string): string {
    return `${prefix}${++keySequence}`
}

describe("PlainDateModel", () => {
    afterEach(() => {
        history.replaceState(null, "", location.pathname + location.search)
    })

    describe("constructor", () => {
        it("PlainDateModel(date: undefined)", () => {
            const today = Temporal.Now.plainDateISO()
            const model = new PlainDateModel(undefined)

            expect(model.value.dayOfYear).to.equal(today.dayOfYear)
            expect(model.value.year).to.equal(today.year)
            expect(model.label).toEqual(undefined)
        })
        it("PlainDateModel(date: Temporal.PlainDate)", () => {
            const today = Temporal.Now.plainDateISO()
            const model = new PlainDateModel(today)

            expect(model.value.dayOfYear).to.equal(today.dayOfYear)
            expect(model.value.year).to.equal(today.year)
            expect(model.label).toEqual(undefined)
        })
        it("PlainDateModel(date: Temporal.PlainDateLike)", () => {
            const today = Temporal.PlainDate.from({ year: 1969, month: 7, day: 29 })
            const model = new PlainDateModel({ year: 1969, month: 7, day: 29 })

            expect(model.value.dayOfYear).to.equal(today.dayOfYear)
            expect(model.value.year).to.equal(today.year)
            expect(model.label).toEqual(undefined)
        })
        it("PlainDateModel(date: string)", () => {
            const model = new PlainDateModel("1969-07-20")

            expect(model.value.year).to.equal(1969)
            expect(model.value.month).to.equal(7)
            expect(model.value.day).to.equal(20)
        })
        it("PlainDateModel(plaindate, option)", () => {
            const today = Temporal.Now.plainDateISO()
            const model = new PlainDateModel(today, { label: "LABEL" })

            expect(model.value.dayOfYear).to.equal(today.dayOfYear)
            expect(model.value.year).to.equal(today.year)
            expect(model.label).toEqual("LABEL")
        })
        describe("PlainDateModel(plaindate, {fragment: ...})", () => {
            it("when url fragment exists, use it as the initial value", () => {
                const key = uniqueKey("pdm")
                const liftOff = Temporal.PlainDate.from("1969-07-16")
                const moonLanding = Temporal.PlainDate.from("1969-07-20")
                setUrlHashValue(key, moonLanding.toString(), false)

                const model = new PlainDateModel(liftOff, { fragment: key })

                expect(model.value.year).to.equal(moonLanding.year)
                expect(model.value.dayOfYear).to.equal(moonLanding.dayOfYear)
            })
            it("when url fragment does not exist, use provided value as the initial value", () => {
                const key = uniqueKey("pdm")
                const liftOff = Temporal.PlainDate.from("1969-07-16")

                const model = new PlainDateModel(liftOff, { fragment: key })

                expect(model.value.year).to.equal(liftOff.year)
                expect(model.value.dayOfYear).to.equal(liftOff.dayOfYear)
            })
            it("when model changes, url fragment changes", () => {
                const key = uniqueKey("pdm")
                const liftOff = Temporal.PlainDate.from("1969-07-16")
                const moonLanding = Temporal.PlainDate.from("1969-07-20")

                const model = new PlainDateModel(liftOff, { fragment: key })

                expect(getUrlHashValue(key)).to.equal("1969-07-16")
                expect(model.value.year).to.equal(liftOff.year)
                expect(model.value.dayOfYear).to.equal(liftOff.dayOfYear)

                model.value = moonLanding

                expect(getUrlHashValue(key)).to.equal("1969-07-20")
                expect(model.value.year).to.equal(moonLanding.year)
                expect(model.value.dayOfYear).to.equal(moonLanding.dayOfYear)
            })
        })
    })

    describe("PlainDateModel(plaindate, {local: ...})", () => {
        it("persists the value as an ISO date string on set", () => {
            const key = uniqueKey("pdmlocal")
            const model = new PlainDateModel("1969-07-16", { local: key })
            model.value = Temporal.PlainDate.from("1969-07-20")
            expect(localStorage.getItem(key)).to.equal("1969-07-20")
        })
        it("persists the initial value when nothing is stored", () => {
            const key = uniqueKey("pdmlocal")
            new PlainDateModel("1969-07-16", { local: key })
            expect(localStorage.getItem(key)).to.equal("1969-07-16")
        })
        it("restores the value from local storage on construction", () => {
            const key = uniqueKey("pdmlocal")
            localStorage.setItem(key, "1969-07-20")
            const model = new PlainDateModel("1969-07-16", { local: key })
            expect(model.value.toString()).to.equal("1969-07-20")
        })
        it("keeps the provided value when the stored value is invalid", () => {
            const key = uniqueKey("pdmlocal")
            localStorage.setItem(key, "not a date")
            const model = new PlainDateModel("1969-07-16", { local: key })
            expect(model.value.toString()).to.equal("1969-07-16")
        })
        it("does not persist a special value", () => {
            const key = uniqueKey("pdmlocal")
            const model = new PlainDateModel("1969-07-16", { local: key })
            model.value = Temporal.PlainDate.from("1969-07-20")
            model.value = VALUE_UNKNOWN
            expect(localStorage.getItem(key)).to.equal("1969-07-20")
        })
    })

    describe("methods", () => {
        it("add() changes the date", () => {
            const model = new PlainDateModel("1969-07-16")
            model.add({ days: 4 })
            expect(model.value.toString()).to.equal("1969-07-20")
        })
        it("subtract() changes the date", () => {
            const model = new PlainDateModel("1969-07-20")
            model.subtract("P4D")
            expect(model.value.toString()).to.equal("1969-07-16")
        })
        it("set() changes the given fields", () => {
            const model = new PlainDateModel("1969-07-16")
            model.set({ day: 20 })
            expect(model.value.toString()).to.equal("1969-07-20")
        })
        it("exposes year, month, day, dayOfWeek and daysInMonth", () => {
            const model = new PlainDateModel("1969-07-20")
            expect(model.year).to.equal(1969)
            expect(model.month).to.equal(7)
            expect(model.day).to.equal(20)
            expect(model.dayOfWeek).to.equal(7)
            expect(model.daysInMonth).to.equal(31)
        })
    })
})
