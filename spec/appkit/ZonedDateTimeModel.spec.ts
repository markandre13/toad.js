import { ZonedDateTimeModel } from "@toad/appkit/ZonedDateTimeModel"
import { VALUE_LOADING, VALUE_UNKNOWN } from "@toad/appkit/ValueModel"
import { effect } from "@toad/reactive/Computed"
import { getUrlHashValue, setUrlHashValue } from "@toad/util/urlHash"
import { afterEach, describe, expect, it } from "vitest"
import { Temporal } from "temporal-polyfill"

let keySequence = 0

/**
 * local and fragment keys may only be used by one model per page, so every test needs its own key
 */
function uniqueKey(prefix: string): string {
    return `${prefix}${++keySequence}`
}

describe("ZonedDateTimeModel", () => {
    afterEach(() => {
        history.replaceState(null, "", location.pathname + location.search)
    })

    describe("constructor", () => {
        it("ZonedDateTimeModel()", () => {
            const today = Temporal.Now.zonedDateTimeISO()
            const model = new ZonedDateTimeModel()
            expect(model.value.dayOfYear).to.equal(today.dayOfYear)
            expect(model.value.year).to.equal(today.year)
            expect(model.label).toEqual(undefined)
        })
        it("ZonedDateTimeModel(options)", () => {
            const today = Temporal.Now.zonedDateTimeISO()
            const model = new ZonedDateTimeModel({ label: "LABEL" })
            expect(model.value.dayOfYear).to.equal(today.dayOfYear)
            expect(model.value.year).to.equal(today.year)
            expect(model.label).toEqual("LABEL")
        })
        it("ZonedDateTimeModel(ZonedDateTime, options)", () => {
            const yesterday = Temporal.Now.zonedDateTimeISO().subtract({ days: 1 })
            const model = new ZonedDateTimeModel(yesterday, { label: "LABEL" })
            expect(model.value.dayOfYear).to.equal(yesterday.dayOfYear)
            expect(model.value.year).to.equal(yesterday.year)
            expect(model.label).toEqual("LABEL")
        })
        it("ZonedDateTimeModel(ZonedDateTimeLike, options)", () => {
            const timeDef: Temporal.ZonedDateTimeLike = { day: 17, month: 7, year: 1969, timeZone: "America/New_York" }
            const date = Temporal.ZonedDateTime.from(timeDef)
            const model = new ZonedDateTimeModel(timeDef, { label: "LABEL" })
            expect(model.value.dayOfYear).to.equal(date.dayOfYear)
            expect(model.value.year).to.equal(date.year)
            expect(model.label).toEqual("LABEL")
        })
        it("ZonedDateTimeModel(ZonedDateTimeModel)", () => {
            const original = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
            const copy = new ZonedDateTimeModel(original)
            expect(copy.value.equals(original.value)).to.equal(true)
        })
    })

    it("ZonedDateTimeModel's value is observable", () => {
        const today = Temporal.Now.zonedDateTimeISO()
        const yesterday = today.subtract({ days: 1 })
        const model = new ZonedDateTimeModel(today)
        let value: any
        effect(() => { value = model.value })

        model.subtract({ days: 1 })

        expect(value.dayOfYear).to.equal(yesterday.dayOfYear)
        expect(value.year).to.equal(yesterday.year)
    })

    describe("constructor types", () => {
        it("accepts a string in ISO format with time zone", () => {
            const model = new ZonedDateTimeModel("1969-07-20T20:17:40[America/New_York]")
            expect(model.value.toString()).to.equal("1969-07-20T20:17:40-04:00[America/New_York]")
        })
        it("accepts a string together with options", () => {
            const model = new ZonedDateTimeModel("1969-07-20T20:17:40[America/New_York]", { label: "landing" })
            expect(model.value.year).to.equal(1969)
            expect(model.label).to.equal("landing")
        })
        it("accepts a Temporal.ZonedDateTime", () => {
            const zdt = Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]")
            expect(new ZonedDateTimeModel(zdt).value.toString()).to.equal(zdt.toString())
        })
        it("accepts a Temporal.ZonedDateTimeLike object", () => {
            const model = new ZonedDateTimeModel({ year: 1969, month: 7, day: 20, hour: 20, minute: 17, timeZone: "America/New_York" })
            expect(model.value.hour).to.equal(20)
        })
        it("accepts another ZonedDateTimeModel", () => {
            const other = new ZonedDateTimeModel("1969-07-20T20:17:40[America/New_York]")
            expect(new ZonedDateTimeModel(other).value.toString()).to.equal(other.value.toString())
        })
        it("accepts options only and uses now", () => {
            const model = new ZonedDateTimeModel({ label: "now" })
            expect(model.label).to.equal("now")
            expect(model.value.year).to.equal(Temporal.Now.zonedDateTimeISO().year)
        })
        it("accepts undefined and uses now", () => {
            expect(new ZonedDateTimeModel().value.year).to.equal(Temporal.Now.zonedDateTimeISO().year)
        })
        it("accepts VALUE_UNKNOWN and VALUE_LOADING", () => {
            expect(new ZonedDateTimeModel(VALUE_UNKNOWN).isUnknown()).to.be.true
            expect(new ZonedDateTimeModel(VALUE_LOADING).isLoading()).to.be.true
        })
        it("accepts VALUE_UNKNOWN as the first argument and options as the second", () => {
            const model = new ZonedDateTimeModel(VALUE_UNKNOWN, { description: "pending" })
            expect(model.isUnknown()).to.be.true
            expect(model.description).to.equal("pending")
        })
        it("a copy of a model with a special value has the same special value", () => {
            expect(new ZonedDateTimeModel(new ZonedDateTimeModel(VALUE_UNKNOWN)).isUnknown()).to.be.true
            expect(new ZonedDateTimeModel(new ZonedDateTimeModel(VALUE_LOADING)).isLoading()).to.be.true
        })
        it("throws for a string that is not a date", () => {
            expect(() => new ZonedDateTimeModel("not a date")).to.throw()
        })
    })

    describe("special values: methods and getters", () => {
        it("add(), subtract() and set() do nothing while the value is VALUE_UNKNOWN", () => {
            const model = new ZonedDateTimeModel(VALUE_UNKNOWN)
            model.add({ hours: 1 })
            model.subtract({ hours: 1 })
            model.set({ hour: 1 })
            expect(model.isUnknown()).to.be.true
            expect(model.value).to.be.undefined
        })
        it("the hour and minute setters do nothing while the value is VALUE_LOADING", () => {
            const model = new ZonedDateTimeModel(VALUE_LOADING)
            model.hour = 3
            model.minute = 4
            expect(model.isLoading()).to.be.true
            expect(model.value).to.be.undefined
        })
        it("the getters return undefined while the value is special", () => {
            const model = new ZonedDateTimeModel(VALUE_UNKNOWN)
            expect(model.year).to.be.undefined
            expect(model.month).to.be.undefined
            expect(model.day).to.be.undefined
            expect(model.dayOfWeek).to.be.undefined
            expect(model.daysInMonth).to.be.undefined
            expect(model.hour).to.be.undefined
            expect(model.minute).to.be.undefined
        })
        it("toLocaleString() and toJSON() return undefined while the value is special", () => {
            const model = new ZonedDateTimeModel(VALUE_UNKNOWN)
            expect(model.toLocaleString("en-US")).to.be.undefined
            expect(model.toJSON()).to.be.undefined
        })
        it("compare() returns NaN when either model has a special value", () => {
            const known = new ZonedDateTimeModel("1969-07-20T20:17:40[America/New_York]")
            const unknown = new ZonedDateTimeModel(VALUE_UNKNOWN)
            expect(unknown.compare(known)).to.be.NaN
            expect(known.compare(unknown)).to.be.NaN
        })
        it("compare() works for two known values", () => {
            const a = new ZonedDateTimeModel("1969-07-20T20:17:40[America/New_York]")
            const b = new ZonedDateTimeModel("1969-07-16T13:32:00[America/New_York]")
            expect(a.compare(b)).to.be.greaterThan(0)
            expect(b.compare(a)).to.be.lessThan(0)
        })
        it("methods work again once the value is a date", () => {
            const model = new ZonedDateTimeModel(VALUE_UNKNOWN)
            model.value = Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]")
            model.add({ hours: 1 })
            expect(model.hour).to.equal(21)
        })
    })

    describe("special values", () => {
        it("ZonedDateTimeModel(VALUE_UNKNOWN) is unknown", () => {
            const model = new ZonedDateTimeModel(VALUE_UNKNOWN)
            expect(model.isUnknown()).to.be.true
            expect(model.value).to.be.undefined
        })
        it("ZonedDateTimeModel(VALUE_LOADING) is loading", () => {
            const model = new ZonedDateTimeModel(VALUE_LOADING)
            expect(model.isLoading()).to.be.true
            expect(model.value).to.be.undefined
        })
        it("ZonedDateTimeModel(VALUE_LOADING, options) keeps the options", () => {
            const model = new ZonedDateTimeModel(VALUE_LOADING, { label: "time" })
            expect(model.isLoading()).to.be.true
            expect(model.label).to.equal("time")
        })
        it("a special value can be replaced by a date", () => {
            const model = new ZonedDateTimeModel(VALUE_UNKNOWN)
            model.value = Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]")
            expect(model.isUnknown()).to.be.false
            expect(model.value.toString()).to.equal("1969-07-20T20:17:40-04:00[America/New_York]")
        })
    })

    describe("methods", () => {
        it("add() changes the value", () => {
            const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-16T13:32:00[America/New_York]"))
            model.add({ days: 4 })
            expect(model.value.toPlainDate().toString()).to.equal("1969-07-20")
        })
        it("subtract() changes the value", () => {
            const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
            model.subtract("P4D")
            expect(model.value.toPlainDate().toString()).to.equal("1969-07-16")
        })
        it("set() changes the given fields", () => {
            const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-16T13:32:00[America/New_York]"))
            model.set({ day: 20 })
            expect(model.value.toPlainDate().toString()).to.equal("1969-07-20")
        })
        it("hour and minute can be read and set", () => {
            const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
            expect(model.hour).to.equal(20)
            expect(model.minute).to.equal(17)
            model.hour = 21
            model.minute = 56
            expect(model.value.hour).to.equal(21)
            expect(model.value.minute).to.equal(56)
        })
        it("compare() orders two models", () => {
            const a = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-16T13:32:00[America/New_York]"))
            const b = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
            expect(a.compare(b)).to.equal(-1)
            expect(b.compare(a)).to.equal(1)
            expect(a.compare(a)).to.equal(0)
        })
        it("exposes year, month, day, dayOfWeek and daysInMonth", () => {
            const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
            expect(model.year).to.equal(1969)
            expect(model.month).to.equal(7)
            expect(model.day).to.equal(20)
            expect(model.dayOfWeek).to.equal(7)
            expect(model.daysInMonth).to.equal(31)
        })
    })

    // convert to YYYY-MM-DDTHH:mm:ss.sssZ
    // Z means 'zero offset', indicating the timezone is UTC
    it("ZonedDateTimeModel.toJSON() returns ISO", () => {
        const model = new ZonedDateTimeModel(undefined, { label: "LABEL" })
        const instant = Temporal.Instant.from(model.toJSON()) // Z means zero offset
        const d = instant.toZonedDateTimeISO(Temporal.Now.timeZoneId())
        expect(d.equals(model.value)).to.equal(true)
    })

    describe("ZonedDateTimeModel(zdt, {fragment: ...})", () => {
        it("persists the value with its time zone in the url hash on set", () => {
            const key = uniqueKey("zdtfragment")
            const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-16T13:32:00[America/New_York]"), { fragment: key })
            model.value = Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]")
            expect(getUrlHashValue(key)).to.equal("1969-07-20T20:17:40-04:00[America/New_York]")
        })
        it("restores the value from the url hash on construction", () => {
            const key = uniqueKey("zdtfragment")
            setUrlHashValue(key, "1969-07-20T20:17:40-04:00[America/New_York]", false)
            const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-16T13:32:00[America/New_York]"), { fragment: key })
            expect(model.value.equals(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))).to.equal(true)
        })
    })

    describe("ZonedDateTimeModel(zdt, {local: ...})", () => {
        it("persists the value with its time zone on set", () => {
            const key = uniqueKey("zdtlocal")
            const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-16T13:32:00[America/New_York]"), { local: key })
            model.value = Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]")
            expect(localStorage.getItem(key)).to.equal("1969-07-20T20:17:40-04:00[America/New_York]")
        })
        it("restores the value from local storage on construction", () => {
            const key = uniqueKey("zdtlocal")
            localStorage.setItem(key, "1969-07-20T20:17:40-04:00[America/New_York]")
            const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-16T13:32:00[America/New_York]"), { local: key })
            expect(model.value.equals(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))).to.equal(true)
        })
        it("does not persist a special value", () => {
            const key = uniqueKey("zdtlocal")
            const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-16T13:32:00[America/New_York]"), { local: key })
            model.value = VALUE_UNKNOWN
            expect(localStorage.getItem(key)).to.equal("1969-07-16T13:32:00-04:00[America/New_York]")
        })
    })
})
