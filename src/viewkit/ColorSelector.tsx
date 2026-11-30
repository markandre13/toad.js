import { IntegerModel } from "../appkit/IntegerModel"
import { hsv2rgb, rgb2hsv } from "../util/color"
import { Slider } from "./Slider"
import { TextField } from "./TextField"
import { RGBModel } from "../appkit/RGBModel"
import { ModelView, type ModelViewProps } from "./ModelView"
import { specialStyle } from "../style/tx-special"
import styleCss from "../style/tx-colorselector.css?inline"
import { replaceChildren } from "toad.jsx/jsx-runtime"
import { FormLabel } from "./Form"

/** the hue and saturation canvas is a square, the caret is placed on it */
const CANVAS_SIZE = 200
const RADIUS = CANVAS_SIZE / 2
/** the canvas is inset from the top and left of the component */
const CANVAS_OFFSET = 8

const style = new CSSStyleSheet()
style.replaceSync(styleCss + specialStyle)

// i know, this implementation is a mess. i just wanted to get it done.

export class ColorSelector extends ModelView<RGBModel> {
    h = new IntegerModel(0, { min: 0, max: 360, step: 1, label: "H" })
    s = new IntegerModel(0, { min: 0, max: 100, step: 1, label: "S" })
    v = new IntegerModel(0, { min: 0, max: 100, step: 1, label: "V" })

    r = new IntegerModel(0, { min: 0, max: 255, step: 1, label: "R" })
    g = new IntegerModel(0, { min: 0, max: 255, step: 1, label: "G" })
    b = new IntegerModel(0, { min: 0, max: 255, step: 1, label: "B" })

    block = false
    hsCaret: HTMLSpanElement
    oldColor: HTMLDivElement
    newColor: HTMLDivElement

    constructor(init?: ModelViewProps<RGBModel>) {
        super(init)
        this.rgbChanged = this.rgbChanged.bind(this)
        this.hsvChanged = this.hsvChanged.bind(this)

        this.attachShadow({ mode: 'open' })
        // the layout in tx-colorselector.css is relative to the size of the canvas
        this.style.setProperty("--tx-colorselector-size", `${CANVAS_SIZE}px`)
        this.style.setProperty("--tx-colorselector-offset", `${CANVAS_OFFSET}px`)
        const canvas = <canvas id="canvas" width={CANVAS_SIZE} height={CANVAS_SIZE} /> as HTMLCanvasElement
        this.drawHueSaturation(canvas)

        this.hsCaret = <span id="hsv" /> as HTMLSpanElement

        this.s.signal.add(this.hsvChanged)
        this.h.signal.add(this.hsvChanged)
        this.v.signal.add(this.hsvChanged)
        this.r.signal.add(this.rgbChanged)
        this.g.signal.add(this.rgbChanged)
        this.b.signal.add(this.rgbChanged)

        let skew: number | undefined
        const grab = { x: 0, y: 0 }
        const moveCaret = (ev: PointerEvent) => {
            ev.preventDefault()
            const b = canvas.getBoundingClientRect()

            let x = ev.clientX + grab.x - b.x
            let y = ev.clientY + grab.y - b.y

            x -= RADIUS
            y -= RADIUS
            if (x <= -RADIUS) {
                x = -RADIUS
            }
            if (x > RADIUS) {
                x = RADIUS
            }
            if (y <= -RADIUS) {
                y = -RADIUS
            }
            if (y > RADIUS) {
                y = RADIUS
            }

            let saturation = Math.hypot(x, y)
            if (saturation > RADIUS) {
                saturation = RADIUS
            }
            const hue = (Math.atan2(y, x) + Math.PI) / (2 * Math.PI) * 360.0

            this.h.value = hue
            this.s.value = saturation * 100 / RADIUS
        }
        canvas.onpointerdown = (ev: PointerEvent) => {
            if (this.model?.enabled !== true) {
                return
            }
            const b = canvas.getBoundingClientRect()
            const c = this.hsCaret.getBoundingClientRect()
            const cx = c.x + c.width / 2
            const cy = c.y + c.height / 2
            if (Math.hypot(ev.clientX - cx, ev.clientY - cy) <= c.width / 2) {
                grab.x = cx - ev.clientX
                grab.y = cy - ev.clientY
            } else {
                if (Math.hypot(ev.clientX - b.x - RADIUS, ev.clientY - b.y - RADIUS) > RADIUS) {
                    return
                }
                grab.x = 0
                grab.y = 0
            }
            skew = 1
            canvas.setPointerCapture(ev.pointerId)
            moveCaret(ev)
        }
        canvas.onpointermove = (ev: PointerEvent) => {
            if (skew === undefined) {
                return
            }
            moveCaret(ev)
        }
        canvas.onpointerup = () => {
            skew = undefined
        }

        this.oldColor = <div id="oc" /> as HTMLDivElement
        this.newColor = <div id="nc" /> as HTMLDivElement

        this.shadowRoot!.adoptedStyleSheets = [style]
        const content = <>
            {canvas}
            {this.hsCaret}
            <div class="tx-sliders">
                <Slider orientation="vertical" minColor="#000" maxColor="#fff" id="sv" model={this.v} />
                <Slider orientation="vertical" minColor="#000" maxColor="#f00" id="sr" model={this.r} />
                <Slider orientation="vertical" minColor="#000" maxColor="#0f0" id="sg" model={this.g} />
                <Slider orientation="vertical" minColor="#000" maxColor="#00f" id="sb" model={this.b} />
            </div>
            <div class="tx-fields">
                <FormLabel id="lh" htmlFor="th" model={this.h} />
                <TextField model={this.h} id="th" />
                <FormLabel id="ls" htmlFor="ts" model={this.s} />
                <TextField model={this.s} id="ts" />
                <FormLabel id="lv" htmlFor="tv" model={this.v} />
                <TextField model={this.v} id="tv" />
                <FormLabel id="lr" htmlFor="tr" model={this.r} />
                <TextField model={this.r} id="tr" />
                <FormLabel id="lg" htmlFor="tg" model={this.g} />
                <TextField model={this.g} id="tg" />
                <FormLabel id="lb" htmlFor="tb" model={this.b} />
                <TextField model={this.b} id="tb" />
                {this.oldColor}
                {this.newColor}
            </div>
        </>
        replaceChildren(this.shadowRoot!, content)
    }

