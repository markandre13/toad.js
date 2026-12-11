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

import { NumericModel, type NumericModelEvent } from "../appkit/NumericModel"
import { div, input, span } from "../util/lsx"
import { parseColor, type RGBA } from "../util/color"
import { type HTMLElementProps } from "toad.jsx"
import { View } from "./View"
import { ALL, Model } from "../appkit/Model"
import { specialStyle } from "../style/tx-special"
import txSliderCss from "../style/tx-slider.css?inline"

const txSlider = new CSSStyleSheet()
txSlider.replaceSync(txSliderCss + specialStyle)

/**
 * @category View
 */

interface SliderProps extends HTMLElementProps {
    model?: NumericModel<any> | NumericModel<any>[]
    orientation?: "horizontal" | "vertical"
    minColor?: string
    maxColor?: string
}

interface Knob {
    model: NumericModel<any>
    slider: HTMLInputElement
    thumb: HTMLSpanElement
}

export class Slider extends View {
    private knob: Knob[] = []
    private container: HTMLDivElement
    private rail: HTMLSpanElement
    private track: HTMLSpanElement
    private vertical: boolean
    private minColor?: RGBA
    private maxColor?: RGBA

    constructor(init?: SliderProps) {
        super(init)
        this.vertical = init?.orientation === "vertical"

        let container, rail: HTMLSpanElement, track: HTMLSpanElement
        this.container = container = div((rail = span()), (track = span()))
        container.classList.add("tx-space")
        rail.classList.add("tx-rail")
        track.classList.add("tx-track")

        container.onwheel = (ev: WheelEvent) => {
            this.wheel(ev)
        }
        container.onpointerdown = (ev: PointerEvent) => {
            if ((ev.target as Element).closest(".tx-thumb")) {
                return
            }
            const knob = this.knobAt(ev)
            if (knob === undefined || knob.model.enabled !== true) {
                return
            }
            ev.preventDefault()
            knob.model.value = this.valueAt(ev, knob.model)
            // continue like a press on the knob: the knob follows the pointer until it is released
            knob.thumb.onpointerdown!(ev)
        }

        if (init?.model !== undefined) {
            if (Array.isArray(init.model)) {
                for (const m of init.model) {
                    this.addModel(m)
                }
            } else {
                this.addModel(init.model)
            }
        }

        // this will create a 2nd slider!!!
        // const n = new NumberModel(0, {min: 0, max: 100, step: 1})
        // this.addModel(n)

        this.rail = rail
        this.track = track

        const minColorValue = init?.minColor ?? this.getAttribute("minColor")
        if (minColorValue) {
            this.minColor = parseColor(minColorValue)
        }
        const maxColorValue = init?.maxColor ?? this.getAttribute("maxColor")
        if (maxColorValue) {
            this.maxColor = parseColor(maxColorValue)
        }

        // this.setGradient()

        this.updateView({ type: ALL })

        this.attachShadow({ mode: "open" })
        this.shadowRoot!.adoptedStyleSheets = [txSlider]
        this.shadowRoot!.replaceChildren(container)
    }

    override setModel(_model?: Model<any>): void {
        // console.trace(`Please note that View.setModel(model) has no implementation.`)
    }

    addModel(model: NumericModel<any>): void {
        let thumb: HTMLSpanElement, slider: HTMLInputElement

        thumb = span((slider = input()))

        thumb.classList.add("tx-thumb")
        slider.type = "range"
        slider.tabIndex = 0

        this.container.appendChild(thumb)

        this.knob.push({ model, thumb, slider })

        const view = this

        model.signal.add((event) => view.updateView(event), view)

        if (this.isConnected) {
            this.updateView({ type: ALL })
        }

        slider.onfocus = () => {
            thumb.classList.add("tx-focus")
        }
        slider.onblur = () => {
            thumb.classList.remove("tx-focus")
        }
        slider.oninput = () => {
            if (model) {
                model.value = parseFloat(slider.value)
            }
            // this.updateView()
        }
        let skew: number | undefined = undefined
        let moved = false
        thumb.onpointerdown = (ev: PointerEvent) => {
            if (model.enabled !== true) {
                return
            }
            thumb.setPointerCapture(ev.pointerId)
            moved = false
            if (model.isUnknown() || model.isLoading()) {
                // the knob has no value to start from, the value is set once the pointer moves
                skew = 0
                return
            }
            const value = parseFloat(slider.value)
            const b = this.getBoundingClientRect()
            const min = parseFloat(slider.min)
            const max = parseFloat(slider.max)
            if (this.vertical) {
                const v = max - ((ev.clientY - b.y) / b.height) * (max - min)
                skew = value - v
            } else {
                const v = ((ev.clientX - b.x) / b.width) * (max - min) + min
                skew = value - v
            }
        }
        thumb.onpointermove = (ev: PointerEvent) => {
            if (skew === undefined) {
                return
            }
            ev.preventDefault()
            moved = true

            const b = this.getBoundingClientRect()
            const min = parseFloat(slider.min)
            const max = parseFloat(slider.max)

            let v
            if (this.vertical) {
                v = max - ((ev.clientY - b.y) / b.height) * (max - min)
            } else {
                v = ((ev.clientX - b.x) / b.width) * (max - min) + min + skew
            }

            if (v < min) {
                v = min
            }
            if (v > max) {
                v = max
            }

            // FIXME: some of these constraints most work on the model level
            if (this.knob.length > 1) {
                const first = this.knob[0]
                const last = this.knob[this.knob.length - 1]
                if (model !== last.model) {
                    if (v > last.model.toNumber()) {
                        v = last.model.toNumber()
                    }
                }
                if (model !== first.model) {
                    if (v < first.model.toNumber()) {
                        v = first.model.toNumber()
                    }
                }
            }

            model.value = v
        }
        thumb.onpointerup = (ev: PointerEvent) => {
            if (skew === undefined) {
                return
            }
            if (moved) {
                thumb.onpointermove!(ev)
            }
            skew = undefined
        }
    }

