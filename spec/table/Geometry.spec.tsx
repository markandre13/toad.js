import { expect } from "chai"
import { txBase, txDark, txStatic } from "@toad/util/loadStyle"
import { Table } from "@toad/table/Table"
import { TableAdapter } from "@toad/table/adapter/TableAdapter"
import { SpreadsheetAdapter } from "@toad/table/adapter/SpreadsheetAdapter"
import { SpreadsheetCell } from "@toad/table/model/SpreadsheetCell"
import { SpreadsheetModel } from "@toad/table/model/SpreadsheetModel"
import { TableFriend } from "@toad/table/detail/TableFriend"
import { replaceChildren } from "toad.jsx"
import { beforeEach, describe, it } from "vitest"
import { sleep } from "../testlib"
import { getTable, Measure, prepareByColumns } from "./util"

class SeamlessAdapter extends SpreadsheetAdapter<SpreadsheetModel> {
    constructor(model: SpreadsheetModel) {
        super(model)
        this.config.seamless = true
    }
}

function px(value: string) {
    return parseFloat(value)
}

describe("table geometry", function () {
    beforeEach(function () {
        document.body.replaceChildren()
        document.head.replaceChildren(txBase, txStatic, txDark)
        TableAdapter.unbind()
    })
    it("--tx-table-cell-padding changes the padding of the cells", async function () {
        TableAdapter.register(SpreadsheetAdapter, SpreadsheetModel, SpreadsheetCell)
        document.documentElement.style.setProperty("--tx-table-cell-padding", "0 2px")
        try {
            replaceChildren(document.body, <Table model={new SpreadsheetModel(2, 2)} />)
            await sleep()
            const table = document.querySelector("tx-table") as Table
            expect(table.WIDTH_ADJUST).to.equal(2 + 2 + 1 + 1)
            expect(table.HEIGHT_ADJUST).to.equal(0 + 0 + 1 + 1)
        } finally {
            document.documentElement.style.removeProperty("--tx-table-cell-padding")
        }
    })
    it("a class on the table can change --tx-table-cell-padding", async function () {
        TableAdapter.register(SpreadsheetAdapter, SpreadsheetModel, SpreadsheetCell)
        const style = document.createElement("style")
        style.textContent = ".my-table-layout { --tx-table-cell-padding: 0 2px; }"
        document.head.appendChild(style)
        try {
            replaceChildren(document.body, <Table class="my-table-layout" model={new SpreadsheetModel(2, 2)} />)
            await sleep()
            const table = document.querySelector("tx-table") as Table
            expect(table.WIDTH_ADJUST).to.equal(2 + 2 + 1 + 1)
            expect(table.HEIGHT_ADJUST).to.equal(0 + 0 + 1 + 1)
        } finally {
            style.remove()
        }
    })
    it("row heads and column heads have their own padding variables", async function () {
        const root = document.documentElement.style
        root.setProperty("--tx-table-cell-padding", "4px")
        root.setProperty("--tx-table-row-head-padding", "0 10px")
        root.setProperty("--tx-table-col-head-padding", "6px")
        try {
            await prepareByColumns([new Measure(1, 32), new Measure(4, 64)], { rowHeaders: true, columnHeaders: true })
            await sleep(20)
            const table = getTable()
            const rowHead = table.rowHeads!.children[0] as HTMLElement
            const colHead = table.colHeads!.children[0] as HTMLElement
            const body = table.body.children[0] as HTMLElement
            expect(getComputedStyle(rowHead).paddingLeft).to.equal("10px")
            expect(getComputedStyle(colHead).paddingTop).to.equal("6px")
            expect(getComputedStyle(body).paddingLeft).to.equal("4px")
            for (const cell of [rowHead, colHead, body]) {
                const style = getComputedStyle(cell)
                const width = px(style.paddingLeft) + px(style.paddingRight) + px(style.borderLeftWidth) + px(style.borderRightWidth)
                const height = px(style.paddingTop) + px(style.paddingBottom) + px(style.borderTopWidth) + px(style.borderBottomWidth)
                expect(cell.offsetWidth, `width of ${cell.innerText}`).to.equal(px(cell.style.width) + width)
                expect(cell.offsetHeight, `height of ${cell.innerText}`).to.equal(px(cell.style.height) + height)
            }
        } finally {
            root.removeProperty("--tx-table-cell-padding")
            root.removeProperty("--tx-table-row-head-padding")
            root.removeProperty("--tx-table-col-head-padding")
        }
    })
    it("--tx-table-seamless-cell-padding changes the padding of the body cells of seamless tables only", async function () {
        const root = document.documentElement.style
        root.setProperty("--tx-table-cell-padding", "5px 5px")
        root.setProperty("--tx-table-seamless-cell-padding", "0 3px")
        try {
            TableAdapter.register(SeamlessAdapter, SpreadsheetModel, SpreadsheetCell)
            replaceChildren(document.body, <Table model={new SpreadsheetModel(2, 2)} />)
            await sleep()
            const table = document.querySelector("tx-table") as Table
            const seamlessCell = new TableFriend(table).body.children[0] as HTMLElement
            expect(px(getComputedStyle(seamlessCell).paddingTop), "seamless padding top").to.equal(0)
            expect(px(getComputedStyle(seamlessCell).paddingLeft), "seamless padding left").to.equal(3)

            TableAdapter.unbind()
            TableAdapter.register(SpreadsheetAdapter, SpreadsheetModel, SpreadsheetCell)
            replaceChildren(document.body, <Table model={new SpreadsheetModel(2, 2)} />)
            await sleep()
            const other = new TableFriend(document.querySelector("tx-table") as Table).body.children[0] as HTMLElement
            expect(px(getComputedStyle(other).paddingTop), "padding top").to.equal(5)
        } finally {
            root.removeProperty("--tx-table-cell-padding")
            root.removeProperty("--tx-table-seamless-cell-padding")
        }
    })
    it("seamless body cells are as tall as the distance to the next row, without overlap or border", async function () {
        TableAdapter.register(SeamlessAdapter, SpreadsheetModel, SpreadsheetCell)
        replaceChildren(document.body, <Table model={new SpreadsheetModel(2, 2)} />)
        await sleep()
        const body = new TableFriend(document.querySelector("tx-table") as Table).body
        const first = body.children[0].getBoundingClientRect()
        const second = body.children[2].getBoundingClientRect()
        expect(second.top - first.top, "distance between row 0 and row 1").to.equal(first.height)
        expect(body.children[1].getBoundingClientRect().left - first.left, "distance between column 0 and column 1").to.equal(
            first.width
        )
    })
    // seamless tables have no border between the cells, hence the adjustments only include the padding
    for (const seamless of [false, true]) {
        it(`WIDTH_ADJUST and HEIGHT_ADJUST match the padding and, unless seamless, a 1px border of a cell (seamless=${seamless})`, async function () {
            if (seamless) {
                TableAdapter.register(SeamlessAdapter, SpreadsheetModel, SpreadsheetCell)
            } else {
                TableAdapter.register(SpreadsheetAdapter, SpreadsheetModel, SpreadsheetCell)
            }
            const model = new SpreadsheetModel(2, 2)
            replaceChildren(document.body, <Table model={model} />)
            await sleep()
            const table = document.querySelector("tx-table") as Table
            const cell = new TableFriend(table).body.children[0] as HTMLElement
            expect(cell, "body cell").to.not.equal(undefined)
            const style = getComputedStyle(cell)
            const border = seamless ? 0 : 2
            const width = px(style.paddingLeft) + px(style.paddingRight) + border
            const height = px(style.paddingTop) + px(style.paddingBottom) + border
            expect(table.WIDTH_ADJUST).to.equal(width)
            expect(table.HEIGHT_ADJUST).to.equal(height)
        })
    }
})
