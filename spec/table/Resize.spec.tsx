import { expect } from "chai"
import { beforeEach, describe, it } from "vitest"
import { userEvent } from "vitest/browser"
import { txBase, txDark, txStatic } from "@toad/util/loadStyle"
import { Table } from "@toad/table/Table"
import { TableAdapter } from "@toad/table/adapter/TableAdapter"
import { AnimationBase, Animator } from "@toad/util/animation"
import { px2float, sleep } from "../testlib"
import { Measure, getTable, prepareByColumns, prepareByRows, useLegacyCellPadding } from "./util"

const SIZES = [new Measure(1, 32), new Measure(4, 64), new Measure(5, 48)]
const HEADERS = { rowHeaders: true, columnHeaders: true }

function anchor() {
    return document.documentElement
}

function centerOf(element: Element) {
    const b = element.getBoundingClientRect()
    const a = anchor().getBoundingClientRect()
    return {
        x: Math.round(b.left + b.width / 2 - a.left),
        y: Math.round(b.top + b.height / 2 - a.top),
    }
}

// pointer events are sent relative to a fixed anchor, because the handle itself moves while it is dragged
async function press(handle: Element) {
    const start = centerOf(handle)
    await userEvent.pointer({ keys: "[MouseLeft>]", target: anchor(), coords: start })
    return start
}

async function moveBy(start: { x: number; y: number }, dx: number, dy: number) {
    await userEvent.pointer({ target: anchor(), coords: { x: start.x + dx, y: start.y + dy } })
}

async function release() {
    await userEvent.pointer({ keys: "[/MouseLeft]" })
}

async function drag(handle: Element, dx: number, dy: number) {
    const start = await press(handle)
    await moveBy(start, dx, dy)
    await release()
    await sleep(20)
}

function style(element: Element, property: "left" | "top" | "width" | "height") {
    return px2float((element as HTMLElement).style[property])
}

function rect(element: Element) {
    const b = element.getBoundingClientRect()
    return { left: b.left, top: b.top }
}

function geometry() {
    const table = getTable()
    const colCount = table.adapter.colCount
    const body = Array.from(table.body.children)
    return {
        colCount,
        colHeads: Array.from(table.colHeads!.children).map((e) => ({
            left: style(e, "left"),
            width: style(e, "width"),
        })),
        colHandles: Array.from(table.colResizeHandles!.children).map((e) => style(e, "left")),
        rowHeads: Array.from(table.rowHeads!.children).map((e) => ({
            top: style(e, "top"),
            height: style(e, "height"),
        })),
        rowHandles: Array.from(table.rowResizeHandles!.children).map((e) => style(e, "top")),
        body: body.map((e) => ({
            left: style(e, "left"),
            top: style(e, "top"),
            width: style(e, "width"),
            height: style(e, "height"),
        })),
    }
}

function cellAt(g: ReturnType<typeof geometry>, col: number, row: number) {
    return g.body[row * g.colCount + col]
}

