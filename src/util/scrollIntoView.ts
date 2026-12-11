/*
 *  The TOAD JavaScript/TypeScript GUI Library
 *  Copyright (C) 2018-2021 Mark-André Hopf <mhopf@mark13.org>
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

let animationFrameCount = 120

export function setAnimationFrameCount(frames: number) {
    animationFrameCount = frames
}

type Box = { left: number, top: number, right: number, bottom: number }

// FIXME: handle concurrent smoothScroll within the same scrollableParent
export function scrollIntoView(element: Element | undefined): void {
    if (element === undefined)
        return
    // console.log(`scrollIntoView(${element})`)
    const scrollableParent = findScrollableParent(element)
    if (scrollableParent === undefined)
        return
    let rect: Box = element.getBoundingClientRect()
    let scrollable: Element | undefined = scrollableParent
    while (scrollable !== undefined && scrollable !== document.body) {
        const area = visibleArea(scrollable)
        if (area.right > area.left && area.bottom > area.top) {
            const {dx, dy} = moveToShow(rect, area)
            if (dx !== 0 || dy !== 0) {
                const startX = scrollable.scrollLeft
                const startY = scrollable.scrollTop
                const x = clamp(startX - dx, 0, scrollable.scrollWidth - scrollable.clientWidth)
                const y = clamp(startY - dy, 0, scrollable.scrollHeight - scrollable.clientHeight)
                smoothScroll(scrollable, x, y)
                rect = offset(rect, startX - x, startY - y)
            }
            const remaining = moveToShow(rect, area)
            if (remaining.dx === 0 && remaining.dy === 0)
                return
        }
        scrollable = findScrollableParent(parentOf(scrollable) ?? document.body)
    }
    if (scrollable === undefined || !isWindowScrollable())
        return
    const viewport = { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight }
    const {dx, dy} = moveToShow(rect, viewport)
    if (dx !== 0 || dy !== 0)
        window.scrollBy({ left: -dx, top: -dy, behavior: 'smooth' })
}

function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max)
}

function offset(rect: Box, dx: number, dy: number): Box {
    return { left: rect.left + dx, right: rect.right + dx, top: rect.top + dy, bottom: rect.bottom + dy }
}

// the body's overflow propagates to the viewport when the html element does not set one
function isWindowScrollable(): boolean {
    const html = window.getComputedStyle(document.documentElement).overflowY
    const overflow = html === 'visible' ? window.getComputedStyle(document.body).overflowY : html
    return overflow !== 'hidden' && overflow !== 'clip'
}

/**
 * the part of the viewport in which the content of scrollable is visible: the client area of scrollable
 * intersected with the client areas of all clipping ancestors and the window.
 */
function visibleArea(scrollable: Element): Box {
    let area = clientBox(scrollable)
    for (let el = parentOf(scrollable); el !== null && el !== document.body; el = parentOf(el)) {
        const style = window.getComputedStyle(el)
        if (style.overflowX !== 'visible' || style.overflowY !== 'visible')
            area = intersect(area, clientBox(el))
    }
    return intersect(area, { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight })
}

function clientBox(el: Element): Box {
    const r = el.getBoundingClientRect()
    const left = r.left + el.clientLeft
    const top = r.top + el.clientTop
    return { left, top, right: left + el.clientWidth, bottom: top + el.clientHeight }
}

function intersect(a: Box, b: Box): Box {
    return {
        left: Math.max(a.left, b.left),
        top: Math.max(a.top, b.top),
        right: Math.min(a.right, b.right),
        bottom: Math.min(a.bottom, b.bottom)
    }
}

/**
 * the distance the content has to move so that the rect shows as much as possible of rect inside area.
 * the content moves by dx, dy, so the scroll position changes by -dx, -dy.
 */
function moveToShow(rect: Box, area: Box): {dx: number, dy: number} {
    return {
        dx: amountToShow(rect.left, rect.right, area.left, area.right),
        dy: amountToShow(rect.top, rect.bottom, area.top, area.bottom)
    }
}

/**
 * returns how far the content has to move so that [start, end] shows as much as possible of
 * [regionStart, regionEnd]. returns 0 if it is already fully visible or covers the whole region.
 */
export function amountToShow(start: number, end: number, regionStart: number, regionEnd: number): number {
    const GAP = 16
    const size = end - start
    const regionSize = regionEnd - regionStart
    if (size <= regionSize) {
        const gap = Math.min(GAP, (regionSize - size) / 2)
        if (start < regionStart)
            return regionStart + gap - start
        if (end > regionEnd)
            return regionEnd - gap - end
        return 0
    }
    if (start > regionStart)
        return regionStart - start
    if (end < regionEnd)
        return regionEnd - end
    return 0
}

const concurrentScroll = new Map<Element, {x:number, y:number}>()

