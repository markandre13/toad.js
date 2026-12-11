import { expect } from 'chai'
import { amountToShow, scrollIntoView, setAnimationFrameCount } from '@toad/util/scrollIntoView'
import { afterEach, beforeEach, describe, it } from 'vitest'

function spacer(height: number): HTMLDivElement {
    const div = document.createElement("div")
    div.style.height = `${height}px`
    return div
}

function scrollable(height: number): HTMLDivElement {
    const div = document.createElement("div")
    div.style.height = `${height}px`
    div.style.overflow = "auto"
    div.style.position = "relative"
    return div
}

function cell(top: number): HTMLSpanElement {
    const span = document.createElement("span")
    span.style.position = "absolute"
    span.style.top = `${top}px`
    span.style.left = "10px"
    span.style.width = "100px"
    span.style.height = "30px"
    span.tabIndex = 0
    return span
}

// scrollIntoView() animates; wait until the window and the containers stop scrolling
async function settle(...containers: Element[]) {
    let last = ""
    let stable = 0
    for (let i = 0; i < 100 && stable < 3; ++i) {
        await new Promise(resolve => setTimeout(resolve, 50))
        const now = [window.scrollX, window.scrollY, ...containers.map(c => c.scrollTop)].join(",")
        if (now === last) {
            ++stable
        } else {
            stable = 0
            last = now
        }
    }
}

function isFullyInViewport(el: Element): boolean {
    const r = el.getBoundingClientRect()
    return r.top >= 0 && r.bottom <= window.innerHeight && r.left >= 0 && r.right <= window.innerWidth
}

function isFullyInside(el: Element, container: Element): boolean {
    const r = el.getBoundingClientRect()
    const c = container.getBoundingClientRect()
    return r.top >= c.top && r.bottom <= c.bottom && r.left >= c.left && r.right <= c.right
}

