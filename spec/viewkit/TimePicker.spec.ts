import { VALUE_LOADING, VALUE_UNKNOWN } from "@toad/appkit/ValueModel"
import { ZonedDateTimeModel } from "@toad/appkit/ZonedDateTimeModel"
import { screenAngle, screenY, TimePicker } from "@toad/viewkit/TimePicker"
import { expect } from "chai"
import { afterEach, describe, it } from "vitest"
import { userEvent } from "vitest/browser"
import { Temporal } from "temporal-polyfill"

const WHEEL_STEP_DEGREES = 15

function setup(value = "1969-07-20T20:17:40[America/New_York]") {
    const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from(value))
    const picker = new TimePicker({ model })
    document.body.replaceChildren(picker)
    const root = picker.shadowRoot!
    return {
        model,
        picker,
        hours: root.querySelectorAll("input")[0],
        minutes: root.querySelectorAll("input")[1],
        button: root.querySelector("button")!,
        popup: root.querySelector<HTMLElement>(".tx-timepicker-wheel-box")!,
        timepicker: root.querySelector<HTMLElement>(".tx-timepicker")!,
    }
}

function key(input: HTMLInputElement, k: string) {
    input.dispatchEvent(new KeyboardEvent("keydown", { key: k, cancelable: true }))
}

