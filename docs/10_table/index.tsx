import { SpreadsheetAdapter } from "@toad/table/adapter/SpreadsheetAdapter"
import { TableAdapter } from "@toad/table/adapter/TableAdapter"
import { TreeAdapter } from "@toad/table/adapter/TreeAdapter"
import { SpreadsheetCell } from "@toad/table/model/SpreadsheetCell"
import { SpreadsheetModel } from "@toad/table/model/SpreadsheetModel"
import { type TreeNode } from "@toad/table/model/TreeNode"
import { TreeNodeModel } from "@toad/table/model/TreeNodeModel"
import { Table } from "@toad/table/Table"
import { TablePos } from "@toad/table/TablePos"
import { TableTool } from "@toad/table/TableTool"
import { code } from "./index.source"
import { dynamicSystem } from "./starsystem"

//
// APPLICATION LAYER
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

const names = [
    "Alfa Whew-Man",
    "Rio Bravo de Janeiro",
    "Charlize Theron Thereafter",
    "Deltawings",
    "Foxtrot & Cha-cha-cha",
    "Erich Gamma",
    "Golf of Mexico"
]

class MyNode implements TreeNode {
    label: string
    next?: MyNode
    down?: MyNode
    static counter = 0
    constructor() {
        this.label = names[MyNode.counter++]
    }
}

let tree = new TreeNodeModel(MyNode)
tree.addSiblingAfter(0)
tree.addChildAfter(0)
tree.addChildAfter(1)
tree.addSiblingAfter(2)
tree.addSiblingAfter(1)
tree.addChildAfter(4)
tree.addSiblingAfter(0)

//
// VIEW LAYER
//

class MyTreeAdapter extends TreeAdapter<MyNode> {
    override showCell(pos: TablePos, cell: HTMLSpanElement) {
        if (this.model === undefined) {
            return
        }
        const rowinfo = this.model.rows[pos.row]
        const label = rowinfo.node.label
        super.treeCell(pos, cell, label)
    }
}
TreeAdapter.register(MyTreeAdapter, TreeNodeModel, MyNode)


export default () => (
    <>
        <h3>Table</h3>

        <div class="section">
            <p>While tables are a work in progress, the following should illustrate the intended versatility:</p>
        </div>

        <h4>Editable Array of Records</h4>
        <TableTool />
        <Table style={{ resize: "vertical" }} model={dynamicSystem} />

        <h4>Spreadsheet</h4>
        <p>
            Field values beginning with '=' define formulas. Valid operators are +, -, *, / and (, )
            and a SUM function for ranges which can be used like this: SUM(A1:B2, 10, C3*2).
        </p>
        <TableTool />
        <Table style={{ resize: "vertical" }} model={spreadsheet} />

        <h4>Tree</h4>
        <TableTool />
        <Table style={{ resize: "vertical" }} model={tree} />

        {code}
    </>
)
