import { expect } from "chai"
import { describe, it } from "vitest"
import { GridAdapter } from "@toad/table/adapter/GridAdapter"
import { GridTableModel } from "@toad/table/model/GridTableModel"
import { TablePos } from "@toad/table/TablePos"

class Cell {
    value = ""
    constructor(value = "") {
        this.value = value
    }
}

class TestGridAdapter extends GridAdapter<GridTableModel<Cell>> { }

function createAdapter(cols: number = 3, rows: number = 3): TestGridAdapter {
    const model = new GridTableModel(Cell, cols, rows)
    return new TestGridAdapter(model)
}

function textOf(node: Node | undefined): string | undefined {
    return node?.textContent ?? undefined
}

describe("GridAdapter", function () {
    describe("row heads", function () {
        it("are numbered from 1", function () {
            const adapter = createAdapter()
            expect(textOf(adapter.getRowHead(0))).to.equal("1")
            expect(textOf(adapter.getRowHead(1))).to.equal("2")
            expect(textOf(adapter.getRowHead(8))).to.equal("9")
        })
        it("continue beyond 9", function () {
            const adapter = createAdapter()
            expect(textOf(adapter.getRowHead(9))).to.equal("10")
            expect(textOf(adapter.getRowHead(99))).to.equal("100")
        })
        it("are text nodes", function () {
            const adapter = createAdapter()
            expect(adapter.getRowHead(0)).to.be.instanceOf(Text)
        })
    })

    describe("column heads", function () {
        it("start with A, B, C", function () {
            const adapter = createAdapter()
            expect(textOf(adapter.getColumnHead(0))).to.equal("A")
            expect(textOf(adapter.getColumnHead(1))).to.equal("B")
            expect(textOf(adapter.getColumnHead(2))).to.equal("C")
        })
        it("end the first letter with Z", function () {
            const adapter = createAdapter()
            expect(textOf(adapter.getColumnHead(25))).to.equal("Z")
        })
        it("continue with two letters after Z", function () {
            const adapter = createAdapter()
            expect(textOf(adapter.getColumnHead(26))).to.equal("AA")
            expect(textOf(adapter.getColumnHead(27))).to.equal("AB")
            expect(textOf(adapter.getColumnHead(51))).to.equal("AZ")
            expect(textOf(adapter.getColumnHead(52))).to.equal("BA")
        })
        it("end the two letters with ZZ", function () {
            const adapter = createAdapter()
            expect(textOf(adapter.getColumnHead(701))).to.equal("ZZ")
        })
        it("continue with three letters after ZZ", function () {
            const adapter = createAdapter()
            expect(textOf(adapter.getColumnHead(702))).to.equal("AAA")
        })
        it("are text nodes", function () {
            const adapter = createAdapter()
            expect(adapter.getColumnHead(0)).to.be.instanceOf(Text)
        })
    })

    describe("enumeration", function () {
        it("row heads are enumerated", function () {
            expect(createAdapter().isRowHeadEnumerated()).to.be.true
        })
        it("column heads are enumerated", function () {
            expect(createAdapter().isColumnHeadEnumerated()).to.be.true
        })
    })

    describe("showCell", function () {
        it("shows the value of the cell", function () {
            const model = new GridTableModel(Cell, 2, 2)
            model.setCell(1, 0, new Cell("hello"))
            const adapter = new TestGridAdapter(model)
            const cell = document.createElement("span")

            adapter.showCell(new TablePos(1, 0), cell)

            expect(cell.textContent).to.equal("hello")
        })
        it("clears the cell when there is no data", function () {
            const model = new GridTableModel(Cell, 2, 2)
            model.setCell(0, 0, undefined as any)
            const adapter = new TestGridAdapter(model)
            const cell = document.createElement("span")
            cell.textContent = "stale"

            adapter.showCell(new TablePos(0, 0), cell)

            expect(cell.textContent).to.equal("")
        })
        it("replaces the previous content", function () {
            const model = new GridTableModel(Cell, 1, 1)
            model.setCell(0, 0, new Cell("first"))
            const adapter = new TestGridAdapter(model)
            const cell = document.createElement("span")

            adapter.showCell(new TablePos(0, 0), cell)
            model.setCell(0, 0, new Cell("second"))
            adapter.showCell(new TablePos(0, 0), cell)

            expect(cell.textContent).to.equal("second")
            expect(cell.childNodes.length).to.equal(1)
        })
    })
})
