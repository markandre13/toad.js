import { type ZonedDateTimeModel } from "../appkit/ZonedDateTimeModel"
import { array, button, div, input, span, text } from "../util/lsx"
import txTimePickerCss from "../style/tx-timepicker.css?inline"
import { specialStyle } from "../style/tx-special"
import { chevron } from "./Icons"
import * as popups from "./popup"
import { ModelView, type ModelViewProps } from "./ModelView"
import { txHost } from "../style/tx-host"
import { placePopupVertical } from "./detail/menu/PopupMenu"

const txTimePicker = new CSSStyleSheet()
txTimePicker.replaceSync(txTimePickerCss + specialStyle)

/** the wheel has 24 hours, 12 five minute steps, one step is 15 degrees */
const WHEEL_STEP = 15
/** a pointer move of this many pixels or less is a small move */
const SMALL_MOVE_PX = 1
/** beyond the top and bottom of the wheel, the wheel turns this many degrees for each pixel the pointer moves */
const EDGE_DEGREES_PER_PIXEL = 1
const WHEEL_RADIUS = 115
const WHEEL_PERSPECTIVE = 200
const WHEEL_TOP = 100

function mod(n: number, m: number): number {
    return ((n % m) + m) % m
}

/**
 * the screen y of the point of the wheel at the angle phi (degrees), relative to the top of the wheel's container.
 * the wheel is rotated by translateZ(-100px) rotateX(rotation) inside a perspective of 200px, see tx-timepicker.css
 */
export function screenY(phi: number): number {
    // turn the angle from degrees into radians, which is what sin and cos use
    const r = phi * Math.PI / 180
    // the point sits on the drum: it is up or down by WHEEL_RADIUS * sin(r), and its distance from the front of the drum is WHEEL_RADIUS * cos(r)
    // the drum is pushed 100px away from you, so z is how far the point is from the front
    const z = WHEEL_RADIUS * Math.cos(r) - 100
    // farther things look smaller, so the height is scaled by WHEEL_PERSPECTIVE / (WHEEL_PERSPECTIVE - z)
    // screen y counts down from the top, so we subtract the scaled height from WHEEL_TOP
    return WHEEL_TOP - WHEEL_RADIUS * Math.sin(r) * WHEEL_PERSPECTIVE / (WHEEL_PERSPECTIVE - z)
}

/** the largest angle at which screenY() is still monotonic, beyond it the wheel folds back */
const MAX_PHI = Math.acos(WHEEL_RADIUS / 300) * 180 / Math.PI

/**
 * the angle of the wheel point at the screen y, the inverse of screenY().
 * it solves a * cos(phi) + b * sin(phi) = c for phi, see the comments in the function.
 */
export function screenAngle(y: number): number {
    // if the height is off the visible part of the drum, use the nearest visible height instead
    y = Math.min(Math.max(y, screenY(MAX_PHI)), screenY(-MAX_PHI))
    // d is how far the height is below the top of the drum
    const d = y - WHEEL_TOP
    // we know the height and want the angle, so we write the screenY formula as an equation in the angle
    // after rearranging: a * cos(angle) + b * sin(angle) = c, where a, b and c are just numbers we can work out from d
    const a = WHEEL_RADIUS * d
    const b = -WHEEL_RADIUS * WHEEL_PERSPECTIVE
    const c = (WHEEL_PERSPECTIVE + 100) * d
    // any mix like a * cos(angle) + b * sin(angle) is one wave shifted by some amount: size * cos(angle - shift)
    // rho is the size of the wave and alpha is the shift
    const alpha = Math.atan2(b, a)
    // so the wave's cosine must equal c / rho, and the angle is the shift plus or minus the angle whose cosine is c / rho
    // the value is kept between -1 and 1, because only that range has a cosine, and rounding can push it slightly outside
    const beta = Math.acos(Math.max(-1, Math.min(1, c / Math.hypot(a, b))))
    // there are two answers: one on the front of the drum and one on the back. the one closest to the shift is the one you can see
    const phi = Math.abs(alpha - beta) < Math.abs(alpha + beta) ? alpha - beta : alpha + beta
    // tidy the angle so it is between -180 and 180 degrees, and convert it from radians back to degrees
    return Math.atan2(Math.sin(phi), Math.cos(phi)) * 180 / Math.PI
}

/** true when the screen y is beyond the part of the wheel which is visible without folding */
function isBeyondEdge(y: number): boolean {
    return y < screenY(MAX_PHI) || y > screenY(-MAX_PHI)
}

function pad(n: number): string {
    return n.toString().padStart(2, "0")
}

