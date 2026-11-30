import { type ZonedDateTimeModel } from "../appkit/ZonedDateTimeModel"
import { placePopupVertical } from "../menu/PopupMenu"
import { array, button, div, input, span, text } from "../util/lsx"
import txTimePickerCss from "../style/tx-timepicker.css?inline"
import { chevron } from "./Icons"
import { ModelView, type ModelViewProps } from "./ModelView"

const txTimePicker = new CSSStyleSheet()
txTimePicker.replaceSync(txTimePickerCss)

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
    private hourRotation = 0
    private minuteRotation = 0
    private downY = 0
    private downR = 0
    private downIsHour = false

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
        this.shadowRoot!.adoptedStyleSheets = [txTimePicker]
        this.shadowRoot!.replaceChildren(this.root, this.popup)
    }

    override updateView() {
        const model = this.model
        if (model === undefined) {
            return
        }
        this.root.classList.toggle("tx-error", model.error !== undefined)
        this.hours.value = pad(model.hour)
        this.minutes.value = pad(model.minute)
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
        const model = this.model
        if (model === undefined) return
        if (model.minute > 5) {
            model.minute = Math.round(model.minute / 5 - 1) * 5
        } else {
            model.minute = 55
        }
    }
    private increaseMinute() {
        const model = this.model
        if (model === undefined) return
        if (model.minute < 55) {
            model.minute = Math.round(model.minute / 5 + 1) * 5
        } else {
            model.minute = 0
        }
    }
    private decreaseHour() {
        const model = this.model
        if (model === undefined) return
        if (model.hour > 0) {
            --model.hour
        } else {
            model.hour = 23
        }
    }
    private increaseHour() {
        const model = this.model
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
        if (this.model !== undefined && hour >= 0 && hour <= 23) {
            this.model.hour = hour
        }
        this.updateView()
    }
    private minuteBlur() {
        const minute = parseInt(this.minutes.value)
        if (this.model !== undefined && minute >= 0 && minute <= 59) {
            this.model.minute = minute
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
        window.addEventListener("pointerdown", this.closeOnOutsidePointer, true)
    }
    private closePopup() {
        this.popup.style.display = ""
        window.removeEventListener("pointerdown", this.closeOnOutsidePointer, true)
    }
    private togglePopup() {
        if (this.isPopupClosed()) {
            this.openPopup()
        } else {
            this.closePopup()
        }
    }
    private closeOnOutsidePointer = (ev: PointerEvent) => {
        const targets = ev.composedPath()
        if (!targets.includes(this.root) && !targets.includes(this.popup)) {
            this.closePopup()
        }
    }

    //
    // wheels in the popup
    //

    private updateWheels() {
        const model = this.model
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
    private popupDown(ev: PointerEvent) {
        ev.preventDefault()
        const target = ev.target as HTMLElement
        target.setPointerCapture(ev.pointerId)
        this.downIsHour = this.isHour(ev)
        this.downY = ev.clientY
        this.downR = this.downIsHour ? this.hourRotation : this.minuteRotation
    }
    private popupMove(ev: PointerEvent) {
        if (ev.buttons === 0) {
            return
        }
        ev.preventDefault()
        const labelHeightOnScreen = 34
        const deltaY = ev.clientY - this.downY
        const deltaR = deltaY / labelHeightOnScreen / 24 * 360
        if (this.downIsHour) {
            this.hourRotation = this.downR - deltaR
        } else {
            this.minuteRotation = this.downR - deltaR
        }
        this.setWheels()
    }
    private popupUp(ev: PointerEvent) {
        ev.preventDefault()
        const model = this.model
        if (this.downIsHour) {
            while (this.hourRotation < 0) {
                this.hourRotation += 360
            }
            const hour = Math.round((this.hourRotation % 360) / 360 * 24) % 24
            if (model !== undefined) {
                model.hour = hour
            }
            this.hourRotation = hour * 360 / 24
        } else {
            while (this.minuteRotation < 0) {
                this.minuteRotation += 360
            }
            const minute = (Math.round((this.minuteRotation % 180) / 15) * 5) % 60
            if (model !== undefined) {
                model.minute = minute
            }
            this.minuteRotation = minute * 3
        }
        this.setWheels()
    }
}

TimePicker.define("tx-timepicker", TimePicker)
