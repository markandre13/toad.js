import { expect } from "chai"

import { SpreadsheetModel, movedCell } from "src/table/model/SpreadsheetModel"
import { type TableEvent } from "src/table/TableEvent"
import { CELL_CHANGED, INSERT_COL, INSERT_ROW, REMOVE_COL, REMOVE_ROW } from "src/table/TableEvent"
import { describe, it } from "vitest"

describe("spreadsheetmodel", function () {
    function createModel4x4() {
        const m = new SpreadsheetModel(4, 4)
        for (let row = 0; row < 4; ++row) {
            for (let col = 0; col < 4; ++col) {
                m.setField(col, row, `C${col}R${row}`)
            }
        }
        return m
    }
    // function logModel(m: SpreadsheetModel) {
    //     let txt = "\n"
    //     for (let row = 0; row < m.rowCount; ++row) {
    //         for (let col = 0; col < m.colCount; ++col) {
    //             txt += m.getField(col, row) + " "
    //         }
    //         txt += "\n"
    //     }
    //     console.log(txt)
    // }
    describe("add/remove rows/columns", function () {
        it("insert row", function () {
            const m = createModel4x4()
            let event!: TableEvent
            m.signal.add((e) => {
                event = e
            })

            m.insertRow(2)

            expect(event).to.deep.equal({
                type: INSERT_ROW,
                index: 2,
                size: 1,
            })

            expect(m.rowCount).to.equal(5)

            for (let row = 0; row < 5; ++row) {
                for (let col = 0; col < 4; ++col) {
                    let want
                    if (row < 2) {
                        want = `C${col}R${row}`
                    } else if (row === 2) {
                        want = ""
                    } else {
                        want = `C${col}R${row - 1}`
                    }
                    expect(m.getField(col, row)).to.equal(want)
                }
            }
        })
        it("remove row", function () {
            const m = createModel4x4()
            let event!: TableEvent
            m.signal.add((e) => {
                event = e
            })

            m.removeRow(2)

            expect(event).to.deep.equal({
                type: REMOVE_ROW,
                index: 2,
                size: 1,
            })

            expect(m.rowCount).to.equal(3)
            for (let row = 0; row < 3; ++row) {
                for (let col = 0; col < 4; ++col) {
                    let want
                    if (row < 2) {
                        want = `C${col}R${row}`
                    } else {
                        want = `C${col}R${row + 1}`
                    }
                    expect(m.getField(col, row)).to.equal(want)
                }
            }
        })
        it("insert column", function () {
            const m = createModel4x4()
            let event!: TableEvent
            m.signal.add((e) => {
                event = e
            })

            m.insertColumn(2)

            expect(event).to.deep.equal({
                type: INSERT_COL,
                index: 2,
                size: 1,
            })

            expect(m.colCount).to.equal(5)
            for (let col = 0; col < 5; ++col) {
                for (let row = 0; row < 4; ++row) {
                    let want
                    if (col < 2) {
                        want = `C${col}R${row}`
                    } else if (col === 2) {
                        want = ""
                    } else {
                        want = `C${col - 1}R${row}`
                    }
                    expect(m.getField(col, row)).to.equal(want)
                }
            }
        })
        it("remove column", function () {
            const m = createModel4x4()
            let event!: TableEvent
            m.signal.add((e) => {
                event = e
            })

            m.removeColumn(2)

            expect(event).to.deep.equal({
                type: REMOVE_COL,
                index: 2,
                size: 1,
            })
            expect(m.colCount).to.equal(3)
            for (let col = 0; col < 3; ++col) {
                for (let row = 0; row < 4; ++row) {
                    let want
                    if (col < 2) {
                        want = `C${col}R${row}`
                    } else {
                        want = `C${col + 1}R${row}`
                    }
                    expect(m.getField(col, row)).to.equal(want)
                }
            }
        })
    })

    describe("arithmetics", function () {
        it("1+2 -> 1=2", function () {
            const m = new SpreadsheetModel(4, 4)
            m.setField(0, 0, "1+2")
            expect(m.getField(0, 0)).to.equal("1+2")
        })
        it("=1+2 -> 3", function () {
            const m = new SpreadsheetModel(4, 4)
            m.setField(0, 0, "=1+2")
            expect(m.getField(0, 0)).to.equal("3")
        })
        it("A1=1, B1=2, A2=A1+B1, B2=A2*2 -> 6 and A1=3 -> 10", function () {
            const m = new SpreadsheetModel(4, 4)
            m.setField(0, 0, "=1")
            m.setField(1, 0, "=2")
            m.setField(0, 1, "=A1+B1")
            m.setField(1, 1, "=A2*2")
            expect(m.getField(1, 1)).to.equal("6")
            m.setField(0, 0, "=3")
            expect(m.getField(1, 1)).to.equal("10")
        })
        it("cycle", function () {
            const m = new SpreadsheetModel(4, 4)
            m.setField(0, 0, "=1") // A1 := 1
            m.setField(1, 0, "=A1+1") // B1 := A1 +1
            m.setField(2, 0, "=B1+2") // C1 := B1 + 2

            expect(m.getCell(0, 0)._error).to.be.undefined
            m.setField(0, 0, "=C1+3")
            expect(m.getCell(0, 0)._error).to.not.be.undefined
        })
    })

    describe("errors", function () {
        it("an incomplete formula is kept as an error with its input", function () {
            const m = new SpreadsheetModel(2, 2)
            m.setField(0, 0, "=1+")

            expect(m.getCell(0, 0)._error).to.not.be.undefined
            expect(m.getField(0, 0)).to.equal("=1+")
        })
        it("an incomplete formula is signalled as a changed cell", function () {
            const m = new SpreadsheetModel(2, 2)
            const changed: Array<[number, number]> = []
            m.signal.add((e) => {
                if (e.type === CELL_CHANGED) changed.push([e.col, e.row])
            })

            m.setField(1, 1, "=1+")

            expect(changed).to.deep.include([1, 1])
        })
        it("an error is passed on to the cells depending on it", function () {
            const m = new SpreadsheetModel(2, 2)
            m.setField(0, 0, "=1+")
            m.setField(1, 0, "=A1+1")

            expect(m.getCell(1, 0)._error).to.not.be.undefined
            expect(m.getField(1, 0)).to.equal("=A1+1")
        })
        it("fixing a formula with an error recalculates the cells depending on it", function () {
            const m = new SpreadsheetModel(2, 2)
            m.setField(0, 0, "=1+")
            m.setField(1, 0, "=A1+1")

            m.setField(0, 0, "=2")

            expect(m.getCell(0, 0)._error).to.be.undefined
            expect(m.getCell(1, 0)._error).to.be.undefined
            expect(m.getField(1, 0)).to.equal("3")
        })
        it("a reference to an empty cell counts as 0", function () {
            const m = new SpreadsheetModel(2, 2)
            m.setField(1, 0, "=A1*2")

            expect(m.getCell(1, 0)._error).to.be.undefined
            expect(m.getField(1, 0)).to.equal("0")
        })
        it("a reference to a text cell is an error", function () {
            const m = new SpreadsheetModel(2, 2)
            m.setField(0, 0, "hello")
            m.setField(1, 0, "=A1+1")

            expect(m.getCell(1, 0)._error).to.not.be.undefined
            expect(m.getField(1, 0)).to.equal("=A1+1")
        })
        it("a plain number can be referenced without a leading '='", function () {
            const m = new SpreadsheetModel(2, 2)
            m.setField(0, 0, "5")
            m.setField(1, 0, "=A1*2")

            expect(m.getCell(1, 0)._error).to.be.undefined
            expect(m.getField(1, 0)).to.equal("10")
        })
        it("a plain number is shown as typed", function () {
            const m = new SpreadsheetModel(2, 2)
            m.setField(0, 0, "1.50")

            expect(m.getField(0, 0)).to.equal("1.50")
        })
        it("a negative plain number can be referenced", function () {
            const m = new SpreadsheetModel(2, 2)
            m.setField(0, 0, "-3")
            m.setField(1, 0, "=A1+1")

            expect(m.getField(1, 0)).to.equal("-2")
        })
        it("a plain number changes the cells depending on it", function () {
            const m = new SpreadsheetModel(2, 2)
            m.setField(0, 0, "5")
            m.setField(1, 0, "=A1*2")

            m.setField(0, 0, "7")

            expect(m.getField(1, 0)).to.equal("14")
        })
        it("a text starting with a number is a text reference error", function () {
            const m = new SpreadsheetModel(2, 2)
            m.setField(0, 0, "2nd")
            m.setField(1, 0, "=A1+1")

            expect(m.getCell(1, 0)._error).to.not.be.undefined
        })
        it("a formula which cannot be evaluated does not throw", function () {
            const m = new SpreadsheetModel(2, 2)
            m.setField(0, 0, "=1+")
            expect(() => m.setField(1, 0, "=A1*2")).to.not.throw()
        })
    })
})