function wheel(x: number, z: number, label: (i: number) => string): HTMLDivElement {
    const w = div(...array(24, (i) => {
        const l = div(text(label(i)))
        l.classList.add("tx-timepicker-wheel-label")
        l.style.transform = `translateX(calc(${x}px * var(--tx-timepicker-scale))) translateY(85px) rotateX(${-i / 24 * 360}deg) translateZ(${z}px)`
        return l
    }))
    w.classList.add("tx-timepicker-wheel")
    return w
}

/**
 * @category View
 *
 * Edits the hour and minute of a ZonedDateTimeModel. The hour and the minute can be typed,
 * changed with the arrow keys or the mouse wheel, or picked from wheels in a popup.
 */
export class TimePicker extends ModelView<ZonedDateTimeModel> {
    private root: HTMLSpanElement
    private hours: HTMLInputElement
    private minutes: HTMLInputElement
    private popup: HTMLDivElement
    private hourWheel0: HTMLDivElement
    private hourWheel1: HTMLDivElement
    private minuteWheel0: HTMLDivElement
    private minuteWheel1: HTMLDivElement
    private wheelContainer: HTMLSpanElement
    private hourRotation = 0
    private minuteRotation = 0
    private downIsHour = false
    /** the wheel's angle at the press, the angle of the wheel point under the pointer, and the pointer's last y */
    private downR = 0
    private downPhi = 0
    private lastY = 0

    constructor(init?: ModelViewProps<ZonedDateTimeModel>) {
        super(init)

        this.hours = input()
        this.hours.maxLength = 2
        this.hours.pattern = "(1[012]|0[1-9])"
        this.hours.onkeydown = (ev) => this.hourKeyDown(ev)
        this.hours.onbeforeinput = (ev) => this.digitsOnly(ev)
        this.hours.onwheel = (ev) => this.hourWheel(ev)
        this.hours.onblur = () => this.hourBlur()

        this.minutes = input()
        this.minutes.maxLength = 2
        this.minutes.pattern = "(1[012345]|0[1-9])"
        this.minutes.onkeydown = (ev) => this.minuteKeyDown(ev)
        this.minutes.onbeforeinput = (ev) => this.digitsOnly(ev)
        this.minutes.onwheel = (ev) => this.minuteWheel(ev)
        this.minutes.onblur = () => this.minuteBlur()

        const toggle = button(chevron())
        // the hour and minute fields are the tab stops, space on them opens the popup
        toggle.tabIndex = -1
        this.root = span(this.hours, text(":"), this.minutes, toggle)
        // a click into the picker opens or closes the popup, the button's space key sends a click too
        this.root.onclick = () => this.togglePopup()
        this.root.classList.add("tx-timepicker")

        this.hourWheel0 = wheel(25, 115, (i) => pad(i))
        this.minuteWheel0 = wheel(75, 115, (i) => pad(i * 5 % 60))
        this.hourWheel1 = wheel(25, 125, (i) => pad(i))
        this.minuteWheel1 = wheel(75, 125, (i) => pad(i * 5 % 60))

        const container = span(this.hourWheel0, this.minuteWheel0)
        container.classList.add("tx-timepicker-wheel-container")
        this.wheelContainer = container
        const focusWheels = span(this.hourWheel1, this.minuteWheel1)
        focusWheels.classList.add("tx-timepicker-focus")
        const focus = span(focusWheels)
        focus.classList.add("tx-timepicker-focus-container")

        this.popup = div(container, focus)
        this.popup.classList.add("tx-timepicker-wheel-box")
        this.popup.onmousedown = (ev) => ev.preventDefault()
        this.popup.onwheel = (ev) => this.popupWheel(ev)
        this.popup.onpointerdown = (ev) => this.popupDown(ev)
        this.popup.onpointermove = (ev) => this.popupMove(ev)
        this.popup.onpointerup = (ev) => this.popupUp(ev)

        this.addEventListener("focusout", (ev) => this.focusOut(ev))
        this.addEventListener("keydown", (ev) => {
            if (ev.key === "Escape" && !this.isPopupClosed()) {
                this.closePopup()
            }
        })
        this.attachShadow({ mode: "open" })
        this.shadowRoot!.adoptedStyleSheets = [txHost, txTimePicker]
        this.shadowRoot!.replaceChildren(this.root, this.popup)
    }

    /**
     * the model when its value is known, the hours and minutes can only be read and changed then
     */
    private known(): ZonedDateTimeModel | undefined {
        const model = this.model
        return model === undefined || model.isUnknown() || model.isLoading() ? undefined : model
    }

    override updateView() {
        const model = this.model
        if (model === undefined) {
            return
        }
        this.root.classList.toggle("tx-error", model.error !== undefined)
        model.applySpecialStyle(this.root)
        this.hours.disabled = !model.enabled
        this.minutes.disabled = !model.enabled
        const known = this.known()
        if (known === undefined) {
            this.hours.value = ""
            this.minutes.value = ""
            return
        }
        this.hours.value = pad(known.hour)
        this.minutes.value = pad(known.minute)
        this.updateWheels()
    }

