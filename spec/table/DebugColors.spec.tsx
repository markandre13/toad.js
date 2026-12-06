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

describe("table debug colors", function () {
    beforeEach(function () {
        document.body.replaceChildren()
        document.head.replaceChildren(txBase, txStatic, txDark)
        TableAdapter.unbind()
        TableAdapter.register(SpreadsheetAdapter, SpreadsheetModel, SpreadsheetCell)
    })
    it("gives the body cells a random background when Table.debugCellColors is set", async function () {
        Table.debugCellColors = true
        try {
            replaceChildren(document.body, <Table model={new SpreadsheetModel(3, 3)} />)
            await sleep(20)
            const body = new TableFriend(document.querySelector("tx-table") as Table).body
            const colors = [...body.children].map((cell) => (cell as HTMLElement).style.backgroundColor)
            for (const color of colors) {
                expect(color).to.not.equal("")
            }
            expect(new Set(colors).size).to.be.greaterThan(1)
        } finally {
            Table.debugCellColors = false
        }
    })
    it("does not color the cells by default", async function () {
        expect(Table.debugCellColors).to.equal(false)
        replaceChildren(document.body, <Table model={new SpreadsheetModel(3, 3)} />)
        await sleep(20)
        const body = new TableFriend(document.querySelector("tx-table") as Table).body
        for (const cell of body.children) {
            expect((cell as HTMLElement).style.backgroundColor).to.equal("")
        }
    })
})
