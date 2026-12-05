import { expect } from "chai"
import { txBase, txDark, txStatic } from "@toad/util/loadStyle"
import { Table } from "@toad/table/Table"
import { ArrayModel } from "@toad/table/model/ArrayModel"
import { ArrayAdapter } from "@toad/table/adapter/ArrayAdapter"
import { TableAdapter } from "@toad/table/adapter/TableAdapter"
import { SelectionModel } from "@toad/table/model/SelectionModel"
import { replaceChildren } from "toad.jsx"
import { beforeEach, describe, it } from "vitest"

class Item {
    constructor(public a: number = 0) { }
}

class ItemAdapter extends ArrayAdapter<ArrayModel<Item>> {
    override getColumnHeads() {
        return ["a"]
    }
    override getRow(_item: Item): Array<keyof Item> {
        return ["a"]
    }
}
TableAdapter.register(ItemAdapter, ArrayModel, Item)

describe("Table props", function () {
    beforeEach(function () {
        document.body.replaceChildren()
        document.head.replaceChildren(txBase, txStatic, txDark)
    })
    it("sets the model and the selection model", function () {
        const model = new ArrayModel<Item>([new Item(1), new Item(2)], Item)
        const selection = new SelectionModel()
        replaceChildren(document.body, <Table model={model} selectionModel={selection} />)
        const table = document.body.querySelector("tx-table") as Table
        expect(table.model).to.equal(model)
        expect(table.selection).to.equal(selection)
    })
    it("creates a selection model when no model is given", function () {
        replaceChildren(document.body, <Table />)
        const table = document.body.querySelector("tx-table") as Table
        expect(table.model).to.equal(undefined)
        expect(table.selection).to.not.equal(undefined)
    })
})
