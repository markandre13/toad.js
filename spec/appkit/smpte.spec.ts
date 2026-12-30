import { expect } from "chai"
import { number2smpte, smpte2number, SMPTEConverter } from "@toad/appkit/SMPTEConverter"
import { NumberModel } from "@toad/appkit/NumberModel"
import { VALUE_LOADING, VALUE_UNKNOWN } from "@toad/appkit/ValueModel"
import { describe, it } from "vitest"

describe("SMPTE", () => {
    it("class SMPTEConverter", () => {
        const frame = new NumberModel(89356)
        const fps = new NumberModel(24)

        const timecode = new SMPTEConverter(frame, fps)

        // out
        expect(timecode.value).to.equal("01:02:03:04")

        // in
        timecode.value = "04:03:02:01"
        expect(frame.value).to.equal(349969)
    })

    it("number2smpte(frame: number, fps: number): string", () => {
        expect(number2smpte(0, 24)).to.equal("00:00:00:00")
        expect(number2smpte(1, 24)).to.equal("00:00:00:01")
        expect(number2smpte(24, 24)).to.equal("00:00:01:00")
        expect(number2smpte(24 * 60, 24)).to.equal("00:01:00:00")
        expect(number2smpte(24 * 3600, 24)).to.equal("01:00:00:00")
    })
    it("smpte2number(timecode: string, fps: number): number", () => {
        expect(smpte2number("01:02:03:04", 24)).to.equal(89356)
    })

    describe("SMPTEConverter", () => {
        it("follows changes of the frame", () => {
            const frame = new NumberModel(0)
            const timecode = new SMPTEConverter(frame, new NumberModel(24))
            frame.value = 24
            expect(timecode.value).to.equal("00:00:01:00")
        })
        it("follows changes of the fps", () => {
            const frame = new NumberModel(24)
            const fps = new NumberModel(24)
            const timecode = new SMPTEConverter(frame, fps)
            fps.value = 25
            expect(timecode.value).to.equal("00:00:00:24")
        })
        it("uses the fps when reading a timecode", () => {
            const frame = new NumberModel(0)
            const fps = new NumberModel(25)
            const timecode = new SMPTEConverter(frame, fps)
            timecode.value = "00:00:01:00"
            expect(frame.value).to.equal(25)
        })
        it("is unknown when the frame is VALUE_UNKNOWN", () => {
            const frame = new NumberModel(VALUE_UNKNOWN)
            const timecode = new SMPTEConverter(frame, new NumberModel(24))
            expect(timecode.isUnknown()).to.be.true
            expect(timecode.value).to.be.undefined
        })
        it("is loading when the frame is VALUE_LOADING", () => {
            const frame = new NumberModel(VALUE_LOADING)
            const timecode = new SMPTEConverter(frame, new NumberModel(24))
            expect(timecode.isLoading()).to.be.true
            expect(timecode.value).to.be.undefined
        })
        it("setting VALUE_LOADING sets the frame to VALUE_LOADING", () => {
            const frame = new NumberModel(89356)
            const timecode = new SMPTEConverter(frame, new NumberModel(24))
            timecode.value = VALUE_LOADING
            expect(frame.isLoading()).to.be.true
            expect(timecode.isLoading()).to.be.true
        })
        it("an invalid timecode sets the error and keeps the frame", () => {
            const frame = new NumberModel(89356)
            const timecode = new SMPTEConverter(frame, new NumberModel(24))
            timecode.value = "not a timecode"
            expect(timecode.error).to.equal("The required format is hour:minute:second:frame.")
            expect(frame.value).to.equal(89356)
        })
        it("a valid timecode clears the error", () => {
            const frame = new NumberModel(89356)
            const timecode = new SMPTEConverter(frame, new NumberModel(24))
            timecode.value = "not a timecode"
            timecode.value = "00:00:01:00"
            expect(timecode.error).to.be.undefined
            expect(frame.value).to.equal(24)
        })
        it("increment() and decrement() change the frame", () => {
            const frame = new NumberModel(24, { step: 1 })
            const timecode = new SMPTEConverter(frame, new NumberModel(24))
            timecode.increment()
            expect(timecode.value).to.equal("00:00:01:01")
            timecode.decrement()
            timecode.decrement()
            expect(timecode.value).to.equal("00:00:00:23")
        })
    })
})
