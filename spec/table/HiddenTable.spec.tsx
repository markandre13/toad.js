import { expect } from 'chai'
import { txBase, txDark, txStatic } from "@toad/util/loadStyle"
import { TableAdapter } from '@toad/table/adapter/TableAdapter'
import { SpreadsheetAdapter } from '@toad/table/adapter/SpreadsheetAdapter'
import { SpreadsheetModel } from '@toad/table/model/SpreadsheetModel'
import { SpreadsheetCell } from '@toad/table/model/SpreadsheetCell'
import { Animator, AnimationBase } from '@toad/util/animation'
import { replaceChildren } from 'toad.jsx'
import { sleep } from "../testlib"
import { useLegacyCellPadding } from "./util"
import { beforeEach, describe, it } from 'vitest'
import { Table } from '@toad/table/Table'

describe("table", function () {
    beforeEach(async function () {
        useLegacyCellPadding()
        TableAdapter.unbind()
        AnimationBase.animationFrameCount = 1
        Animator.halt = false
        document.head.replaceChildren(txBase, txStatic, txDark)
    })

    it("a table in a hidden container is laid out with the sizes of its cells once it is shown", async function () {
        TableAdapter.register(SpreadsheetAdapter, SpreadsheetModel, SpreadsheetCell)
        const model = new SpreadsheetModel(3, 3)
        model.setField(0, 0, "Name")
        model.setField(1, 0, "=4")
        replaceChildren(document.body, <div style={{ display: "none" }}>
            <Table style={{ width: "100%", height: "200px" }} model={model} />
        </div>)
        await sleep(20)
        const hidden = document.body.firstElementChild as HTMLElement
        hidden.style.display = ""
        await sleep(50)

        const table = document.querySelector("tx-table") as any as Table
        const adjust = table.WIDTH_ADJUST
        const cells = Array.from((table as any).body.children) as HTMLElement[]
        expect(cells.length, "cells are laid out").to.equal(9)
        for (const cell of cells) {
            const box = cell.getBoundingClientRect().width
            expect(box - parseFloat(cell.style.width), "cell box is its style width plus the adjustment").to.be.closeTo(adjust, 0.5)
        }
        const first = cells[0].getBoundingClientRect()
        const second = cells[1].getBoundingClientRect()
        expect(first.x + first.width - second.x, "neighbouring cells overlap by their border only").to.be.at.most(1.5)
    })
})
