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
    // seamless tables do not have the border, but the adjustments still include it,
    // the seamless code compensates for that
    for (const seamless of [false, true]) {
        it(`WIDTH_ADJUST and HEIGHT_ADJUST match the padding and a 1px border of a cell (seamless=${seamless})`, async function () {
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
            const width = px(style.paddingLeft) + px(style.paddingRight) + 2
            const height = px(style.paddingTop) + px(style.paddingBottom) + 2
            expect(table.WIDTH_ADJUST).to.equal(width)
            expect(table.HEIGHT_ADJUST).to.equal(height)
        })
    }
})
