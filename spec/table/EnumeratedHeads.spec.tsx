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

class WideRowHeadAdapter extends SpreadsheetAdapter<SpreadsheetModel> {
    override getRowHead(row: number): Node | undefined {
        return document.createTextNode("W".repeat(10 * row + 1))
    }
}

async function showTable(model: SpreadsheetModel, adapter: any = SpreadsheetAdapter) {
    TableAdapter.unbind()
    TableAdapter.register(adapter, SpreadsheetModel, SpreadsheetCell)
    replaceChildren(document.body, <Table style={{ width: "100%", height: "200px" }} model={model} />)
    await sleep(20)
}

async function animate(action: () => void) {
    const table = getTable()
    const done = new Promise<void>((resolve) => {
        table.animationDone = resolve
    })
    action()
    await done
}

function heads(container: HTMLDivElement): HTMLElement[] {
    return (Array.from(container.children) as HTMLElement[]).filter((head) => !head.classList.contains("fill"))
}

function headTexts(container: HTMLDivElement): string[] {
    return heads(container).map((head) => head.textContent ?? "")
}

function letters(count: number): string[] {
    return Array.from({ length: count }, (_, col) => {
        let str = ""
        let code = col
        while (true) {
            str = `${String.fromCharCode((code % 26) + 0x41)}${str}`
            code = Math.floor(code / 26)
            if (code === 0) break
            code -= 1
        }
        return str
    })
}

function numbers(count: number): string[] {
    return Array.from({ length: count }, (_, row) => `${row + 1}`)
}

describe("table", function () {
    beforeEach(async function () {
        useLegacyCellPadding()
        TableAdapter.unbind()
        AnimationBase.animationFrameCount = 1
        Animator.halt = false
        document.head.replaceChildren(txBase, txStatic, txDark)
    })

    describe("enumerated heads are renumbered", function () {
        it("insert row renumbers the rows following it", async function () {
            const model = new SpreadsheetModel(3, 3)
            await showTable(model)

            await animate(() => model.insertRow(1, undefined))

            const table = getTable()
            expect(headTexts(table.rowHeads)).to.deep.equal(numbers(4))
            expect(headTexts(table.colHeads)).to.deep.equal(letters(3))
        })
        it("insert column renumbers the columns following it", async function () {
            const model = new SpreadsheetModel(3, 3)
            await showTable(model)

            await animate(() => model.insertColumn(1, undefined))

            const table = getTable()
            expect(headTexts(table.colHeads)).to.deep.equal(letters(4))
            expect(headTexts(table.rowHeads)).to.deep.equal(numbers(3))
        })
        it("remove row renumbers the rows following it", async function () {
            const model = new SpreadsheetModel(3, 4)
            await showTable(model)

            await animate(() => model.removeRow(0))

            const table = getTable()
            expect(headTexts(table.rowHeads)).to.deep.equal(numbers(3))
        })
        it("remove column renumbers the columns following it", async function () {
            const model = new SpreadsheetModel(4, 3)
            await showTable(model)

            await animate(() => model.removeColumn(1))

            const table = getTable()
            expect(headTexts(table.colHeads)).to.deep.equal(letters(3))
        })
    })

    describe("enumerated heads are measured", function () {
        it("row head column is wide enough for the renumbered row heads", async function () {
            const model = new SpreadsheetModel(3, 3)
            await showTable(model, WideRowHeadAdapter)

            await animate(() => model.insertRow(0, undefined))

            const table = getTable()
            for (const head of heads(table.rowHeads)) {
                expect(head.scrollWidth, `width of '${head.textContent}'`).to.be.at.most(head.clientWidth)
            }
        })
    })
})
