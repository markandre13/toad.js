import { expect } from "chai"
import { describe, it } from "vitest"
import { SpreadsheetAdapter } from "@toad/table/adapter/SpreadsheetAdapter"
import { EditMode } from "@toad/table/adapter/TableAdapter"
import { SpreadsheetModel } from "@toad/table/model/SpreadsheetModel"
import { TablePos } from "@toad/table/TablePos"

function createAdapter(): { model: SpreadsheetModel; adapter: SpreadsheetAdapter<SpreadsheetModel> } {
    const model = new SpreadsheetModel(3, 3)
    const adapter = new SpreadsheetAdapter(model)
    return { model, adapter }
}

function createSpan(text = ""): HTMLSpanElement {
    const cell = document.createElement("span")
    cell.textContent = text
    return cell
}

describe("SpreadsheetAdapter", function () {
    describe("configuration", function () {
        it("edits cells on enter", function () {
            const { adapter } = createAdapter()
            expect(adapter.config.editMode).to.equal(EditMode.EDIT_ON_ENTER)
        })
    })

    describe("headers", function () {
        it("numbers the rows", function () {
            const { adapter } = createAdapter()
            expect(adapter.getRowHead(0)?.textContent).to.equal("1")
            expect(adapter.getRowHead(2)?.textContent).to.equal("3")
        })
        it("letters the columns", function () {
            const { adapter } = createAdapter()
            expect(adapter.getColumnHead(0)?.textContent).to.equal("A")
            expect(adapter.getColumnHead(2)?.textContent).to.equal("C")
        })
        it("has enumerated heads", function () {
            const { adapter } = createAdapter()
            expect(adapter.isRowHeadEnumerated()).to.be.true
            expect(adapter.isColumnHeadEnumerated()).to.be.true
        })
    })

    describe("showCell", function () {
        it("shows the value of a plain field", function () {
            const { model, adapter } = createAdapter()
            model.setField(0, 0, "hello")
            const cell = createSpan()

            adapter.showCell(new TablePos(0, 0), cell)

            expect(cell.textContent).to.equal("hello")
        })
        it("shows the calculated value of a formula", function () {
            const { model, adapter } = createAdapter()
            model.setField(0, 0, "=2*3")
            const cell = createSpan()

            adapter.showCell(new TablePos(0, 0), cell)

            expect(cell.textContent).to.equal("6")
        })
        it("shows an empty cell as empty", function () {
            const { adapter } = createAdapter()
            const cell = createSpan("stale")

            adapter.showCell(new TablePos(1, 1), cell)

            expect(cell.textContent).to.equal("")
        })
        it("marks a cell with an error and shows its input", function () {
            const { model, adapter } = createAdapter()
            model.setField(0, 0, "=A1")
            const cell = createSpan()

            adapter.showCell(new TablePos(0, 0), cell)

            expect(cell.classList.contains("error")).to.be.true
            expect(cell.title).to.contain("Cycle")
            expect(cell.textContent).to.equal("=A1")
        })
        it("marks an incomplete formula as error and shows its input", function () {
            const { model, adapter } = createAdapter()
            model.setField(0, 0, "=1+")
            const cell = createSpan()

            adapter.showCell(new TablePos(0, 0), cell)

            expect(cell.classList.contains("error")).to.be.true
            expect(cell.textContent).to.equal("=1+")
        })
        it("removes the error marking once the formula is valid", function () {
            const { model, adapter } = createAdapter()
            model.setField(0, 0, "=A1")
            const cell = createSpan()
            adapter.showCell(new TablePos(0, 0), cell)

            model.setField(0, 0, "=1+2")
            adapter.showCell(new TablePos(0, 0), cell)

            expect(cell.classList.contains("error")).to.be.false
            expect(cell.title).to.equal("")
            expect(cell.textContent).to.equal("3")
        })
        it("throws when there is no cell to show into", function () {
            const { adapter } = createAdapter()
            expect(() => adapter.showCell(new TablePos(0, 0), undefined as any)).to.throw("showCell(undefined)")
        })
    })

    describe("editCell", function () {
        it("shows the input value of the field", function () {
            const { model, adapter } = createAdapter()
            model.setField(0, 0, "=2*3")
            const cell = createSpan("6")

            adapter.editCell(new TablePos(0, 0), cell)

            expect(cell.innerText).to.equal("=2*3")
        })
        it("leaves an empty field as it is", function () {
            const { adapter } = createAdapter()
            const cell = createSpan("")

            adapter.editCell(new TablePos(1, 1), cell)

            expect(cell.textContent).to.equal("")
        })
    })

    describe("saveCell", function () {
        it("stores the typed text in the model", function () {
            const { model, adapter } = createAdapter()
            const cell = createSpan()
            cell.innerText = "=2*3"

            adapter.saveCell(new TablePos(0, 0), cell)

            expect(model.getField(0, 0)).to.equal("6")
            expect(model.getCell(0, 0)._inputValue).to.equal("=2*3")
        })
        it("shows the calculated value after saving", function () {
            const { adapter } = createAdapter()
            const cell = createSpan()
            cell.innerText = "=2*3"

            adapter.saveCell(new TablePos(0, 0), cell)

            expect(cell.innerText).to.equal("6")
        })
        it("keeps the typed text visible when it is an error", function () {
            const { model, adapter } = createAdapter()
            const cell = createSpan()
            cell.innerText = "=A1"

            adapter.saveCell(new TablePos(0, 0), cell)

            expect(model.getCell(0, 0)._error).to.not.be.undefined
            expect(cell.innerText).to.equal("=A1")
        })
        it("keeps an incomplete formula visible and marked as error", function () {
            const { model, adapter } = createAdapter()
            const cell = createSpan()
            cell.innerText = "=1+"

            adapter.saveCell(new TablePos(0, 0), cell)

            expect(model.getCell(0, 0)._error).to.not.be.undefined
            expect(cell.innerText).to.equal("=1+")
            adapter.showCell(new TablePos(0, 0), cell)
            expect(cell.classList.contains("error")).to.be.true
        })
        it("a reference to an empty cell shows 0", function () {
            const { adapter } = createAdapter()
            const cell = createSpan()
            cell.innerText = "=A2*2"

            adapter.saveCell(new TablePos(1, 0), cell)

            expect(cell.innerText).to.equal("0")
        })
        it("updates the cells depending on the saved one", function () {
            const { model, adapter } = createAdapter()
            model.setField(0, 0, "=5")
            model.setField(1, 0, "=A1*2")
            const cell = createSpan()
            cell.innerText = "=7"

            adapter.saveCell(new TablePos(0, 0), cell)

            expect(model.getField(1, 0)).to.equal("14")
        })
    })
})
