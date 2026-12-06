import { dynamicSystem } from "./starsystem"
import { code } from "./index.source"
import { SpreadsheetModel } from "@toad/table/model/SpreadsheetModel"
import { SpreadsheetAdapter } from "@toad/table/adapter/SpreadsheetAdapter"
import { SpreadsheetCell } from "@toad/table/model/SpreadsheetCell"
import { TableAdapter } from "@toad/table/adapter/TableAdapter"
import { type TreeNode } from "@toad/table/model/TreeNode"
import { TreeAdapter } from "@toad/table/adapter/TreeAdapter"
import { TreeNodeModel } from "@toad/table/model/TreeNodeModel"
import { TablePos } from "@toad/table/TablePos"
import { TableTool } from "@toad/table/TableTool"
import { Table } from "@toad/table/Table"

//
// Application Layer
//

// Spreadsheet

const sheet = [
    ["Name", "Pieces", "Price/Piece", "Price"],
    ["Apple", "=4", "=0.98", "=B2*C2"],
    ["Banana", "=2", "=1.98", "=B3*C3"],
    ["Citrus", "=1", "=1.48", "=B4*C4"],
    ["SUM", "", "", "=SUM(D2:D4)"],
]

const spreadsheet = new SpreadsheetModel(8, 8)
for (let row = 0; row < spreadsheet.rowCount; ++row) {
    for (let col = 0; col < spreadsheet.colCount; ++col) {
        if (row < sheet.length && col < sheet[row].length) {
            spreadsheet.setField(col, row, sheet[row][col])
        }
    }
}
TableAdapter.register(SpreadsheetAdapter, SpreadsheetModel, SpreadsheetCell)

// Tree

class MyNode implements TreeNode {
    label: string
    next?: MyNode
    down?: MyNode
    static counter = 0
    constructor() {
        this.label = `#${MyNode.counter++}`
    }
}

// class MyTreeAdapter extends TreeAdapter<MyNode> {
//     override showCell(pos: TablePos, cell: HTMLSpanElement) {
//         // return this.model && this.treeCell(row, this.model.rows[row].node.label)
//     }
// }

class MyTreeAdapter extends TreeAdapter<MyNode> {
    constructor(model: TreeNodeModel<MyNode>) {
        super(model)
        this.config.seamless = true
    }
    override showCell(pos: TablePos, cell: HTMLSpanElement) {
        if (this.model === undefined) {
            console.log("no model")
            return
        }
        const rowinfo = this.model.rows[pos.row]
        const label = rowinfo.node.label
        super.treeCell(pos, cell, label)
    }
}

TreeAdapter.register(MyTreeAdapter, TreeNodeModel, MyNode)
let tree = new TreeNodeModel(MyNode)
tree.addSiblingAfter(0)
tree.addChildAfter(0)
tree.addChildAfter(1)
tree.addSiblingAfter(2)
tree.addSiblingAfter(1)
tree.addChildAfter(4)
tree.addSiblingAfter(0)

//
// View Layer
//

export default () => (
    <>
        <h3>Table</h3>

        <div class="section">
            <p>While tables are a work in progress, the following should illustrate the intended versatility:</p>
        </div>

        <h4>Editable Array of Records</h4>
        <TableTool />
        <Table style={{ width: "100%", height: "200px" }} model={dynamicSystem} />

        <h4>Spreadsheet</h4>
        <p>
            Field values beginning with '=' define formulas. Valid operators are +, -, *, / and (, )
            and a SUM function for ranges which can be used like this: SUM(A1:B2, 10, C3*2).
        </p>
        <TableTool />
        <Table style={{ width: "100%", height: "200px" }} model={spreadsheet} />

        <h4>Tree</h4>
        <TableTool />
        <Table style={{ width: "320px", height: "200px" }} model={tree} />
        {code}
    </>
)