describe("table head resize", function () {
    beforeEach(async function () {
        useLegacyCellPadding()
        TableAdapter.unbind()
        Table.maskColor = `rgba(0,0,128,0.3)`
        Table.splitColor = `rgba(255,128,0,0.5)`
        AnimationBase.animationFrameCount = 1
        Animator.halt = true
        document.head.replaceChildren(txBase, txStatic, txDark)
    })

    describe("column head resize", function () {
        it("dragging a handle to the right widens the column head and the body cells of that column", async function () {
            await prepareByColumns(SIZES, HEADERS)
            await sleep(20)
            const before = geometry()

            await drag(getTable().colResizeHandles!.children[0], 20, 0)

            const after = geometry()
            expect(after.colHeads[0].width).to.be.closeTo(before.colHeads[0].width + 20, 0.5)
            for (let row = 0; row < 2; ++row) {
                expect(cellAt(after, 0, row).width, `cell (0,${row}) width`).to.be.closeTo(
                    cellAt(before, 0, row).width + 20,
                    0.5
                )
            }
        })

        it("the columns right of the dragged handle move by the drag distance", async function () {
            await prepareByColumns(SIZES, HEADERS)
            await sleep(20)
            const before = geometry()

            await drag(getTable().colResizeHandles!.children[0], 20, 0)

            const after = geometry()
            for (let col = 1; col < 3; ++col) {
                expect(after.colHeads[col].left, `column head ${col} left`).to.be.closeTo(before.colHeads[col].left + 20, 0.5)
                expect(after.colHeads[col].width, `column head ${col} width`).to.be.closeTo(before.colHeads[col].width, 0.5)
                for (let row = 0; row < 2; ++row) {
                    expect(cellAt(after, col, row).left, `cell (${col},${row}) left`).to.be.closeTo(
                        cellAt(before, col, row).left + 20,
                        0.5
                    )
                    expect(cellAt(after, col, row).width, `cell (${col},${row}) width`).to.be.closeTo(
                        cellAt(before, col, row).width,
                        0.5
                    )
                }
            }
            for (let idx = 0; idx < after.colHandles.length; ++idx) {
                expect(after.colHandles[idx], `column handle ${idx} left`).to.be.closeTo(before.colHandles[idx] + 20, 0.5)
            }
        })

        it("dragging a handle to the left narrows the column head and the body cells of that column", async function () {
            await prepareByColumns(SIZES, HEADERS)
            await sleep(20)
            const before = geometry()

            await drag(getTable().colResizeHandles!.children[1], -10, 0)

            const after = geometry()
            expect(after.colHeads[1].width).to.be.closeTo(before.colHeads[1].width - 10, 0.5)
            for (let row = 0; row < 2; ++row) {
                expect(cellAt(after, 1, row).width, `cell (1,${row}) width`).to.be.closeTo(
                    cellAt(before, 1, row).width - 10,
                    0.5
                )
                expect(cellAt(after, 2, row).left, `cell (2,${row}) left`).to.be.closeTo(
                    cellAt(before, 2, row).left - 10,
                    0.5
                )
            }
        })

        it("column heads stay aligned with their body cells after dragging several handles", async function () {
            await prepareByColumns(SIZES, HEADERS)
            await sleep(20)

            await drag(getTable().colResizeHandles!.children[0], 20, 0)
            await drag(getTable().colResizeHandles!.children[1], -10, 0)

            const g = geometry()
            for (let col = 0; col < g.colCount; ++col) {
                expect(g.colHeads[col].left, `column head ${col} left`).to.be.closeTo(cellAt(g, col, 0).left, 0.5)
                expect(g.colHeads[col].width, `column head ${col} width`).to.be.closeTo(cellAt(g, col, 0).width, 0.5)
            }
        })

        it("the body follows the pointer while the handle is held", async function () {
            await prepareByColumns(SIZES, HEADERS)
            await sleep(20)
            const cell = getTable().body.children[1] as HTMLElement
            const head = getTable().colHeads!.children[1]
            const headBefore = rect(head)
            const cellBefore = rect(cell)

            const start = await press(getTable().colResizeHandles!.children[0])
            await moveBy(start, 20, 0)

            expect(rect(cell).left, "cell (1,0) left while dragging").to.be.closeTo(cellBefore.left + 20, 1)
            expect(rect(head).left, "column head 1 left while dragging").to.be.closeTo(
                headBefore.left + 20,
                1
            )
            await release()
        })
    })

    describe("row head resize", function () {
        it("dragging a handle down heightens the row head and the body cells of that row", async function () {
            await prepareByRows(SIZES, HEADERS)
            await sleep(20)
            const before = geometry()

            await drag(getTable().rowResizeHandles!.children[0], 0, 20)

            const after = geometry()
            expect(after.rowHeads[0].height).to.be.closeTo(before.rowHeads[0].height + 20, 0.5)
            for (let col = 0; col < 2; ++col) {
                expect(cellAt(after, col, 0).height, `cell (${col},0) height`).to.be.closeTo(
                    cellAt(before, col, 0).height + 20,
                    0.5
                )
            }
        })

        it("the rows below the dragged handle move by the drag distance", async function () {
            await prepareByRows(SIZES, HEADERS)
            await sleep(20)
            const before = geometry()

            await drag(getTable().rowResizeHandles!.children[0], 0, 20)

            const after = geometry()
            for (let row = 1; row < 3; ++row) {
                expect(after.rowHeads[row].top, `row head ${row} top`).to.be.closeTo(before.rowHeads[row].top + 20, 0.5)
                expect(after.rowHeads[row].height, `row head ${row} height`).to.be.closeTo(before.rowHeads[row].height, 0.5)
                for (let col = 0; col < 2; ++col) {
                    expect(cellAt(after, col, row).top, `cell (${col},${row}) top`).to.be.closeTo(
                        cellAt(before, col, row).top + 20,
                        0.5
                    )
                    expect(cellAt(after, col, row).height, `cell (${col},${row}) height`).to.be.closeTo(
                        cellAt(before, col, row).height,
                        0.5
                    )
                }
            }
            for (let idx = 0; idx < after.rowHandles.length; ++idx) {
                expect(after.rowHandles[idx], `row handle ${idx} top`).to.be.closeTo(before.rowHandles[idx] + 20, 0.5)
            }
        })

        it("dragging a handle up narrows the row head and the body cells of that row", async function () {
            await prepareByRows(SIZES, HEADERS)
            await sleep(20)
            const before = geometry()

            await drag(getTable().rowResizeHandles!.children[1], 0, -10)

            const after = geometry()
            expect(after.rowHeads[1].height).to.be.closeTo(before.rowHeads[1].height - 10, 0.5)
            for (let col = 0; col < 2; ++col) {
                expect(cellAt(after, col, 1).height, `cell (${col},1) height`).to.be.closeTo(
                    cellAt(before, col, 1).height - 10,
                    0.5
                )
                expect(cellAt(after, col, 2).top, `cell (${col},2) top`).to.be.closeTo(
                    cellAt(before, col, 2).top - 10,
                    0.5
                )
            }
        })

        it("row heads stay aligned with their body cells after dragging several handles", async function () {
            await prepareByRows(SIZES, HEADERS)
            await sleep(20)

            await drag(getTable().rowResizeHandles!.children[0], 0, 20)
            await drag(getTable().rowResizeHandles!.children[1], 0, -10)

            const g = geometry()
            for (let row = 0; row < 3; ++row) {
                expect(g.rowHeads[row].top, `row head ${row} top`).to.be.closeTo(cellAt(g, 0, row).top, 0.5)
                expect(g.rowHeads[row].height, `row head ${row} height`).to.be.closeTo(cellAt(g, 0, row).height, 0.5)
            }
        })

        it("the body follows the pointer while the handle is held", async function () {
            await prepareByRows(SIZES, HEADERS)
            await sleep(20)
            const cell = getTable().body.children[2] as HTMLElement
            const head = getTable().rowHeads!.children[1]
            const headBefore = rect(head)
            const cellBefore = rect(cell)

            const start = await press(getTable().rowResizeHandles!.children[0])
            await moveBy(start, 0, 20)

            expect(rect(cell).top, "cell (0,1) top while dragging").to.be.closeTo(cellBefore.top + 20, 1)
            expect(rect(head).top, "row head 1 top while dragging").to.be.closeTo(
                headBefore.top + 20,
                1
            )
            await release()
        })
    })
})