describe("movedCell", function () {
    const insertRow = { type: INSERT_ROW, index: 2, size: 2 } as const
    const removeRow = { type: REMOVE_ROW, index: 2, size: 2 } as const
    const insertCol = { type: INSERT_COL, index: 1, size: 3 } as const
    const removeCol = { type: REMOVE_COL, index: 1, size: 3 } as const

    it("cells above an inserted row stay", function () {
        expect(movedCell(insertRow, 0, 1)).to.deep.equal([0, 1])
    })
    it("cells at or below an inserted row move down by its size", function () {
        expect(movedCell(insertRow, 0, 2)).to.deep.equal([0, 4])
        expect(movedCell(insertRow, 3, 9)).to.deep.equal([3, 11])
    })
    it("cells above a removed row stay", function () {
        expect(movedCell(removeRow, 0, 1)).to.deep.equal([0, 1])
    })
    it("cells of a removed row are gone", function () {
        expect(movedCell(removeRow, 0, 2)).to.be.undefined
        expect(movedCell(removeRow, 0, 3)).to.be.undefined
    })
    it("cells below a removed row move up by its size", function () {
        expect(movedCell(removeRow, 0, 4)).to.deep.equal([0, 2])
    })
    it("cells left of an inserted column stay", function () {
        expect(movedCell(insertCol, 0, 5)).to.deep.equal([0, 5])
    })
    it("cells at or right of an inserted column move right by its size", function () {
        expect(movedCell(insertCol, 1, 5)).to.deep.equal([4, 5])
    })
    it("cells of a removed column are gone", function () {
        expect(movedCell(removeCol, 2, 0)).to.be.undefined
    })
    it("cells right of a removed column move left by its size", function () {
        expect(movedCell(removeCol, 4, 0)).to.deep.equal([1, 0])
    })
    it("other events keep the cell", function () {
        expect(movedCell({ type: CELL_CHANGED, col: 1, row: 1 }, 1, 1)).to.deep.equal([1, 1])
    })
})