describe("view", function () {
    afterEach(() => {
        document.body.replaceChildren()
    })

    describe("TimePicker", function () {
        it("shows the hour and minute of the model", function () {
            const { hours, minutes } = setup()
            expect(hours.value).to.equal("20")
            expect(minutes.value).to.equal("17")
        })

        it("zero pads hour and minute", function () {
            const { hours, minutes } = setup("1969-07-20T09:05:00[America/New_York]")
            expect(hours.value).to.equal("09")
            expect(minutes.value).to.equal("05")
        })

        it("updates the inputs when the model changes", function () {
            const { model, hours, minutes } = setup()
            model.hour = 9
            model.minute = 45
            expect(hours.value).to.equal("09")
            expect(minutes.value).to.equal("45")
        })

        it("marks the component as erroneous when the model has an error", function () {
            const { model, timepicker } = setup()
            expect(timepicker.classList.contains("tx-error")).to.equal(false)
            model.error = "invalid time"
            expect(timepicker.classList.contains("tx-error")).to.equal(true)
            model.error = undefined
            expect(timepicker.classList.contains("tx-error")).to.equal(false)
        })

        it("ArrowUp decreases and ArrowDown increases the hour", function () {
            const { model, hours } = setup()
            key(hours, "ArrowDown")
            expect(model.hour).to.equal(21)
            key(hours, "ArrowUp")
            key(hours, "ArrowUp")
            expect(model.hour).to.equal(19)
        })

        it("the hour wraps around at 23 and 0", function () {
            const { model, hours } = setup("1969-07-20T23:00:00[America/New_York]")
            key(hours, "ArrowDown")
            expect(model.hour).to.equal(0)
            key(hours, "ArrowUp")
            expect(model.hour).to.equal(23)
        })

        it("ArrowUp and ArrowDown step the minute in steps of 5", function () {
            const { model, minutes } = setup()
            key(minutes, "ArrowDown")
            expect(model.minute).to.equal(20)
            key(minutes, "ArrowUp")
            expect(model.minute).to.equal(15)
        })

        it("the minute wraps around at 55 and 0", function () {
            const { model, minutes } = setup("1969-07-20T20:55:00[America/New_York]")
            key(minutes, "ArrowDown")
            expect(model.minute).to.equal(0)
            key(minutes, "ArrowUp")
            expect(model.minute).to.equal(55)
        })

        it("the mouse wheel changes the hour and minute", function () {
            const { model, hours, minutes } = setup()
            hours.dispatchEvent(new WheelEvent("wheel", { deltaY: 1, cancelable: true }))
            expect(model.hour).to.equal(21)
            minutes.dispatchEvent(new WheelEvent("wheel", { deltaY: -1, cancelable: true }))
            expect(model.minute).to.equal(10)
        })

        it("typing a valid hour and leaving the field updates the model", function () {
            const { model, hours } = setup()
            hours.value = "7"
            hours.dispatchEvent(new FocusEvent("blur"))
            expect(model.hour).to.equal(7)
            expect(hours.value).to.equal("07")
        })

        it("typing a valid minute and leaving the field updates the model", function () {
            const { model, minutes } = setup()
            minutes.value = "5"
            minutes.dispatchEvent(new FocusEvent("blur"))
            expect(model.minute).to.equal(5)
            expect(minutes.value).to.equal("05")
        })

        it("leaving the field with an out of range hour restores the hour of the model", function () {
            const { model, hours } = setup()
            hours.value = "25"
            hours.dispatchEvent(new FocusEvent("blur"))
            expect(model.hour).to.equal(20)
            expect(hours.value).to.equal("20")
        })

        it("leaving an empty minute field restores the minute of the model", function () {
            const { model, minutes } = setup()
            minutes.value = ""
            minutes.dispatchEvent(new FocusEvent("blur"))
            expect(model.minute).to.equal(17)
            expect(minutes.value).to.equal("17")
        })

        it("the button toggles the popup with the wheels", function () {
            const { button, popup } = setup()
            expect(popup.style.display).to.not.equal("block")
            button.click()
            expect(popup.style.display).to.equal("block")
            button.click()
            expect(popup.style.display).to.not.equal("block")
        })

        it("focusing an input does not open the popup", function () {
            const { hours, popup } = setup()
            hours.focus()
            expect(popup.style.display).to.not.equal("block")
        })

        it("a click into an input opens and closes the popup", function () {
            const { hours, popup } = setup()
            hours.click()
            expect(popup.style.display).to.equal("block")
            hours.click()
            expect(popup.style.display).to.not.equal("block")
        })

        it("space on the button opens and closes the popup", async function () {
            const { button, popup } = setup()
            button.focus()
            await userEvent.keyboard(" ")
            expect(popup.style.display).to.equal("block")
            await userEvent.keyboard(" ")
            expect(popup.style.display).to.not.equal("block")
        })

        it("escape closes the popup", function () {
            const { hours, popup } = setup()
            hours.click()
            expect(popup.style.display).to.equal("block")
            hours.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, composed: true }))
            expect(popup.style.display).to.not.equal("block")
        })

        it("the popup closes when the focus leaves the picker", function () {
            const { hours, popup } = setup()
            hours.focus()
            hours.click()
            expect(popup.style.display).to.equal("block")
            const outside = document.createElement("input")
            document.body.append(outside)
            outside.focus()
            expect(popup.style.display).to.not.equal("block")
        })

        it("the popup stays open when the focus moves within the picker", function () {
            const { hours, minutes, button, popup } = setup()
            hours.click()
            minutes.focus()
            expect(popup.style.display).to.equal("block")
            button.focus()
            expect(popup.style.display).to.equal("block")
        })

        it("the popup closes when the focus leaves from the button", function () {
            const { button, popup } = setup()
            button.click()
            expect(popup.style.display).to.equal("block")
            button.focus()
            const outside = document.createElement("input")
            document.body.append(outside)
            outside.focus()
            expect(popup.style.display).to.not.equal("block")
        })

        it("a mouse down in the popup keeps the focus on the input", function () {
            const { hours, popup } = setup()
            hours.click()
            hours.focus()
            popup.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }))
            expect(document.activeElement?.tagName.toLowerCase()).to.not.equal("body")
            expect(popup.style.display).to.equal("block")
        })

        it("a pointerdown outside the picker closes the popup", function () {
            const { button, popup } = setup()
            button.click()
            expect(popup.style.display).to.equal("block")
            document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }))
            expect(popup.style.display).to.not.equal("block")
        })
    })

    describe("TimePicker input fields", function () {
        it("space in the hour field opens and closes the popup", async function () {
            const { hours, popup } = setup()
            hours.focus()
            await userEvent.keyboard(" ")
            expect(popup.style.display).to.equal("block")
            await userEvent.keyboard(" ")
            expect(popup.style.display).to.not.equal("block")
        })

        it("only digits can be inserted", function () {
            const { hours } = setup()
            const letter = new InputEvent("beforeinput", { inputType: "insertText", data: "a", cancelable: true })
            hours.dispatchEvent(letter)
            expect(letter.defaultPrevented).to.equal(true)
            const digit = new InputEvent("beforeinput", { inputType: "insertText", data: "7", cancelable: true })
            hours.dispatchEvent(digit)
            expect(digit.defaultPrevented).to.equal(false)
        })

        it("pasted text with other characters is refused", function () {
            const { minutes } = setup()
            const paste = new InputEvent("beforeinput", { inputType: "insertFromPaste", data: "1x", cancelable: true })
            minutes.dispatchEvent(paste)
            expect(paste.defaultPrevented).to.equal(true)
        })

        it("typing a letter leaves the value unchanged", async function () {
            const { hours } = setup()
            hours.focus()
            hours.setSelectionRange(0, 2)
            await userEvent.keyboard("a")
            expect(hours.value).to.equal("20")
        })

        it("typing a digit changes the value", async function () {
            const { hours } = setup()
            hours.focus()
            hours.setSelectionRange(0, 2)
            await userEvent.keyboard("7")
            expect(hours.value).to.equal("7")
        })
    })

    describe("TimePicker tab order", function () {
        it("the button is not a tab stop", function () {
            const { button } = setup()
            expect(button.tabIndex).to.equal(-1)
        })
    })

    describe("TimePicker popup width", function () {
        it("the popup is as wide as the picker", function () {
            const { button, popup, timepicker } = setup()
            button.click()
            expect(popup.getBoundingClientRect().width).to.be.closeTo(timepicker.getBoundingClientRect().width, 0.5)
        })
    })

    describe("popup window focus", function () {
        it("the popup closes when the browser loses the focus", function () {
            const { button, popup } = setup()
            button.click()
            expect(popup.style.display).to.equal("block")
            window.dispatchEvent(new Event("blur"))
            expect(popup.style.display).to.not.equal("block")
        })
    })

    describe("TimePicker wheel drag", function () {
        function drag(
            popup: HTMLElement,
            clientX: number,
            fromY: number,
            toY: number,
            step: number,
            onMove?: () => void,
        ) {
            popup.dispatchEvent(new PointerEvent("pointerdown", { clientX, clientY: fromY, buttons: 1, pointerId: 1, bubbles: true, composed: true, cancelable: true }))
            const direction = Math.sign(toY - fromY)
            for (let y = fromY + direction * step; direction > 0 ? y <= toY : y >= toY; y += direction * step) {
                popup.dispatchEvent(new PointerEvent("pointermove", { clientX, clientY: y, buttons: 1, pointerId: 1, bubbles: true, composed: true, cancelable: true }))
                onMove?.()
            }
        }
        function release(popup: HTMLElement, clientX: number, clientY: number) {
            popup.dispatchEvent(new PointerEvent("pointerup", { clientX, clientY, pointerId: 1, bubbles: true, composed: true, cancelable: true }))
        }
        function hourRotation(picker: HTMLElement): number {
            const wheel = picker.shadowRoot!.querySelector<HTMLElement>(".tx-timepicker-wheel")!
            return parseFloat(/rotateX\((-?[\d.]+)deg\)/.exec(wheel.style.transform)![1])
        }
        function openedAt(picker: HTMLElement) {
            const popup = picker.shadowRoot!.querySelector<HTMLElement>(".tx-timepicker-wheel-box")!
            const container = picker.shadowRoot!.querySelector<HTMLElement>(".tx-timepicker-wheel-container")!
            const hour = popup.getBoundingClientRect().left + 10
            // the test environment has no active pointers, so the capture is stubbed
            popup.setPointerCapture = () => {}
            return { popup, top: container.getBoundingClientRect().top, hour }
        }

        it("a small move never changes the hour by more than one step, also near the top of the wheel", function () {
            const { picker, button } = setup()
            button.click()
            const { popup, top, hour } = openedAt(picker)
            let last = hourRotation(picker)
            let worst = 0
            // the wheel is compressed near its top, start there and drag down one pixel at a time
            popup.dispatchEvent(new PointerEvent("pointerdown", { clientX: hour, clientY: top + 20, buttons: 1, pointerId: 1, bubbles: true, composed: true, cancelable: true }))
            for (let y = top + 21; y <= top + 60; ++y) {
                popup.dispatchEvent(new PointerEvent("pointermove", { clientX: hour, clientY: y, buttons: 1, pointerId: 1, bubbles: true, composed: true, cancelable: true }))
                const now = hourRotation(picker)
                worst = Math.max(worst, Math.abs(now - last))
                last = now
            }
            release(popup, hour, top + 60)
            expect(worst).to.be.lessThan(WHEEL_STEP_DEGREES + 0.01)
        })

        it("at the center of the wheel a small move changes the hour by less than one step", function () {
            const { picker, button } = setup()
            button.click()
            const { popup, top, hour } = openedAt(picker)
            popup.dispatchEvent(new PointerEvent("pointerdown", { clientX: hour, clientY: top + 100, buttons: 1, pointerId: 1, bubbles: true, composed: true, cancelable: true }))
            const start = hourRotation(picker)
            popup.dispatchEvent(new PointerEvent("pointermove", { clientX: hour, clientY: top + 101, buttons: 1, pointerId: 1, bubbles: true, composed: true, cancelable: true }))
            const change = Math.abs(hourRotation(picker) - start)
            expect(change).to.be.greaterThan(0)
            expect(change).to.be.lessThan(WHEEL_STEP_DEGREES)
            release(popup, hour, top + 101)
        })

        it("beyond the top the wheel turns one degree for each pixel the pointer moves", function () {
            const { picker, button } = setup()
            button.click()
            const { popup, top, hour } = openedAt(picker)
            popup.dispatchEvent(new PointerEvent("pointerdown", { clientX: hour, clientY: top - 10, buttons: 1, pointerId: 1, bubbles: true, composed: true, cancelable: true }))
            const start = hourRotation(picker)
            for (let i = 1; i <= 36; ++i) {
                popup.dispatchEvent(new PointerEvent("pointermove", { clientX: hour, clientY: top - 10 - i * 10, buttons: 1, pointerId: 1, bubbles: true, composed: true, cancelable: true }))
                // moving the pointer up turns the wheel up
                expect(hourRotation(picker) - start).to.be.closeTo(i * 10, 0.01)
            }
            release(popup, hour, top - 370)
        })

        it("the wheel turns to the nearest equivalent angle before the transition moves it to the new value", function () {
            const { picker, button } = setup()
            button.click()
            const { popup, top, hour } = openedAt(picker)
            const wheel = picker.shadowRoot!.querySelector<HTMLElement>(".tx-timepicker-wheel")!
            const log: { angle: number; transition: string }[] = []
            Object.defineProperty(wheel.style, "transform", {
                configurable: true,
                get: () => wheel.style.getPropertyValue("transform"),
                set: (value: string) => {
                    log.push({ angle: parseFloat(/rotateX\((-?[\d.]+)deg\)/.exec(value)![1]), transition: wheel.style.transition })
                    wheel.style.setProperty("transform", value)
                },
            })
            // the wheel starts at 300 degrees (hour 20), dragging 80 pixels beyond the top turns it to 380 degrees
            popup.dispatchEvent(new PointerEvent("pointerdown", { clientX: hour, clientY: top - 10, buttons: 1, pointerId: 1, bubbles: true, composed: true, cancelable: true }))
            for (let y = top - 11; y >= top - 90; --y) {
                popup.dispatchEvent(new PointerEvent("pointermove", { clientX: hour, clientY: y, buttons: 1, pointerId: 1, bubbles: true, composed: true, cancelable: true }))
            }
            log.length = 0
            release(popup, hour, top - 90)

            // hour 1, the wheel is at 380 degrees, the nearest equivalent to 15 degrees is 20 degrees
            // the model update writes 15 degrees without transition first, then the nearest angle is
            // applied without transition, and only then the transition is enabled for 15 degrees
            const nearest = log.findIndex((entry) => entry.transition === "none" && entry.angle === 20)
            const animated = log.findIndex((entry) => entry.transition === "")
            expect(nearest).to.be.greaterThan(-1)
            expect(animated).to.be.greaterThan(nearest)
            expect(log[animated].angle).to.be.closeTo(15, 0.01)
        })

        it("the minutes turn to the nearest equivalent angle, which repeats every 180 degrees", function () {
            const { picker, button } = setup("1969-07-20T20:00:00[America/New_York]")
            button.click()
            const { popup, top } = openedAt(picker)
            const minute = popup.getBoundingClientRect().left + popup.getBoundingClientRect().width * 0.75
            const wheel = picker.shadowRoot!.querySelectorAll<HTMLElement>(".tx-timepicker-wheel")[1]
            const log: { angle: number; transition: string }[] = []
            Object.defineProperty(wheel.style, "transform", {
                configurable: true,
                get: () => wheel.style.getPropertyValue("transform"),
                set: (value: string) => {
                    log.push({ angle: parseFloat(/rotateX\((-?[\d.]+)deg\)/.exec(value)![1]), transition: wheel.style.transition })
                    wheel.style.setProperty("transform", value)
                },
            })
            // the minutes start at 0 degrees, dragging 190 pixels beyond the top turns them to 190 degrees
            popup.dispatchEvent(new PointerEvent("pointerdown", { clientX: minute, clientY: top - 10, buttons: 1, pointerId: 1, bubbles: true, composed: true, cancelable: true }))
            for (let y = top - 11; y >= top - 200; --y) {
                popup.dispatchEvent(new PointerEvent("pointermove", { clientX: minute, clientY: y, buttons: 1, pointerId: 1, bubbles: true, composed: true, cancelable: true }))
            }
            log.length = 0
            release(popup, minute, top - 200)

            // 190 degrees is 13 steps of five minutes, 5 minutes is 15 degrees, 190 - 180 = 10 is the nearest equivalent
            const nearest = log.findIndex((entry) => entry.transition === "none" && entry.angle === 10)
            const animated = log.findIndex((entry) => entry.transition === "")
            expect(nearest).to.be.greaterThan(-1)
            expect(animated).to.be.greaterThan(nearest)
            expect(log[animated].angle).to.be.closeTo(15, 0.01)
        })

        it("dragging down and back up returns to the start, the wheel follows the pointer", function () {
            const { picker, button } = setup()
            button.click()
            const { popup, top, hour } = openedAt(picker)
            const start = hourRotation(picker)
            drag(popup, hour, top + 100, top + 130, 1)
            drag(popup, hour, top + 130, top + 100, 1)
            release(popup, hour, top + 100)
            expect(hourRotation(picker)).to.be.closeTo(start, 0.05)
        })

        it("dragging the minutes down moves them back in steps of five minutes", function () {
            const { model, picker, button } = setup()
            button.click()
            const { popup, top } = openedAt(picker)
            const minute = popup.getBoundingClientRect().left + popup.getBoundingClientRect().width * 0.75
            drag(popup, minute, top + 100, top + 140, 1)
            release(popup, minute, top + 140)
            expect(model.value.minute).to.equal(10)
        })

        it("dragging down moves the hour back and releasing sets it", function () {
            const { model, picker, button } = setup()
            button.click()
            const { popup, top, hour } = openedAt(picker)
            drag(popup, hour, top + 100, top + 140, 1)
            release(popup, hour, top + 140)
            expect(model.value.hour).to.equal(19)
        })
    })

    describe("TimePicker special values", function () {
        for (const [name, special] of [["unknown", VALUE_UNKNOWN], ["loading", VALUE_LOADING]] as const) {
            it(`shows empty fields when the value is ${name}`, function () {
                const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
                model.value = special
                const picker = new TimePicker({ model })
                document.body.replaceChildren(picker)
                const [hours, minutes] = picker.shadowRoot!.querySelectorAll("input")
                expect(hours.value).to.equal("")
                expect(minutes.value).to.equal("")
            })

            it(`the keys and the wheel do not change a ${name} value`, async function () {
                const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
                model.value = special
                const picker = new TimePicker({ model })
                document.body.replaceChildren(picker)
                const hours = picker.shadowRoot!.querySelectorAll("input")[0]
                hours.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, composed: true, cancelable: true }))
                hours.dispatchEvent(new WheelEvent("wheel", { deltaY: 1, bubbles: true, composed: true, cancelable: true }))
                expect(model.value).to.equal(undefined)
                expect(model.isUnknown() || model.isLoading()).to.equal(true)
            })
        }
    })
    describe("TimePicker special values", function () {
        it("loading shows the special style and disables the fields", function () {
            const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
            model.value = VALUE_LOADING
            const picker = new TimePicker({ model })
            document.body.replaceChildren(picker)
            const root = picker.shadowRoot!.querySelector<HTMLElement>(".tx-timepicker")!
            const [hours, minutes] = picker.shadowRoot!.querySelectorAll("input")
            expect(root.classList.contains("tx-loading")).to.equal(true)
            expect(hours.disabled).to.equal(true)
            expect(minutes.disabled).to.equal(true)
        })

        it("unknown keeps the fields enabled and shows the special style", function () {
            const model = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
            model.value = VALUE_UNKNOWN
            const picker = new TimePicker({ model })
            document.body.replaceChildren(picker)
            const root = picker.shadowRoot!.querySelector<HTMLElement>(".tx-timepicker")!
            const [hours] = picker.shadowRoot!.querySelectorAll("input")
            expect(root.classList.contains("tx-unknown")).to.equal(true)
            expect(hours.disabled).to.equal(false)
        })
    })

    describe("TimePicker wheel geometry", function () {
        const MAX_PHI = Math.acos(115 / 300) * 180 / Math.PI

        it("the front of the wheel is at the top of the wheel", function () {
            expect(screenY(0)).to.be.closeTo(100, 1e-9)
            expect(screenAngle(100)).to.be.closeTo(0, 1e-9)
        })

        it("screenY is above the centre for positive angles and below it for negative angles", function () {
            expect(screenY(30)).to.be.lessThan(100)
            expect(screenY(-30)).to.be.greaterThan(100)
        })

        it("screenY decreases monotonically up to the largest visible angle", function () {
            let previous = screenY(-MAX_PHI)
            for (let phi = -MAX_PHI + 0.5; phi <= MAX_PHI; phi += 0.5) {
                const y = screenY(phi)
                expect(y, `phi ${phi}`).to.be.lessThan(previous)
                previous = y
            }
        })

        it("screenAngle is the inverse of screenY", function () {
            for (let phi = -MAX_PHI; phi <= MAX_PHI; phi += 0.7) {
                expect(screenAngle(screenY(phi)), `phi ${phi}`).to.be.closeTo(phi, 1e-6)
            }
        })

        it("screenAngle is monotonic decreasing in y", function () {
            let previous = screenAngle(screenY(MAX_PHI) + 0.1)
            for (let y = screenY(MAX_PHI) + 0.5; y < screenY(-MAX_PHI); y += 0.5) {
                const phi = screenAngle(y)
                expect(phi, `y ${y}`).to.be.lessThan(previous)
                previous = phi
            }
        })

        it("screenAngle clamps a y beyond the top and bottom of the visible wheel", function () {
            expect(screenAngle(-1000)).to.be.closeTo(MAX_PHI, 1e-6)
            expect(screenAngle(1000)).to.be.closeTo(-MAX_PHI, 1e-6)
        })

        it("screenAngle matches a bisection of screenY", function () {
            const bisect = (y: number) => {
                let lo = -MAX_PHI
                let hi = MAX_PHI
                for (let i = 0; i < 60; ++i) {
                    const mid = (lo + hi) / 2
                    if (screenY(mid) > y) {
                        lo = mid
                    } else {
                        hi = mid
                    }
                }
                return (lo + hi) / 2
            }
            for (let y = screenY(MAX_PHI); y <= screenY(-MAX_PHI); y += 3.3) {
                expect(screenAngle(y), `y ${y}`).to.be.closeTo(bisect(y), 1e-6)
            }
        })
    })

})
