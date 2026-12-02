import { describe, expect, it } from 'vitest'
import { IntegerModel } from '@toad/appkit/IntegerModel'

describe("IntegerModel", () => {
    it("accepts a number string", () => {
        const model = new IntegerModel(0)
        model.value = "42"
        expect(model.value).to.equal(42)
    })
    it("evaluates an expression", () => {
        const model = new IntegerModel(0)
        model.value = "30/2"
        expect(model.value).to.equal(15)
        expect(model.error).to.be.undefined
    })
    it("rounds the result of an expression", () => {
        const model = new IntegerModel(0)
        model.value = "7/2"
        expect(model.value).to.equal(4)
    })
    it("reports an invalid expression", () => {
        const model = new IntegerModel(0)
        model.value = "30/"
        expect(model.error).to.be.a("string")
    })
})
