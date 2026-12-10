import { expect } from "chai"
import { beforeEach, describe, it } from "vitest"
import { txBase, txDark, txStatic } from "@toad/util/loadStyle"
import { Table } from "@toad/table/Table"
import { TableAdapter } from "@toad/table/adapter/TableAdapter"
import { type TreeNode } from "@toad/table/model/TreeNode"
import { TreeNodeModel } from "@toad/table/model/TreeNodeModel"
import { TreeAdapter } from "@toad/table/adapter/TreeAdapter"
import { TablePos } from "@toad/table/TablePos"
import { replaceChildren } from "toad.jsx"
import { getTable } from "../util"
import { sleep } from "../../testlib"

class LabeledNode implements TreeNode {
    label = "node"
    next?: LabeledNode
    down?: LabeledNode
}

class LabeledTreeAdapter extends TreeAdapter<LabeledNode> {
    override showCell(pos: TablePos, cell: HTMLSpanElement) {
        if (this.model === undefined) {
            return
        }
        super.showCell(pos, cell)
        const label = document.createElement("span")
        label.textContent = this.model.rows[pos.row].node.label
        cell.appendChild(label)
    }
}

describe("TreeAdapter", function () {
    beforeEach(function () {
        TableAdapter.unbind()
        document.head.replaceChildren(txBase, txStatic, txDark)
    })

    it("the vertical tree lines are drawn at the centers of the boxes, whatever the cell padding", async function () {
        TreeAdapter.register(LabeledTreeAdapter, TreeNodeModel, LabeledNode)
        const model = new TreeNodeModel(LabeledNode)
        model.addSiblingAfter(0)
        model.addChildAfter(0)
        model.addChildAfter(1)
        model.addSiblingAfter(2)
        replaceChildren(document.body, <Table model={model} style={{ width: "300px", height: "300px" }} />)
        await sleep(20)

        const cell = getTable().body.children[0] as HTMLSpanElement
        const box = cell.querySelector("rect")!
        const boxCenter = box.x.baseVal.value + box.width.baseVal.value / 2
        const lineXs = [...cell.style.background.matchAll(/x1='([\d.]+)'/g)].map((m) => parseFloat(m[1]))

        expect(lineXs, "x positions of the tree lines").to.include(boxCenter)
    })
})
