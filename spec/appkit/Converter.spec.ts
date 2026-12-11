import { expect } from "chai"
import { Converter } from "@toad/appkit/Converter"
import { TextModel } from "@toad/appkit/TextModel"
import { isSpecialValue, VALUE_LOADING, VALUE_UNKNOWN, type SpecialValue } from "@toad/appkit/ValueModel"
import { describe, it } from "vitest"

class PercentConverter extends Converter<string> {
    constructor(private source: TextModel) {
        super()
    }
    output(): string | SpecialValue {
        const value = this.source.valueOrSpecial
        return isSpecialValue(value) ? value : `${value} %`
    }
    input(value: string | SpecialValue) {
        this.source.value = isSpecialValue(value) ? value : value.replace(" %", "")
    }
}

describe("Converter", function () {
    it("is known and has a value when output() returns a string", function () {
        const converter = new PercentConverter(new TextModel("42"))
        expect(converter.value).to.equal("42 %")
        expect(converter.isUnknown()).to.be.false
        expect(converter.isLoading()).to.be.false
    })
    it("is unknown and has no value when output() returns VALUE_UNKNOWN", function () {
        const converter = new PercentConverter(new TextModel(VALUE_UNKNOWN))
        expect(converter.isUnknown()).to.be.true
        expect(converter.isLoading()).to.be.false
        expect(converter.value).to.be.undefined
    })
    it("is loading and has no value when output() returns VALUE_LOADING", function () {
        const converter = new PercentConverter(new TextModel(VALUE_LOADING))
        expect(converter.isLoading()).to.be.true
        expect(converter.isUnknown()).to.be.false
        expect(converter.value).to.be.undefined
    })
    it("follows changes of its source", function () {
        const source = new TextModel("42")
        const converter = new PercentConverter(source)
        source.value = VALUE_UNKNOWN
        expect(converter.isUnknown()).to.be.true
        expect(converter.value).to.be.undefined
        source.value = "7"
        expect(converter.isUnknown()).to.be.false
        expect(converter.value).to.equal("7 %")
    })
    it("setting the converter to a special value still makes it special", function () {
        const converter = new PercentConverter(new TextModel("42"))
        converter.value = VALUE_LOADING
        expect(converter.isLoading()).to.be.true
        expect(converter.value).to.be.undefined
    })
    it("does not write back into its source when only read", function () {
        const source = new TextModel(VALUE_UNKNOWN)
        const converter = new PercentConverter(source)
        void converter.value
        void converter.isUnknown()
        expect(source.isUnknown()).to.be.true
    })
})
