import { expect } from 'chai'
import { txBase, txDark, txStatic } from "@toad/util/loadStyle"
import { Tabs, Tab } from "@toad/viewkit/Tab"
import { EnumModel } from '@toad/appkit/EnumModel'

import { getByText, click } from "../testlib"
import { replaceChildren } from 'toad.jsx'
import { beforeEach, describe, it } from 'vitest'

function scrollerOf(tabs: Element): HTMLElement {
    return tabs.shadowRoot!.querySelector(".content") as HTMLElement
}

describe("view", function () {

    beforeEach(async function () {
        document.body.replaceChildren()
        document.head.replaceChildren(txBase, txStatic, txDark)
    })
    describe("visibility events", function() {
        document.addEventListener("visibilitychange", (e) => {
            // console.log(document.visibilityState === DocumentVisibilityState) // ""
            console.log(document.visibilityState) // hidden,visible
        })
        it("the is such an event", function() {
            replaceChildren(document.body, 
                <Tabs>
                    <Tab label="Uno">T1</Tab>
                    <Tab label="Duo">T2</Tab>
                    <Tab label="Tres">T3</Tab>
                </Tabs>
            )
        })
    })

    describe("Tab", function () {
        describe("JSX", function () {
            it("no model, click changes tab", function () {
                replaceChildren(document.body, 
                    <Tabs>
                        <Tab label="Uno">T1</Tab>
                        <Tab label="Duo">T2</Tab>
                        <Tab label="Tres">T3</Tab>
                    </Tabs>
                )
                const t1 = getByText("T1") as HTMLElement
                const t2 = getByText("T2") as HTMLElement
                const t3 = getByText("T3") as HTMLElement

                expect(t1.style.display).to.equal("")
                expect(t2.style.display).to.equal("none")
                expect(t3.style.display).to.equal("none")

                click(getByText("Duo")!)

                expect(t1.style.display).to.equal("none")
                expect(t2.style.display).to.equal("")
                expect(t3.style.display).to.equal("none")
            })
            it("model defines initial tab", function () {

                enum TAB { UNO, DUO, TRES }
                const model = new EnumModel(TAB.DUO, TAB)

                replaceChildren(document.body, 
                    <Tabs model={model}>
                        <Tab value={TAB.UNO} label="Uno">T1</Tab>
                        <Tab value={TAB.DUO} label="Duo">T2</Tab>
                        <Tab value={TAB.TRES} label="Tres">T3</Tab>
                    </Tabs>
                )

                const t1 = getByText("T1") as HTMLElement
                const t2 = getByText("T2") as HTMLElement
                const t3 = getByText("T3") as HTMLElement

                expect(t1.style.display).to.equal("none")
                expect(t2.style.display).to.equal("")
                expect(t3.style.display).to.equal("none")
            })

            it("model changes when active tab changes", function () {

                enum TAB { UNO, DUO, TRES }
                const model = new EnumModel(TAB.UNO, TAB)

                replaceChildren(document.body, 
                    <Tabs model={model}>
                        <Tab value={TAB.UNO} label="Uno">T1</Tab>
                        <Tab value={TAB.DUO} label="Duo">T2</Tab>
                        <Tab value={TAB.TRES} label="Tres">T3</Tab>
                    </Tabs>
                )
                click(getByText("Duo")!)
                expect(model.value).to.equal(TAB.DUO)
            })
        })

        describe("scroll position", function () {
            it("restores the scroll position of a tab when it is activated again", function () {
                replaceChildren(document.body,
                    <Tabs style={{ height: "100px", width: "300px" }}>
                        <Tab label="Uno"><div style={{ height: "1000px" }}>T1</div></Tab>
                        <Tab label="Duo"><div style={{ height: "1000px" }}>T2</div></Tab>
                    </Tabs>
                )
                const scroller = scrollerOf(document.querySelector("tx-tabs")!)

                scroller.scrollTop = 150
                expect(scroller.scrollTop).to.equal(150)

                click(getByText("Duo")!)
                expect(scroller.scrollTop).to.equal(0)

                click(getByText("Uno")!)
                expect(scroller.scrollTop).to.equal(150)
            })

            it("keeps a separate scroll position for each tab", function () {
                replaceChildren(document.body,
                    <Tabs style={{ height: "100px", width: "300px" }}>
                        <Tab label="Uno"><div style={{ height: "1000px" }}>T1</div></Tab>
                        <Tab label="Duo"><div style={{ height: "1000px" }}>T2</div></Tab>
                    </Tabs>
                )
                const scroller = scrollerOf(document.querySelector("tx-tabs")!)

                scroller.scrollTop = 100
                click(getByText("Duo")!)
                scroller.scrollTop = 400
                click(getByText("Uno")!)
                expect(scroller.scrollTop).to.equal(100)
                click(getByText("Duo")!)
                expect(scroller.scrollTop).to.equal(400)
            })

            it("restores the horizontal scroll position", function () {
                replaceChildren(document.body,
                    <Tabs style={{ height: "100px", width: "300px" }}>
                        <Tab label="Uno"><div style={{ width: "1000px" }}>T1</div></Tab>
                        <Tab label="Duo"><div style={{ width: "1000px" }}>T2</div></Tab>
                    </Tabs>
                )
                const scroller = scrollerOf(document.querySelector("tx-tabs")!)

                scroller.scrollLeft = 120
                click(getByText("Duo")!)
                expect(scroller.scrollLeft).to.equal(0)
                click(getByText("Uno")!)
                expect(scroller.scrollLeft).to.equal(120)
            })

            it("starts a tab which was never scrolled at the top", function () {
                replaceChildren(document.body,
                    <Tabs style={{ height: "100px", width: "300px" }}>
                        <Tab label="Uno"><div style={{ height: "1000px" }}>T1</div></Tab>
                        <Tab label="Duo"><div style={{ height: "1000px" }}>T2</div></Tab>
                    </Tabs>
                )
                const scroller = scrollerOf(document.querySelector("tx-tabs")!)

                scroller.scrollTop = 200
                click(getByText("Duo")!)
                expect(scroller.scrollTop).to.equal(0)
            })
        })
    })
})