    override disconnectedCallback() {
        super.disconnectedCallback()
        this.closePopup()
    }

    //
    // keys and wheel of the input fields
    //

    /**
     * only decimal digits can be typed or pasted into the hour and minute fields
     */
    private digitsOnly(ev: InputEvent) {
        if (!ev.inputType.startsWith("insert")) {
            return
        }
        const text = ev.data ?? ev.dataTransfer?.getData("text/plain") ?? ""
        if (/\D/.test(text)) {
            ev.preventDefault()
        }
    }

    private hourKeyDown(ev: KeyboardEvent) {
        switch (ev.key) {
            case " ": {
                ev.preventDefault()
                this.togglePopup()
            } break
            case "Enter": {
                this.focusMinutes()
                ev.preventDefault()
            } break
            case "ArrowRight": {
                if (this.hours.selectionStart === 2 && this.hours.selectionEnd === 2) {
                    this.focusMinutes()
                    ev.preventDefault()
                }
            } break
            case "ArrowUp": {
                ev.preventDefault()
                this.decreaseHour()
            } break
            case "ArrowDown": {
                ev.preventDefault()
                this.increaseHour()
            } break
        }
    }
    private minuteKeyDown(ev: KeyboardEvent) {
        switch (ev.key) {
            case " ": {
                ev.preventDefault()
                this.togglePopup()
            } break
            case "ArrowLeft": {
                if (this.minutes.selectionStart === 0 && this.minutes.selectionEnd === 0) {
                    this.hours.focus()
                    this.minutes.setSelectionRange(2, 2)
                    ev.preventDefault()
                }
            } break
            case "ArrowUp": {
                ev.preventDefault()
                this.decreaseMinute()
            } break
            case "ArrowDown": {
                ev.preventDefault()
                this.increaseMinute()
            } break
        }
    }
    private focusMinutes() {
        this.minutes.focus()
        this.minutes.setSelectionRange(0, 0)
    }
    private hourWheel(ev: WheelEvent) {
        ev.preventDefault()
        if (ev.deltaY < 0) {
            this.decreaseHour()
        } else {
            this.increaseHour()
        }
    }
    private minuteWheel(ev: WheelEvent) {
        ev.preventDefault()
        if (ev.deltaY < 0) {
            this.decreaseMinute()
        } else {
            this.increaseMinute()
        }
    }

    //
    // model changes
    //

    private decreaseMinute() {
        const model = this.known()
        if (model === undefined) return
        if (model.minute > 5) {
            model.minute = Math.round(model.minute / 5 - 1) * 5
        } else {
            model.minute = 55
        }
    }
    private increaseMinute() {
        const model = this.known()
        if (model === undefined) return
        if (model.minute < 55) {
            model.minute = Math.round(model.minute / 5 + 1) * 5
        } else {
            model.minute = 0
        }
    }
    private decreaseHour() {
        const model = this.known()
        if (model === undefined) return
        if (model.hour > 0) {
            --model.hour
        } else {
            model.hour = 23
        }
    }
    private increaseHour() {
        const model = this.known()
        if (model === undefined) return
        if (model.hour < 23) {
            ++model.hour
        } else {
            model.hour = 0
        }
    }

    //
    // focus and blur
    //

    private hourBlur() {
        const hour = parseInt(this.hours.value)
        const model = this.known()
        if (model !== undefined && hour >= 0 && hour <= 23) {
            model.hour = hour
        }
        this.updateView()
    }
    private minuteBlur() {
        const minute = parseInt(this.minutes.value)
        const model = this.known()
        if (model !== undefined && minute >= 0 && minute <= 59) {
            model.minute = minute
        }
        this.updateView()
    }
    /**
     * the popup closes when the focus leaves the picker
     */
    private focusOut(ev: FocusEvent) {
        const target = ev.relatedTarget
        if (target instanceof Node && (target === this || this.shadowRoot!.contains(target))) {
            return
        }
        this.closePopup()
    }

    //
    // popup
    //

    private isPopupClosed(): boolean {
        return this.popup.style.display !== "block"
    }
    private openPopup() {
        // the wheels are laid out for 150px, the popup takes the width of the picker
        const width = this.root.getBoundingClientRect().width
        this.popup.style.width = `${width}px`
        this.popup.style.setProperty("--tx-timepicker-scale", `${width / 150}`)
        placePopupVertical(this.root, this.popup)
        this.popup.style.display = "block"
        popups.openPopup(this, this.popup, () => this.closePopup())
    }
    private closePopup() {
        this.popup.style.display = ""
        popups.closePopup(this.popup)
    }
    private togglePopup() {
        if (this.isPopupClosed()) {
            if (this.model !== undefined && !this.model.enabled) {
                return
            }
            this.openPopup()
        } else {
            this.closePopup()
        }
    }