    override updateModel() {
        if (!this.model) {
            return
        }
        const rgb = { r: this.r.value, g: this.g.value, b: this.b.value }
        this.model.value = rgb
    }

    override updateView() {
        if (!this.model) {
            return
        }
        this.model.applySpecialStyle(this.newColor)
        this.block = true
        for (const m of [this.h, this.s, this.v, this.r, this.g, this.b]) {
            m.enabled = this.model.enabled
        }
        this.block = false
        this.hsCaret.hidden = this.model.isUnknown() || this.model.isLoading()
        if (this.hsCaret.hidden) {
            return
        }
        this.block = true
        const rgb = this.model.value
        if (this.oldColor.style.backgroundColor === "") {
            this.oldColor.style.backgroundColor = `rgb(${rgb.r},${rgb.g},${rgb.b})`
        }

        this.r.value = rgb.r
        this.g.value = rgb.g
        this.b.value = rgb.b
        this.block = false
        this.rgbChanged()
    }

    hsvChanged() {
        if (this.block) {
            return
        }
        const rgb = hsv2rgb(this.h.value, this.s.value / 100, this.v.value / 100)
        this.block = true
        this.r.value = rgb.r * 255
        this.g.value = rgb.g * 255
        this.b.value = rgb.b * 255
        this.placeHSV()
        this.updateModel()
        this.block = false
    }
    rgbChanged() {
        if (this.block) {
            return
        }
        const hsv = rgb2hsv(this.r.value / 255, this.g.value / 255, this.b.value / 255)
        this.block = true
        this.h.value = hsv.h
        this.s.value = hsv.s * 100
        this.v.value = hsv.v * 100
        this.placeHSV()
        this.updateModel()
        this.block = false
    }
    placeHSV() {
        const hue = this.h.value / 360.0 * 2 * Math.PI - Math.PI
        const saturation = this.s.value / 100.0 * RADIUS
        let x = Math.round(saturation * Math.cos(hue)) + CANVAS_OFFSET + RADIUS
        let y = Math.round(saturation * Math.sin(hue)) + CANVAS_OFFSET + RADIUS
        this.hsCaret.style.left = `${x}px`
        this.hsCaret.style.top = `${y}px`

        const color = hsv2rgb(this.h.value, this.s.value / 100, 1)
        this.hsCaret.style.backgroundColor = `rgb(${color.r * 255}, ${color.g * 255}, ${color.b * 255})`

        this.newColor.style.backgroundColor = `rgb(${this.r.value}, ${this.g.value}, ${this.b.value})`
    }
    drawHueSaturation(canvas: HTMLCanvasElement) {
        const ctx = canvas.getContext("2d")!
        const myImageData = ctx.createImageData(CANVAS_SIZE, CANVAS_SIZE)
        const step = 2.0 / (CANVAS_SIZE - 1)

        for (let iy = 0, y = -1.0; iy < CANVAS_SIZE; ++iy, y += step) {
            for (let ix = 0, x = -1.0; ix < CANVAS_SIZE; ++ix, x += step) {
                let s = Math.hypot(x, y)
                if (s <= 1.0) {
                    const { r, g, b } = hsv2rgb(
                        (Math.atan2(y, x) + Math.PI) / (2.0 * Math.PI) * 360.0,
                        s,
                        1.0)
                    const ptr = (ix + iy * myImageData.width) * 4
                    myImageData.data[ptr] = Math.round(r * 255)
                    myImageData.data[ptr + 1] = Math.round(g * 255)
                    myImageData.data[ptr + 2] = Math.round(b * 255)
                    myImageData.data[ptr + 3] = 255
                }
            }
        }
        ctx.putImageData(myImageData, 0, 0)
    }
}
ColorSelector.define("tx-color", ColorSelector)