describe("util", function () {
    describe("amountToShow()", function () {
        const REGION = 500
        const GAP = 16

        it("returns 0 when the range is fully visible", function () {
            expect(amountToShow(0, 100, 0, REGION)).to.equal(0)
            expect(amountToShow(100, 200, 0, REGION)).to.equal(0)
            expect(amountToShow(400, 500, 0, REGION)).to.equal(0)
        })

        it("returns 0 when the range is visible but close to an edge (no move needed)", function () {
            expect(amountToShow(1, 101, 0, REGION)).to.equal(0)
            expect(amountToShow(399, 499, 0, REGION)).to.equal(0)
        })

        it("moves the content down with GAP when the range starts above the region", function () {
            expect(amountToShow(-50, 50, 0, REGION)).to.equal(50 + GAP)
        })

        it("moves the content up with GAP when the range ends below the region", function () {
            expect(amountToShow(450, 550, 0, REGION)).to.equal(REGION - GAP - 550)
        })

        it("moves a range larger than the region so that it covers the region", function () {
            expect(amountToShow(100, 700, 0, REGION)).to.equal(-100)
            expect(amountToShow(-700, -100, 0, REGION)).to.equal(600)
            expect(amountToShow(-100, 600, 0, REGION)).to.equal(0)
        })
    })

    describe("scrollIntoView() with the real DOM", function () {
        let fixture: HTMLDivElement
        let scroller: HTMLDivElement
        let visibleCell: HTMLSpanElement
        let hiddenCell: HTMLSpanElement

        beforeEach(function () {
            setAnimationFrameCount(0)
            const H = window.innerHeight

            fixture = document.createElement("div")

            const paragraph = document.createElement("p")
            paragraph.textContent = "paragraph above the table"
            paragraph.style.margin = "0"
            paragraph.style.height = "80px"
            fixture.appendChild(paragraph)

            fixture.appendChild(spacer(0.8 * H))

            scroller = scrollable(Math.floor(0.6 * H))
            fixture.appendChild(scroller)

            const content = document.createElement("div")
            content.style.position = "relative"
            content.style.height = "3000px"
            scroller.appendChild(content)

            visibleCell = cell(20)
            content.appendChild(visibleCell)

            hiddenCell = cell(2000)
            content.appendChild(hiddenCell)

            fixture.appendChild(spacer(2 * H))
            document.body.appendChild(fixture)
            window.scrollTo(0, 0)
        })

        afterEach(function () {
            setAnimationFrameCount(468)
            window.scrollTo(0, 0)
            fixture.remove()
        })

        it("does not scroll the page when the cell is already visible, even if the container top is out of view", async function () {
            // place the window so that the container's top edge is above the viewport's bottom half
            window.scrollTo(0, scroller.getBoundingClientRect().top + window.scrollY - 100)
            await settle(scroller)
            const scrollYBefore = window.scrollY
            expect(isFullyInViewport(visibleCell)).to.be.true

            scrollIntoView(visibleCell)
            await settle(scroller)

            expect(window.scrollY).to.equal(scrollYBefore)
            expect(scroller.scrollTop).to.equal(0)
        })

        it("scrolls the container, not the page, to reveal a cell below the visible area", async function () {
            // the container is partly below the window, so only its visible part can be used
            expect(isFullyInViewport(hiddenCell)).to.be.false

            scrollIntoView(hiddenCell)
            await settle(scroller)

            expect(window.scrollY).to.equal(0)
            expect(scroller.scrollTop).to.be.greaterThan(0)
            expect(isFullyInViewport(hiddenCell)).to.be.true
        })
    })

    describe("scrollIntoView() in nested scroll containers", function () {
        let fixture: HTMLDivElement
        let outer: HTMLDivElement
        let inner: HTMLDivElement
        let target: HTMLSpanElement

        // the outer container shows only half the window, the inner one is taller than the outer.
        // innerContent is the height of the inner content, the target is at 2000px within it.
        function build(innerContent: number) {
            setAnimationFrameCount(0)
            const H = window.innerHeight

            fixture = document.createElement("div")

            const paragraph = document.createElement("p")
            paragraph.textContent = "paragraph above the container"
            paragraph.style.margin = "0"
            paragraph.style.height = "80px"
            fixture.appendChild(paragraph)

            outer = scrollable(Math.floor(0.5 * H))
            fixture.appendChild(outer)

            inner = scrollable(Math.floor(1.5 * H))
            outer.appendChild(inner)

            const content = document.createElement("div")
            content.style.position = "relative"
            content.style.height = `${innerContent}px`
            inner.appendChild(content)

            target = cell(2000)
            content.appendChild(target)

            outer.appendChild(spacer(2 * H))
            fixture.appendChild(spacer(2 * H))
            document.body.appendChild(fixture)
            window.scrollTo(0, 0)
        }

        afterEach(function () {
            setAnimationFrameCount(468)
            window.scrollTo(0, 0)
            document.body.style.overflow = ""
            fixture.remove()
        })

        it("scrolls the closest container when it can show the cell", async function () {
            build(2000 + 2 * window.innerHeight)
            expect(isFullyInViewport(target)).to.be.false

            scrollIntoView(target)
            await settle(outer, inner)

            expect(window.scrollY).to.equal(0)
            expect(outer.scrollTop).to.equal(0)
            expect(inner.scrollTop).to.be.greaterThan(0)
            expect(isFullyInside(target, outer)).to.be.true
        })

        it("scrolls the next container when the closest one is at its scroll limit", async function () {
            build(2000 + 60)
            scrollIntoView(target)
            await settle(outer, inner)

            expect(window.scrollY).to.equal(0)
            expect(inner.scrollTop).to.be.greaterThan(0)
            expect(outer.scrollTop).to.be.greaterThan(0)
            expect(isFullyInside(target, outer)).to.be.true
        })

        it("does not scroll the window when it is not scrollable", async function () {
            setAnimationFrameCount(0)
            const H = window.innerHeight
            fixture = document.createElement("div")
            fixture.appendChild(spacer(0.5 * H))
            const plain = document.createElement("div")
            plain.style.position = "relative"
            plain.style.height = `${2 * H}px`
            target = cell(H + 100)
            plain.appendChild(target)
            fixture.appendChild(plain)
            fixture.appendChild(spacer(2 * H))
            document.body.appendChild(fixture)
            document.body.style.overflow = "hidden"
            window.scrollTo(0, 0)
            expect(isFullyInViewport(target)).to.be.false

            scrollIntoView(target)
            await settle()

            expect(window.scrollY).to.equal(0)
        })
    })

    describe("scrollIntoView() through slots and shadow roots", function () {
        const HOST = "scroll-test-slot-host"
        if (customElements.get(HOST) === undefined) {
            customElements.define(HOST, class extends HTMLElement {
                constructor() {
                    super()
                    this.attachShadow({ mode: "open" }).innerHTML =
                        `<div class="content" style="overflow: auto; height: 100%; position: relative"><slot></slot></div>`
                }
            })
        }

        let fixture: HTMLDivElement
        let content: HTMLDivElement
        let target: HTMLSpanElement

        beforeEach(function () {
            setAnimationFrameCount(0)
            const H = window.innerHeight

            fixture = document.createElement("div")
            const paragraph = document.createElement("p")
            paragraph.textContent = "paragraph above the slot host"
            paragraph.style.margin = "0"
            paragraph.style.height = "80px"
            fixture.appendChild(paragraph)

            const host = document.createElement(HOST)
            host.style.display = "block"
            host.style.height = `${Math.floor(0.6 * H)}px`
            fixture.appendChild(host)

            // the light DOM child is slotted into the shadow root's scroll container
            const light = document.createElement("div")
            light.style.position = "relative"
            light.style.height = "3000px"
            host.appendChild(light)

            target = cell(2000)
            light.appendChild(target)

            fixture.appendChild(spacer(2 * H))
            document.body.appendChild(fixture)
            content = host.shadowRoot!.querySelector(".content") as HTMLDivElement
            window.scrollTo(0, 0)
        })

        afterEach(function () {
            setAnimationFrameCount(468)
            window.scrollTo(0, 0)
            fixture.remove()
        })

        it("scrolls the scroll container of the shadow root the element is slotted into", async function () {
            expect(isFullyInViewport(target)).to.be.false

            scrollIntoView(target)
            await settle(content)

            expect(window.scrollY).to.equal(0)
            expect(content.scrollTop).to.be.greaterThan(0)
            expect(isFullyInside(target, content)).to.be.true
        })
    })
})