    //
    // wheels in the popup
    //

    private updateWheels() {
        const model = this.known()
        if (model === undefined) return
        this.hourRotation = model.hour / 24 * 360
        this.minuteRotation = model.minute * 3
        this.setWheels()
    }
    private setWheels() {
        for (const w of [this.hourWheel0, this.hourWheel1]) {
            w.style.transform = `translateZ(-100px) rotateX(${this.hourRotation}deg)`
        }
        for (const w of [this.minuteWheel0, this.minuteWheel1]) {
            w.style.transform = `translateZ(-100px) rotateX(${this.minuteRotation}deg)`
        }
    }
    private isHour(ev: PointerEvent | WheelEvent): boolean {
        const r = this.popup.getBoundingClientRect()
        const w = r.right - r.left
        const x = ev.clientX - r.left
        return x < w / 2
    }
    private popupWheel(ev: WheelEvent) {
        if (this.isHour(ev)) {
            this.hourWheel(ev)
        } else {
            this.minuteWheel(ev)
        }
    }
    /**
     * the wheel point under the pointer stays under the pointer while dragging, a small move never
     * changes the value by more than one step
     */
    private popupDown(ev: PointerEvent) {
        ev.preventDefault()
        const target = ev.target as HTMLElement
        target.setPointerCapture(ev.pointerId)
        this.downIsHour = this.isHour(ev)
        this.downR = this.downIsHour ? this.hourRotation : this.minuteRotation
        this.anchor(ev)
        this.setWheelTransition("none")
    }
    private popupMove(ev: PointerEvent) {
        if (ev.buttons === 0) {
            return
        }
        ev.preventDefault()
        const y = this.wheelY(ev)
        const moved = y - this.lastY
        const current = this.downIsHour ? this.hourRotation : this.minuteRotation
        let rotation = this.downR + (screenAngle(y) - this.downPhi)
        if (moved !== 0 && isBeyondEdge(y)) {
            // beyond the top or bottom of the wheel the pointer is not on the wheel anymore, the wheel
            // keeps turning with the pointer, so that it can be turned by 360 degrees
            // moving the pointer down lowers the rotation
            rotation = current - moved * EDGE_DEGREES_PER_PIXEL
            this.downR = rotation
            this.anchor(ev)
        } else if (moved !== 0 && Math.abs(moved) <= SMALL_MOVE_PX) {
            // a small move changes the value by at most one step
            if (Math.abs(rotation - current) > WHEEL_STEP) {
                // moving the pointer down lowers the rotation
                rotation = current - Math.sign(moved) * WHEEL_STEP
                this.downR = rotation
                this.anchor(ev)
            }
        }
        this.lastY = y
        this.setRotation(rotation)
    }
    private popupUp(ev: PointerEvent) {
        ev.preventDefault()

        const model = this.known()
        const current = this.downIsHour ? this.hourRotation : this.minuteRotation
        const steps = Math.round(current / WHEEL_STEP)
        const value = this.downIsHour ? mod(steps, 24) : mod(steps * 5, 60)
        const target = this.downIsHour ? value * WHEEL_STEP : value * 3
        // the same picture as the current angle, nearest to the target, so that the transition does not
        // turn the wheel through the angles in between. the hours repeat every 360 degrees, the minutes
        // every 180 degrees, as their labels repeat every twelve of the 24 labels
        const period = this.downIsHour ? 360 : 180
        const nearest = current - period * Math.round((current - target) / period)

        if (model !== undefined) {
            if (this.downIsHour) {
                model.hour = value
            } else {
                model.minute = value
            }
        }

        // apply the rotation before the transition is enabled again
        this.setRotation(nearest)

        // reading getBoundingClientRect() forces the browser to apply the pending style changes right away.
        this.popup.getBoundingClientRect()

        // now do the animated rotation
        this.setWheelTransition("")
        this.setRotation(target)
    }
    private wheelY(ev: PointerEvent): number {
        return ev.clientY - this.wheelContainer.getBoundingClientRect().top
    }
    private anchor(ev: PointerEvent) {
        this.lastY = this.wheelY(ev)
        this.downPhi = screenAngle(this.lastY)
    }
    private setRotation(rotation: number) {
        if (this.downIsHour) {
            this.hourRotation = rotation
        } else {
            this.minuteRotation = rotation
        }
        this.setWheels()
    }
    private setWheelTransition(transition: string) {
        for (const w of [this.hourWheel0, this.hourWheel1, this.minuteWheel0, this.minuteWheel1]) {
            w.style.transition = transition
        }
    }
}

TimePicker.define("tx-timepicker", TimePicker)