function smoothScroll(scrollable: Element, x: number, y: number): void {

    let activeGoal = concurrentScroll.get(scrollable)
    if (activeGoal === undefined) {
        activeGoal = {x: x, y: y}
        concurrentScroll.set(scrollable, activeGoal)
        // console.log(`initial goal ${x}, ${y}`)
    } else {
        // console.log(`update goal from ${activeGoal.x}, ${activeGoal.y} to ${x}, ${y}`)
        activeGoal.x = x
        activeGoal.y = y
    }

    let startX:number, startY: number
    if (scrollable === document.body) {
        startX = window.scrollX || window.pageXOffset
        startY = window.scrollY || window.pageYOffset
    } else {
        startX = scrollable.scrollLeft
        startY = scrollable.scrollTop
    }
    const deltaX = x - startX
    const deltaY = y - startY
    if (deltaX === 0 && deltaY === 0) {
        // console.log(`no delta, abort smoothScroll from ${startX}, ${startY} to ${x}, ${y}`)
        // console.log(`delete goal`)
        concurrentScroll.delete(scrollable)
        return
    }

    animate( (value: number): boolean => {
        // console.log(`animate active ${activeGoal!.x}, ${activeGoal!.y}, local ${x}, ${y}`)
        if (activeGoal!.x !== x || activeGoal!.y !== y) {
            // console.log("  skip")
            return false
        }

        const nx = startX + value * deltaX
        const ny = startY + value * deltaY

        if (scrollable === document.body) {
            window.scrollTo(nx, ny)
        } else {
            // const ox = scrollable.scrollLeft
            // const oy = scrollable.scrollTop

            scrollable.scrollLeft = nx
            scrollable.scrollTop  = ny
            // @ts-ignore
            // scrollable.foo = `scroll=${nx}, ${ny}`
            // console.log(`set scrollable className=${scrollable.className} from (${ox}, ${oy}) to (${nx}, ${ny}) (now: ${scrollable.scrollLeft}, ${scrollable.scrollTop})`)
        }
        if (value === 1) {
            // console.log(`delete goal`)
            concurrentScroll.delete(scrollable)
        }
        return true
    })
}

let idSource = 0

export function animate(callback: (value: number) => boolean) {
    setTimeout( ()=> { window.requestAnimationFrame(animateStep.bind(window, callback, undefined, undefined)) } , 0)
}

function animateStep(callback: (value: number) => boolean, startTime?: number, id?: number) {
    if (startTime === undefined) {
        startTime = Date.now()
        id = ++idSource
    }

    const time = Date.now()
    let elapsed = animationFrameCount > 0 ? (time - startTime) / animationFrameCount : 1

    elapsed = elapsed > 1 ? 1 : elapsed

    const value = ease(elapsed)
    // console.log(`animate: id=${id}, value=${elapsed}`)
    if (callback(value) === false)
        return
    if (value < 1.0) {
        window.requestAnimationFrame(animateStep.bind(window, callback, startTime, id))
    }
}

function ease(k: number): number {
    return 0.5 * (1 - Math.cos(Math.PI * k))
}

var ROUNDING_TOLERANCE = isMicrosoftBrowser(window.navigator.userAgent) ? 1 : 0

function isMicrosoftBrowser(userAgent: string): boolean {
    const userAgentPatterns = ['MSIE ', 'Trident/', 'Edge/']
    return new RegExp(userAgentPatterns.join('|')).test(userAgent)
}

export function findScrollableParent(el: Element): Element | undefined {
    while (el !== document.body && isScrollable(el) === false) {
        const parent = parentOf(el)
        if (parent === null)
            return undefined
        el = parent
    }
    return el
}

// continues across slots and shadow roots, where parentElement does not lead to the rendered parent
function parentOf(el: Element): Element | null {
    if (el.assignedSlot)
        return el.assignedSlot
    if (el.parentElement !== null)
        return el.parentElement
    const root = el.getRootNode()
    return root instanceof ShadowRoot ? root.host : null
}

export function isScrollable(el: Element): boolean {
    const isScrollableY = hasScrollableSpace(el, "Y") && canOverflow(el, "Y")
    const isScrollableX = hasScrollableSpace(el, "X") && canOverflow(el, "X")
    return isScrollableY || isScrollableX
}

function hasScrollableSpace(el: Element, axis: "X"|"Y"): boolean {
    if (axis === 'X')
        return el.clientWidth + ROUNDING_TOLERANCE < el.scrollWidth
    else
        return el.clientHeight + ROUNDING_TOLERANCE < el.scrollHeight
}

function canOverflow(el: Element, axis: "X"|"Y"): boolean {
    const style = window.getComputedStyle(el, null) as any
    const overflowValue = style['overflow' + axis]
    return overflowValue === 'auto' || overflowValue === 'scroll'
}