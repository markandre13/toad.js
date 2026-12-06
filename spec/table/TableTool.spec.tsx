import { expect } from "chai"
import { txBase, txDark, txStatic } from "@toad/util/loadStyle"
import { Table } from "@toad/table/Table"
import { TableTool } from "@toad/table/TableTool"
import { TableAdapter } from "@toad/table/adapter/TableAdapter"
import { SpreadsheetAdapter } from "@toad/table/adapter/SpreadsheetAdapter"
import { SpreadsheetCell } from "@toad/table/model/SpreadsheetCell"
import { SpreadsheetModel } from "@toad/table/model/SpreadsheetModel"
import { replaceChildren } from "toad.jsx"
import { beforeEach, describe, it } from "vitest"
import { click, sleep } from "../testlib"

describe("TableTool", function () {
    beforeEach(function () {
        document.body.replaceChildren()
        document.head.replaceChildren(txBase, txStatic, txDark)
        TableAdapter.unbind()
        TableAdapter.register(SpreadsheetAdapter, SpreadsheetModel, SpreadsheetCell)
    })
    it("a button keeps the selection of the table", async function () {
        const model = new SpreadsheetModel(8, 8)
        const tool = new TableTool()
        replaceChildren(document.body, <><Table style={{ width: "100%", height: "200px" }} model={model} />{tool}</>)
        await sleep(20)
        const table = document.querySelector("tx-table") as Table
        click((table as any).body.children[2 + 3 * 8])
        expect(table.selection?.col).to.equal(2)
        expect(table.selection?.row).to.equal(3)

        tool.lastActiveTable = table
        tool.buttonAddRowAbove.click()

        expect(table.selection?.col, "column of the selection").to.equal(2)
        expect(table.selection?.row, "row of the selection").to.equal(3)
    })
    it("add column left inserts at the selected column", async function () {
        const model = new SpreadsheetModel(8, 8)
        for (let row = 0; row < 8; ++row) {
            for (let col = 0; col < 8; ++col) {
                model.setField(col, row, `C${col}R${row}`)
            }
        }
        const tool = new TableTool()
        replaceChildren(document.body, <><Table style={{ width: "100%", height: "200px" }} model={model} />{tool}</>)
        await sleep(20)
        const table = document.querySelector("tx-table") as Table
        click((table as any).body.children[2 + 3 * 8])

        tool.lastActiveTable = table
        tool.buttonAddColumnLeft.click()

        expect(model.getField(1, 3)).to.equal("C1R3")
        expect(model.getField(2, 3)).to.equal("")
        expect(model.getField(3, 3)).to.equal("C2R3")
    })
})
