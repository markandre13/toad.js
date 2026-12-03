import { RGBAModel } from "@toad/appkit/RGBAModel"
import { VALUE_UNKNOWN } from "@toad/appkit/ValueModel"
import { expect } from "chai"
import { describe, it } from "vitest"

describe("RGBAModel", function () {
    describe("value", () => {
        it("RGBAModel({r:16, g:32, b:64, a:128})", () => {
            const model = new RGBAModel({ r: 16, g: 32, b: 64, a: 128 })
            expect(model.value).to.deep.equal({ r: 16, g: 32, b: 64, a: 128 })
        })
        it("RGBAModel({r:16, g:32, b:64}) sets a to 255", () => {
            const model = new RGBAModel({ r: 16, g: 32, b: 64 })
            expect(model.value).to.deep.equal({ r: 16, g: 32, b: 64, a: 255 })
        })
        it('RGBAModel("#RRGGBB")', () => {
            const model = new RGBAModel("#102040")
            expect(model.value).to.deep.equal({ r: 16, g: 32, b: 64, a: 255 })
        })
        it('RGBAModel("#RRGGBBAA")', () => {
            const model = new RGBAModel("#10204080")
            expect(model.value).to.deep.equal({ r: 16, g: 32, b: 64, a: 128 })
        })
        it("value = \"#RRGGBB\"", () => {
            const model = new RGBAModel({ r: 16, g: 32, b: 64, a: 128 })
            model.value = "#010203"
            expect(model.value).to.deep.equal({ r: 1, g: 2, b: 3, a: 255 })
        })
        it("value = RGB sets a to 255", () => {
            const model = new RGBAModel({ r: 16, g: 32, b: 64, a: 128 })
            model.value = { r: 1, g: 2, b: 3 }
            expect(model.value).to.deep.equal({ r: 1, g: 2, b: 3, a: 255 })
        })
        it("value = RGBA sets a", () => {
            const model = new RGBAModel({ r: 16, g: 32, b: 64 })
            model.value = { r: 16, g: 32, b: 64, a: 0 }
            expect(model.value).to.deep.equal({ r: 16, g: 32, b: 64, a: 0 })
        })
        it("change nothing", () => {
            const model = new RGBAModel({ r: 16, g: 32, b: 64, a: 255 })
            let changed = false
            model.signal.add( () => {
                changed = true
            })
            model.value = { r: 16, g: 32, b: 64 }
            model.value = { r: 16, g: 32, b: 64, a: 255 }
            expect(changed).to.be.false
        })
        it("change only R", () => {
            const model = new RGBAModel({ r: 16, g: 32, b: 64 })
            let changed = false
            model.signal.add( () => {
                changed = true
            })
            model.value = { r: 128, g: 32, b: 64 }
            expect(changed).to.be.true
            expect(model.value).to.deep.equal({ r: 128, g: 32, b: 64, a: 255 })
        })
        it("change only G", () => {
            const model = new RGBAModel({ r: 16, g: 32, b: 64 })
            let changed = false
            model.signal.add( () => {
                changed = true
            })
            model.value = { r: 16, g: 128, b: 64 }
            expect(changed).to.be.true
            expect(model.value).to.deep.equal({ r: 16, g: 128, b: 64, a: 255 })
        })
        it("change only B", () => {
            const model = new RGBAModel({ r: 16, g: 32, b: 64 })
            let changed = false
            model.signal.add( () => {
                changed = true
            })
            model.value = { r: 16, g: 32, b: 128}
            expect(changed).to.be.true
            expect(model.value).to.deep.equal({ r: 16, g: 32, b: 128, a: 255 })
        })
        it("change only A", () => {
            const model = new RGBAModel({ r: 16, g: 32, b: 64, a: 255 })
            let changed = false
            model.signal.add( () => {
                changed = true
            })
            model.value = { r: 16, g: 32, b: 64, a: 128 }
            expect(changed).to.be.true
            expect(model.value).to.deep.equal({ r: 16, g: 32, b: 64, a: 128 })
        })
        it("value = VALUE_UNKNOWN", () => {
            const model = new RGBAModel({ r: 16, g: 32, b: 64 })
            model.value = VALUE_UNKNOWN
            expect(model.isUnknown()).to.be.true
            model.value = { r: 1, g: 2, b: 3 }
            expect(model.value).to.deep.equal({ r: 1, g: 2, b: 3, a: 255 })
        })
        // it("initializable via constructor", () => {
        //     const model = new TextModel("hello")
        //     expect(model.value).to.equal("hello")
        // })
        // it("promise sets a function, which is called once to set the value at a later time", () => {
        //     const model = new TextModel()
        //     let counter = 0
        //     model.promise = () => {
        //         ++counter
        //         return "hello"
        //     }
        //     expect(counter).to.equal(0)
        //     expect(model.value).to.equal("hello")
        //     expect(counter).to.equal(1)
        //     expect(model.value).to.equal("hello")
        //     expect(counter).to.equal(1)
        // })
        // it("setting the value clears it's error", () => {
        //     const model = new TextModel("hello", { error: "wrong" })
        //     model.value = "world"
        //     expect(model.error).to.be.undefined
        // })
    })
})
