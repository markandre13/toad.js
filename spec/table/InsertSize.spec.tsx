import { txBase, txDark, txStatic } from "@toad/util/loadStyle"
import { Table } from "@toad/table/Table"
import { AnimationBase, Animator } from "@toad/util/animation"
import { TableAdapter } from "@toad/table/adapter/TableAdapter"
import { SpreadsheetAdapter } from "@toad/table/adapter/SpreadsheetAdapter"
import { SpreadsheetCell } from "@toad/table/model/SpreadsheetCell"
import { SpreadsheetModel } from "@toad/table/model/SpreadsheetModel"
import { TableFriend } from "@toad/table/detail/TableFriend"
import { replaceChildren } from "toad.jsx"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { sleep } from "../testlib"

function createTable() {
    const model = new SpreadsheetModel(6, 6)
    for (let row = 0; row < 6; ++row) {
        for (let col = 0; col < 6; ++col) {
            model.setField(col, row, `${col}${row}`)
        }
    }
    replaceChildren(document.body, <Table style={{ width: "100%", height: "200px" }} model={model} />)
    return model
}

for (const zoom of ["1", "1.37"]) {
    describe(`inserting into a table at zoom ${zoom}`, function () {
        beforeEach(function () {
            document.body.replaceChildren()
            document.head.replaceChildren(txBase, txStatic, txDark)
            TableAdapter.unbind()
            TableAdapter.register(SpreadsheetAdapter, SpreadsheetModel, SpreadsheetCell)
            AnimationBase.animationFrameCount = 1
            Animator.halt = false
            document.body.style.zoom = zoom
        })
        afterEach(function () {
            document.body.style.zoom = ""
        })
        it("the cells of an inserted column are as high as the cells of the other columns", async function () {
            const model = createTable()
            await sleep(50)
            const table = document.querySelector("tx-table") as Table
            const animated = new Promise<void>((resolve) => {
                table.animationDone = resolve
            })
            model.insertColumn(2, undefined)
            await animated
            await sleep(20)

            const body = new TableFriend(table).body
            const height = (row: number, col: number) => (body.children[col + row * 7] as HTMLElement).getBoundingClientRect().height
            for (let row = 0; row < 6; ++row) {
                expect(height(row, 2), `height of inserted cell in row ${row}`).to.be.closeTo(height(row, 1), 0.5)
            }
        })
        it("the cells of an inserted row are as wide as the cells of the other rows", async function () {
            const model = createTable()
            await sleep(50)
            const table = document.querySelector("tx-table") as Table
            const animated = new Promise<void>((resolve) => {
                table.animationDone = resolve
            })
            model.insertRow(2, undefined)
            await animated
            await sleep(20)

            const body = new TableFriend(table).body
            const width = (row: number, col: number) => (body.children[col + row * 6] as HTMLElement).getBoundingClientRect().width
            for (let col = 0; col < 6; ++col) {
                expect(width(2, col), `width of inserted cell in column ${col}`).to.be.closeTo(width(1, col), 0.5)
            }
        })
    })
}
