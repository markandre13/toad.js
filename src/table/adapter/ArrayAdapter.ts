/*
 *  The TOAD JavaScript/TypeScript GUI Library
 *  Copyright (C) 2018-2024 Mark-André Hopf <mhopf@mark13.org>
 *
 *  This program is free software: you can redistribute it and/or modify
 *  it under the terms of the GNU Affero General Public License as published by
 *  the Free Software Foundation, either version 3 of the License, or
 *  (at your option) any later version.
 *
 *  This program is distributed in the hope that it will be useful,
 *  but WITHOUT ANY WARRANTY; without even the implied warranty of
 *  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *  GNU Affero General Public License for more details.
 *
 *  You should have received a copy of the GNU Affero General Public License
 *  along with this program.  If not, see <https://www.gnu.org/licenses/>.
 */

import { ArrayModel } from "../model/ArrayModel"
import { TypedTableAdapter, type InferTypedTableModelParameter } from "./TypedTableAdapter"
import { CELL_CHANGED } from "../TableEvent"

import { TablePos } from "../TablePos"

/**
 * @category Table Adapter
 */
export abstract class ArrayAdapter<
    M extends ArrayModel<any>,
    T = InferTypedTableModelParameter<M>
> extends TypedTableAdapter<M> {
    abstract getColumnHeads(): Array<string> | undefined
    abstract getRow(row: T): Array<keyof T>

    override getColumnHead(col: number): Node | undefined {
        const headers = this.getColumnHeads()
        if (headers === undefined) {
            return undefined
        }
        return document.createTextNode(headers[col])
    }

    override getRowHead(_row: number): Node | undefined {
        return undefined
    }

    override get colCount(): number {
        return this.getRow(this.model?.data[0]).length
    }

    override showCell(pos: TablePos, cell: HTMLSpanElement) {
        const text = this.getField(pos.col, pos.row)
        if (text === undefined) return undefined
        cell.replaceChildren(document.createTextNode(text))
    }

    override editCell(_pos: TablePos, _cell: HTMLSpanElement) {
        // const text = this.getField(col, row)
        // if (text === undefined)
        //     return undefined
        // const model = new TextModel(text)
        // model.modified.add(() => {
        //     this.setField(col, row, model.value)
        // })
        // const view = new Text()
        // view.setModel(model)
        // return view
    }

    protected getField(col: number, row: number): string | undefined {
        if (!this.model) return undefined
        const struct = this.model.data[row]
        const attribute = this.getRow(struct)[col]
        return `${struct[attribute]}`
    }

    protected setField(col: number, row: number, text: string): void {
        if (!this.model) return
        const struct = this.model.data[row]
        const attribute = this.getRow(struct)[col]
        const type = typeof struct[attribute]
        let value: unknown
        switch (type) {
            case "string":
                value = text
                break
            case "number":
                value = Number.parseFloat(text)
                break
            default:
                throw Error(`ArrayAdapter.setField() isn't yet supported for type ${type}`)
        }
        ;(struct as any)[attribute] = value
        this.model.signal.emit({ type: CELL_CHANGED, col, row })
    }
}
