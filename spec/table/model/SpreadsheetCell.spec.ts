import { expect } from "chai"
import { SpreadsheetCell } from "@toad/table/model/SpreadsheetCell"
import { describe, it } from "vitest"
import BigNumber from "bignumber.js"

describe("SpreadsheetCell", function () {
    it("a formula is parsed", function () {
        const cell = new SpreadsheetCell("=2+3")
        expect(cell._error).to.equal(undefined)
        expect(cell._node).not.to.equal(undefined)
    })
    it("a corrected formula clears the error", function () {
        const cell = new SpreadsheetCell("=1+")
        cell.value = "=1+2"
        expect(cell._error).to.equal(undefined)
        expect(cell._node).not.to.equal(undefined)
    })
    it("a plain number is parsed", function () {
        const cell = new SpreadsheetCell("5")
        expect(cell._error).to.equal(undefined)
        expect(cell._node).not.to.equal(undefined)
    })
    it("a plain number is shown as typed", function () {
        expect(new SpreadsheetCell("1.50").value).to.equal("1.50")
    })
    it("a formula is shown as its calculated value", function () {
        const cell = new SpreadsheetCell("=1.50+0")
        cell._calculatedValue = new BigNumber("1.5")
        expect(cell.value).to.equal("1.5")
    })
    it("a plain text is shown as typed", function () {
        expect(new SpreadsheetCell("2nd place").value).to.equal("2nd place")
    })
})
