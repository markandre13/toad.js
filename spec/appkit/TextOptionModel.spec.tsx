import { expect } from "chai"
import { TextOptionModel } from "@toad/appkit/TextOptionModel"
import { describe, it } from "vitest"

describe("TextOptionModel", function () {
    describe("constructor", function () {
        it("accepts a value which is not in the list", function () {
            const model = new TextOptionModel("Forward", ["Up", "Down", "Left", "Right"])
            expect(model.value).equals("Forward")
            expect(model.index).to.be.undefined
            expect(model.isEditable).to.equal(true)
        })
    })
    describe("value", function () {
        it("can be set to a value in the list", function () {
            const model = new TextOptionModel("Down", ["Up", "Down", "Left", "Right"])
            model.value = "Left"
            expect(model.value).equals("Left")
            expect(model.index).equals(2)
        })
        it("can be set to a value not in the list", function () {
            const model = new TextOptionModel("Down", ["Up", "Down", "Left", "Right"])
            model.value = "Forward"
            expect(model.value).equals("Forward")
            expect(model.index).to.be.undefined
        })
    })
    describe("index", function () {
        it("throws RangeError when set to an index not in the list", function () {
            const model = new TextOptionModel("Down", ["Up", "Down", "Left", "Right"])
            expect(() => { model.index = 8 }).to.throw(RangeError)
            expect(model.value).equals("Down")
        })
    })
    describe("next() and prev()", function () {
        it("move to the next and previous value", function () {
            const model = new TextOptionModel("Down", ["Up", "Down", "Left", "Right"])
            model.next()
            expect(model.value).equals("Left")
            model.prev()
            expect(model.value).equals("Down")
        })
        it("do nothing when the value is not in the list", function () {
            const model = new TextOptionModel("Down", ["Up", "Down", "Left", "Right"])
            model.value = "Forward"
            model.next()
            expect(model.value).equals("Forward")
            model.prev()
            expect(model.value).equals("Forward")
        })
    })
})
