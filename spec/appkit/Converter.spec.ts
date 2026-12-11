import { expect } from "chai"
import { Converter } from "@toad/appkit/Converter"
import { TextModel } from "@toad/appkit/TextModel"
import { VALUE_LOADING, VALUE_UNKNOWN } from "@toad/appkit/ValueModel"
import { describe, it } from "vitest"

class PercentConverter extends Converter<string, string> {
    convert(value: string): string {
        return `${value} %`
    }
    revert(value: string): string {
        return value.replace(" %", "")
    }
}

describe("Converter", function () {
    it("converts the value of the source", function () {
        const converter = new PercentConverter(new TextModel("42"))
        expect(converter.value).to.equal("42 %")
        expect(converter.isUnknown()).to.be.false
        expect(converter.isLoading()).to.be.false
    })
    it("is unknown and has no value when the source is VALUE_UNKNOWN", function () {
        const converter = new PercentConverter(new TextModel(VALUE_UNKNOWN))
        expect(converter.isUnknown()).to.be.true
        expect(converter.isLoading()).to.be.false
        expect(converter.value).to.be.undefined
    })
    it("is loading and has no value when the source is VALUE_LOADING", function () {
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
    it("setting a value sets the source to the reverted value", function () {
        const source = new TextModel("42")
        const converter = new PercentConverter(source)
        converter.value = "7 %"
        expect(source.value).to.equal("7")
        expect(converter.value).to.equal("7 %")
    })
    it("setting a special value sets the source to that value", function () {
        const source = new TextModel("42")
        const converter = new PercentConverter(source)
        converter.value = VALUE_LOADING
        expect(source.isLoading()).to.be.true
        expect(converter.isLoading()).to.be.true
        expect(converter.value).to.be.undefined
    })
    it("reading the value does not write into the source", function () {
        const source = new TextModel(VALUE_UNKNOWN)
        const converter = new PercentConverter(source)
        void converter.value
        void converter.isUnknown()
        expect(source.isUnknown()).to.be.true
    })
})
