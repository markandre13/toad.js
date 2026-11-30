import { type PlainDateModel } from "../appkit/PlainDateModel"
import { type ZonedDateTimeModel } from "../appkit/ZonedDateTimeModel"
import { placePopupVertical } from "../menu/PopupMenu"
import { button, div, span } from "../util/lsx"
import txDatePickerCss from "../style/tx-datepicker.css?inline"
import { Calendar } from "./Calendar"
import { selectedDate, navigate } from "./dateNavigation"
import { calendarIcon } from "./Icons"
import { ModelView, type ModelViewProps } from "./ModelView"

const txDatePicker = new CSSStyleSheet()
txDatePicker.replaceSync(txDatePickerCss)

/**
 * @category View
 *
 * Shows the date of a PlainDateModel or ZonedDateTimeModel. The button opens a popup with a calendar
 * to pick another date.
 */
export class DatePicker extends ModelView<PlainDateModel | ZonedDateTimeModel> {
    private root: HTMLDivElement
    private label: HTMLSpanElement
    private button: HTMLButtonElement
    private popup: HTMLDivElement
    private calendar: Calendar

    constructor(init?: ModelViewProps<PlainDateModel | ZonedDateTimeModel>) {
        super(init)

        this.label = span()
        this.button = button(span(calendarIcon()))
        this.button.tabIndex = 0
        this.button.onkeydown = (ev) => this.buttonKeyDown(ev)

        this.root = div(this.label, this.button)
        this.root.classList.add("tx-datepicker")
        this.root.onpointerdown = (ev) => {
            ev.preventDefault()
            this.button.focus()
        }
        this.root.onpointerup = (ev) => {
            ev.preventDefault()
            this.togglePopup()
        }

        this.calendar = new Calendar()
        this.calendar.setModel(this.model)

        this.popup = div(this.calendar)
        this.popup.classList.add("tx-datepicker-popup")
        this.popup.onkeydown = (ev) => {
            if (!this.isPopupOpen()) {
                return
            }
            if (ev.key === "Escape" || ev.key === " " || ev.key === "Enter") {
                ev.preventDefault()
                this.closePopup()
                this.button.focus()
            }
        }
        this.popup.onclick = (ev) => {
            const target = ev.composedPath()[0]
            if (target instanceof HTMLSpanElement && "day" in target.dataset) {
                this.closePopup()
            }
        }

        this.popup.onmousedown = (ev) => ev.preventDefault()
        this.addEventListener("focusout", (ev) => this.focusOut(ev))
        this.addEventListener("keydown", (ev) => this.keyDown(ev))
        this.addEventListener("wheel", (ev) => this.wheel(ev))
        this.attachShadow({ mode: "open" })
        this.shadowRoot!.adoptedStyleSheets = [txDatePicker]
        this.shadowRoot!.replaceChildren(this.root, this.popup)
    }

    override setModel(model?: PlainDateModel | ZonedDateTimeModel) {
        super.setModel(model)
        this.calendar?.setModel(model)
    }

    override updateView() {
        const model = this.model
        if (model === undefined) {
            return
        }
        this.root.classList.toggle("tx-error", model.error !== undefined)
        if (model.isUnknown() || model.isLoading()) {
            this.label.textContent = ""
        } else {
            this.label.textContent = model.toLocaleString(undefined, { dateStyle: "full" })
        }
    }

    override disconnectedCallback() {
        super.disconnectedCallback()
        this.closePopup()
    }

    private buttonKeyDown(ev: KeyboardEvent) {
        switch (ev.key) {
            case " ":
                this.togglePopup()
                break
            case "Escape":
                if (this.isPopupOpen()) {
                    this.closePopup()
                }
                break
        }
    }

    /**
     * with the popup closed, the mouse wheel moves the date by a day, up is backward
     */
    private wheel(ev: WheelEvent) {
        if (this.isPopupOpen() || this.model === undefined || ev.deltaY === 0) {
            return
        }
        const date = selectedDate(this.model)
        if (date === undefined) {
            return
        }
        ev.preventDefault()
        const next = date.add({ days: ev.deltaY < 0 ? -1 : 1 })
        this.model.set({ year: next.year, month: next.month, day: next.day })
    }

    /**
     * with the popup closed, the cursor keys change the date right away
     */
    private keyDown(ev: KeyboardEvent) {
        if (this.isPopupOpen() || this.model === undefined) {
            return
        }
        const date = selectedDate(this.model)
        if (date === undefined) {
            return
        }
        const nav = navigate(date, date, ev.key)
        if (nav === undefined) {
            return
        }
        ev.preventDefault()
        this.model.set({ year: nav.date.year, month: nav.date.month, day: nav.date.day })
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

    private isPopupOpen(): boolean {
        return this.popup.style.display === "block"
    }
    private togglePopup() {
        if (this.isPopupOpen()) {
            this.closePopup()
        } else {
            this.openPopup()
        }
    }
    private openPopup() {
        placePopupVertical(this.root, this.popup)
        this.popup.style.display = "block"
        this.calendar.focus()
        window.addEventListener("pointerdown", this.closeOnOutsidePointer, true)
    }
    private closePopup() {
        this.popup.style.display = ""
        window.removeEventListener("pointerdown", this.closeOnOutsidePointer, true)
    }
    private closeOnOutsidePointer = (ev: PointerEvent) => {
        const targets = ev.composedPath()
        if (!targets.includes(this.root) && !targets.includes(this.popup)) {
            this.closePopup()
        }
    }
}

DatePicker.define("tx-datepicker", DatePicker)