    /**
     * like TextField: the wheel increments or decrements the knob nearest to the pointer
     */
    protected wheel(ev: WheelEvent) {
        const knob = this.knobAt(ev)
        if (knob === undefined || knob.model.enabled !== true) {
            return
        }
        if (ev.deltaY > 0) {
            ev.preventDefault()
            knob.slider.focus()
            knob.model.decrement()
        }
        if (ev.deltaY < 0) {
            ev.preventDefault()
            knob.slider.focus()
            knob.model.increment()
        }
    }

    /**
     * the value of 'model' at the pointer position, limited to the range of the model
     */
    protected valueAt(ev: MouseEvent, model: NumericModel<any>): number {
        const b = this.getBoundingClientRect()
        const min = model.min!
        const max = model.max!
        let v
        if (this.vertical) {
            v = max - ((ev.clientY - b.y) / b.height) * (max - min)
        } else {
            v = ((ev.clientX - b.x) / b.width) * (max - min) + min
        }
        return Math.min(max, Math.max(min, v))
    }

    /**
     * the knob whose value is closest to the pointer position, knobs with an unknown value are the last choice
     */
    protected knobAt(ev: MouseEvent): Knob | undefined {
        let nearest: Knob | undefined = this.knob[0]
        let nearestDistance = Infinity
        for (const knob of this.knob) {
            const distance = knob.model.isUnknown() || knob.model.isLoading()
                ? Infinity
                : Math.abs(knob.model.toNumber() - this.valueAt(ev, knob.model))
            if (distance < nearestDistance) {
                nearest = knob
                nearestDistance = distance
            }
        }
        return nearest
    }

    override connectedCallback() {
        super.connectedCallback()
        if (this.knob.length > 0) {
            this.updateView({ type: ALL })
        }
    }

    protected setGradient() {
        if (this.minColor && this.maxColor) {
            if (this.knob[0].model.enabled === true) {
                const rot = this.vertical ? "0deg" : "90deg"
                const a = this.minColor
                const b = this.maxColor
                this.rail.style.backgroundImage = `linear-gradient(${rot}, rgb(${a.r},${a.g},${a.b}), rgb(${b.r},${b.g},${b.b}))`
            } else {
                this.rail.style.backgroundImage = ""
            }
            this.track.style.display = "none"
        }
    }

    updateModel() {
        for (const { model, slider } of this.knob) {
            if (model) {
                model.value = Number.parseFloat(slider.value)
            }
        }
    }

    updateView(_event: NumericModelEvent): void {
        let index = -1
        let special = false
        const va: number[] = []
        for (const { model, slider, thumb } of this.knob) {
            ++index
            this.setGradient()

            if (!model) {
                this.setAttribute("disabled", "disabled")
                return
            }
            if (model.enabled) {
                this.removeAttribute("disabled")
            } else {
                this.setAttribute("disabled", "disabled")
            }
            slider.disabled = !model.enabled
            if (model.step === undefined && model.min !== undefined && model.max !== undefined) {
                slider.step = `${(model.max - model.min) / 100}`
            } else {
                slider.step = String(model.step)
            }
            slider.min = String(model.min)
            slider.max = String(model.max)

            model.applySpecialStyle(thumb)
            if (model.isUnknown() || model.isLoading()) {
                special = true
                continue
            }
            slider.value = String(model.toNumber())

            const min = model.min!
            const max = model.max!
            const value = model.toNumber()
            let v = (value - min) / (max - min)

            // gradient
            if (this.minColor && this.maxColor) {
                if (model?.enabled !== true) {
                    thumb.style.backgroundColor = ""
                } else {
                    const f = `rgb(${(this.maxColor.r - this.minColor.r) * v + this.minColor.r},${
                        (this.maxColor.g - this.minColor.g) * v + this.minColor.g
                    },${(this.maxColor.b - this.minColor.b) * v + this.minColor.b})`
                    thumb.style.backgroundColor = f
                }
            }

            v *= 100
            va.push(v)
            if (this.vertical) {
                thumb.style.top = `${100 - v}%`
            } else {
                thumb.style.left = `${v}%`
            }
        }

        this.track.style.visibility = special ? "hidden" : ""
        if (special) {
            return
        }

        if (this.knob.length === 1) {
            const v = va[0]
            if (this.vertical) {
                this.track.style.top = `${100 - v}%`
                this.track.style.height = `${v}%`
            } else {
                this.track.style.left = `0%`
                this.track.style.width = `${v}%`
            }
        } else {
            const v0 = va[0]
            const v1 = va[va.length - 1]

            if (this.vertical) {
                this.track.style.top = `${100 - v0}%`
                this.track.style.height = `${v1 - v0}%`
            } else {
                this.track.style.left = `${v0}%`
                this.track.style.width = `${v1 - v0}%`
            }
        }
    }
}
Slider.define("tx-slider", Slider)
