import { expect } from 'chai'
import { txBase, txDark, txStatic } from "@toad/util/loadStyle"
import { TableAdapter } from '@toad/table/adapter/TableAdapter'
import { SpreadsheetAdapter } from '@toad/table/adapter/SpreadsheetAdapter'
import { SpreadsheetModel } from '@toad/table/model/SpreadsheetModel'
import { SpreadsheetCell } from '@toad/table/model/SpreadsheetCell'
import { Table } from '@toad/table/Table'
import { Animator, AnimationBase } from '@toad/util/animation'
import { replaceChildren } from 'toad.jsx'
import { sleep } from "../testlib"
import { getTable, useLegacyCellPadding } from "./util"
import { beforeEach, describe, it } from 'vitest'

function cellText(col: number, row: number): string {
    const table = getTable()
    const index = col + row * table.adapter.colCount
    return table.body.children[index].textContent ?? ""
}

async function animate(action: () => void) {
    const table = getTable()
    const done = new Promise<void>((resolve) => {
        table.animationDone = resolve
    })
    action()
    await done
    await sleep(5)
}

describe("table", function () {
    beforeEach(async function () {
        useLegacyCellPadding()
        TableAdapter.unbind()
        AnimationBase.animationFrameCount = 1
        Animator.halt = false
        document.head.replaceChildren(txBase, txStatic, txDark)
    })

    it("a formula shows the value of its moved reference after a row was inserted", async function () {
        const model = new SpreadsheetModel(2, 2)
        model.setField(0, 0, "=5")
        model.setField(1, 1, "=A1*2")
        TableAdapter.register(SpreadsheetAdapter, SpreadsheetModel, SpreadsheetCell)
        replaceChildren(document.body, <Table style={{ width: "100%", height: "200px" }} model={model} />)
        await sleep(20)

        await animate(() => model.insertRow(0))

        expect(cellText(1, 2)).to.equal("10")
        expect(cellText(0, 1)).to.equal("5")
    })

    it("a formula shows #REF! after a row it refers to was removed", async function () {
        const model = new SpreadsheetModel(2, 3)
        model.setField(0, 0, "=5")
        model.setField(0, 1, "=A1+1")
        TableAdapter.register(SpreadsheetAdapter, SpreadsheetModel, SpreadsheetCell)
        replaceChildren(document.body, <Table style={{ width: "100%", height: "200px" }} model={model} />)
        await sleep(20)

        await animate(() => model.removeRow(0))

        expect(cellText(0, 0)).to.equal("=#REF!+1")
        expect(getTable().body.children[0].classList.contains("error")).to.be.true
    })
    it("a formula keeps showing its value when the row it refers to is removed below it", async function () {
        const model = new SpreadsheetModel(2, 3)
        model.setField(0, 2, "=5")
        model.setField(0, 0, "=A3+1")
        TableAdapter.register(SpreadsheetAdapter, SpreadsheetModel, SpreadsheetCell)
        replaceChildren(document.body, <Table style={{ width: "100%", height: "200px" }} model={model} />)
        await sleep(20)

        await animate(() => model.removeRow(1))

        expect(cellText(0, 0)).to.equal("6")
    })
})
