import { path, svg } from "../util/lsx"

export const chevronPath = "M16 21a.997.997 0 0 1-.707-.293l-7-7a.999.999 0 1 1 1.414-1.414L16 18.586l6.293-6.293a.999.999 0 1 1 1.414 1.414l-7 7A.997.997 0 0 1 16 21"

const calendarPath = "M23 13a1 1 0 0 1 1 1v1h2a1 1 0 0 1 0 2h-2v2h2a1 1 0 0 1 0 2h-2v2h2a1 1 0 0 1 0 2h-2v1a1 1 0 0 1-2 0v-1h-5v1a1 1 0 0 1-2 0v-1h-5v1a1 1 0 0 1-2 0v-1H6a1 1 0 0 1 0-2h2v-2H6a1 1 0 0 1 0-2h2v-2H6a1 1 0 0 1 0-2h2v-1a1 1 0 0 1 2 0v1h5v-1a1 1 0 0 1 2 0v1h5v-1a1 1 0 0 1 1-1Zm-1 8h-5v2h5v-2Zm-7 0h-5v2h5v-2Zm7-4h-5v2h5v-2Zm-7 0h-5v2h5v-2ZM10 1a1 1 0 0 1 1 1v2h10V2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2h3a1 1 0 0 1 1 1v25a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3V2a1 1 0 0 1 1-1Zm19 10H3v18h26V11ZM5 6H3v3h26V6h-2v1a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V6H11v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6Zm4-3H7v3h2V3Zm16 0h-2v3h2V3Z"

function icon(d: string): SVGElement {
    const s = svg(path(d))
    s.setAttribute("viewBox", "0 0 32 32")
    return s
}

/**
 * a chevron pointing down, rotate it by 90 degrees to point left, by -90 degrees to point right
 */
export function chevron(rotate = 0): SVGElement {
    const s = icon(chevronPath)
    if (rotate !== 0) {
        s.style.transform = `rotate(${rotate}deg)`
    }
    return s
}

export function calendarIcon(): SVGElement {
    return icon(calendarPath)
}