describe("formulas follow the cells they refer to", function () {
    function formulaOf(m: SpreadsheetModel, col: number, row: number): string | undefined {
        return m.getCell(col, row)._inputValue
    }
    it("a reference to a cell below an inserted row follows the cell", function () {
        const m = new SpreadsheetModel(2, 2)
        m.setField(0, 0, "=5")
        m.setField(1, 1, "=A1*2")

        m.insertRow(0)

        expect(formulaOf(m, 1, 2)).to.equal("=A2*2")
        expect(m.getField(1, 2)).to.equal("10")
    })
    it("a reference above an inserted row stays", function () {
        const m = new SpreadsheetModel(2, 3)
        m.setField(0, 0, "=5")
        m.setField(1, 0, "=A1*2")

        m.insertRow(2)

        expect(formulaOf(m, 1, 0)).to.equal("=A1*2")
        expect(m.getField(1, 0)).to.equal("10")
    })
    it("a reference to a removed row becomes #REF!", function () {
        const m = new SpreadsheetModel(2, 3)
        m.setField(0, 0, "=5")
        m.setField(0, 1, "=A1")
        m.setField(1, 1, "=A2+1")

        m.removeRow(0)

        expect(formulaOf(m, 0, 0)).to.equal("=#REF!")
        expect(m.getCell(0, 0)._error).to.not.be.undefined
        expect(formulaOf(m, 1, 0)).to.equal("=A1+1")
    })
    it("a reference to a row below a removed row moves up", function () {
        const m = new SpreadsheetModel(2, 3)
        m.setField(0, 2, "=7")
        m.setField(1, 0, "=A3*2")

        m.removeRow(1)

        expect(formulaOf(m, 1, 0)).to.equal("=A2*2")
        expect(m.getField(1, 0)).to.equal("14")
    })
    it("a reference to a column right of an inserted column follows the cell", function () {
        const m = new SpreadsheetModel(2, 1)
        m.setField(0, 0, "=5")
        m.setField(1, 0, "=A1+1")

        m.insertColumn(0)

        expect(formulaOf(m, 2, 0)).to.equal("=B1+1")
        expect(m.getField(2, 0)).to.equal("6")
    })
    it("a reference to a removed column becomes #REF!", function () {
        const m = new SpreadsheetModel(3, 1)
        m.setField(1, 0, "=5")
        m.setField(2, 0, "=B1")

        m.removeColumn(1)

        expect(formulaOf(m, 1, 0)).to.equal("=#REF!")
    })
    it("the moved formulas still follow changes of the cells they refer to", function () {
        const m = new SpreadsheetModel(2, 2)
        m.setField(0, 0, "=5")
        m.setField(1, 0, "=A1*2")

        m.insertRow(0)
        m.setField(0, 1, "=7")

        expect(m.getField(1, 1)).to.equal("14")
    })
    it("a formula which referred to a removed cell follows changes of its new reference", function () {
        const m = new SpreadsheetModel(1, 3)
        m.setField(0, 0, "=1")
        m.setField(0, 1, "=2")
        m.setField(0, 2, "=A2+1")

        m.removeRow(0)
        m.setField(0, 0, "=10")

        expect(formulaOf(m, 0, 1)).to.equal("=A1+1")
        expect(m.getField(0, 1)).to.equal("11")
    })
    it("the formulas are signalled as changed after the structure has changed", function () {
        const m = new SpreadsheetModel(2, 2)
        m.setField(0, 0, "=5")
        m.setField(1, 1, "=A1*2")
        const changed: Array<[number, number]> = []
        m.signal.add((e) => {
            if (e.type === CELL_CHANGED) changed.push([e.col, e.row])
        })

        m.insertRow(0)

        expect(changed).to.deep.include([1, 2])
    })
    it("formulas which are no reference are kept", function () {
        const m = new SpreadsheetModel(1, 2)
        m.setField(0, 0, "=1+2")
        m.insertRow(0)
        expect(formulaOf(m, 0, 1)).to.equal("=1+2")
        expect(m.getField(0, 1)).to.equal("3")
    })
})

