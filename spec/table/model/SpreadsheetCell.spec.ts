import { expect } from "chai"
import { SpreadsheetCell } from "@toad/table/model/SpreadsheetCell"
import { describe, it } from "vitest"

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
})