describe("SUM in spreadsheets", function () {
    function sheet(): SpreadsheetModel {
        const m = new SpreadsheetModel(3, 4)
        m.setField(0, 0, "=1")
        m.setField(0, 1, "=2")
        m.setField(0, 2, "=3")
        return m
    }
    it("sums a range", function () {
        const m = sheet()
        m.setField(1, 0, "=SUM(A1:A3)")
        expect(m.getField(1, 0)).to.equal("6")
    })
    it("sums a range given from bottom right to top left", function () {
        const m = sheet()
        m.setField(1, 0, "=SUM(A3:A1)")
        expect(m.getField(1, 0)).to.equal("6")
    })
    it("sums references and ranges together", function () {
        const m = sheet()
        m.setField(1, 0, "=SUM(A1:A2, A3, 10)")
        expect(m.getField(1, 0)).to.equal("16")
    })
    it("empty cells of a range count as 0", function () {
        const m = sheet()
        m.setField(1, 0, "=SUM(A1:A4)")
        expect(m.getField(1, 0)).to.equal("6")
    })
    it("a text cell in a range is an error", function () {
        const m = sheet()
        m.setField(0, 3, "hello")
        m.setField(1, 0, "=SUM(A1:A4)")
        expect(m.getCell(1, 0)._error).to.not.be.undefined
    })
    it("the sum follows changes of any cell of the range", function () {
        const m = sheet()
        m.setField(1, 0, "=SUM(A1:A3)")
        m.setField(0, 1, "=20")
        expect(m.getField(1, 0)).to.equal("24")
    })
    it("the sum follows changes of a formula in the range", function () {
        const m = sheet()
        m.setField(0, 1, "=A1*10")
        m.setField(1, 0, "=SUM(A1:A3)")
        m.setField(0, 0, "=2")
        expect(m.getField(1, 0)).to.equal("25")
    })
    it("the sum can be used in other formulas", function () {
        const m = sheet()
        m.setField(1, 0, "=SUM(A1:A3)*2")
        expect(m.getField(1, 0)).to.equal("12")
    })
    it("a range with an error in it makes the sum an error", function () {
        const m = sheet()
        m.setField(0, 0, "=1+")
        m.setField(1, 0, "=SUM(A1:A3)")
        expect(m.getCell(1, 0)._error).to.not.be.undefined
    })
    it("a range is moved with its cells when a row is inserted in it", function () {
        const m = sheet()
        m.setField(1, 0, "=SUM(A1:A3)")
        m.insertRow(1)
        expect(m.getCell(1, 0)._inputValue).to.equal("=SUM(A1:A4)")
        expect(m.getField(1, 0)).to.equal("6")
    })
    it("a range is moved when a row above it is inserted", function () {
        const m = sheet()
        m.setField(1, 3, "=SUM(A1:A3)")
        m.insertRow(0)
        expect(m.getCell(1, 4)._inputValue).to.equal("=SUM(A2:A4)")
        expect(m.getField(1, 4)).to.equal("6")
    })
})
