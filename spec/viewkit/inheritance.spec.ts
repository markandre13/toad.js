import { expect } from "chai"
import { txBase, txDark, txStatic } from "@toad/util/loadStyle"
import { OptionModel } from "@toad/appkit/OptionModel"
import { TextModel } from "@toad/appkit/TextModel"
import { ComboBox } from "@toad/viewkit/ComboBox"
import { Select } from "@toad/viewkit/Select"
import { TextField } from "@toad/viewkit/TextField"
import { Button } from "@toad/viewkit/Button"
import { Calendar } from "@toad/viewkit/Calendar"
import { Checkbox } from "@toad/viewkit/Checkbox"
import { DatePicker } from "@toad/viewkit/DatePicker"
import { RadioButton } from "@toad/viewkit/RadioButton"
import { Search } from "@toad/viewkit/Search"
import { Switch } from "@toad/viewkit/Switch"
import { TextArea } from "@toad/viewkit/TextArea"
import { TimePicker } from "@toad/viewkit/TimePicker"
import { ToolButton } from "@toad/viewkit/ToolButton"
import { Tabs } from "@toad/viewkit/Tab"
import { Form } from "@toad/viewkit/Form"
import { ColorSelector } from "@toad/viewkit/ColorSelector"
import { TextTool } from "@toad/viewkit/TextTool"
import { Menu } from "@toad/viewkit/Menu"
import { RGBAModel } from "@toad/appkit/RGBAModel"
import { BooleanModel } from "@toad/appkit/BooleanModel"
import { PlainDateModel } from "@toad/appkit/PlainDateModel"
import { ZonedDateTimeModel } from "@toad/appkit/ZonedDateTimeModel"
import { Temporal } from "temporal-polyfill"
import { beforeEach, describe, it } from "vitest"

/**
 * Typography properties which inherit from the host context into a shadow root.
 * A component must not render differently depending on its surroundings.
 */
const inheritedProperties = [
    "font-family", "font-size", "font-style", "font-variant", "font-weight",
    "line-height", "letter-spacing", "word-spacing",
    "text-align", "text-indent", "text-transform", "white-space", "color",
]

const hostileStyle = [
    "font-family: serif",
    "font-size: 30px",
    "font-style: italic",
    "font-variant: small-caps",
    "font-weight: 900",
    "line-height: 40px",
    "letter-spacing: 3px",
    "word-spacing: 5px",
    "text-align: right",
    "text-indent: 9px",
    "text-transform: uppercase",
    "white-space: pre",
    "color: rgb(255, 0, 0)",
].join("; ")

function mount(component: HTMLElement, hostile: boolean) {
    const container = document.createElement("div")
    if (hostile) {
        container.setAttribute("style", hostileStyle)
    }
    container.appendChild(component)
    document.body.replaceChildren(container)
}

/**
 * computed inherited properties of the host and all elements in its shadow root,
 * one line per element and property
 */
function snapshot(component: HTMLElement): string[] {
    const elements: Element[] = [component, ...component.shadowRoot!.querySelectorAll("*")]
    const lines: string[] = []
    elements.forEach((element, index) => {
        const style = getComputedStyle(element)
        for (const property of inheritedProperties) {
            lines.push(`${index} ${element.tagName.toLowerCase()} ${property}: ${style.getPropertyValue(property)}`)
        }
    })
    return lines
}

/**
 * renders the component in a neutral and in a hostile context and checks that
 * the inherited properties of the component are the same in both
 */
function itIgnoresInheritedStyle(
    name: string,
    create: () => HTMLElement,
    open?: (component: HTMLElement) => void
) {
    it(name, function () {
        const results = [false, true].map((hostile) => {
            const component = create()
            mount(component, hostile)
            if (open) {
                open(component)
            }
            return snapshot(component)
        })
        const [neutral, hostile] = results
        const differences = hostile.filter((line, index) => line !== neutral[index])
        expect(differences).to.deep.equal([])
    })
}

const options = [["A", "a"], ["B", "b"], ["C", "c"]] as const

describe("inherited style", function () {
    beforeEach(function () {
        document.body.replaceChildren()
        document.head.replaceChildren(txBase, txStatic, txDark)
    })

    describe("Select", function () {
        const createSelect = () => new Select({ model: new OptionModel("B", options as any) })
        const openSelect = (select: HTMLElement) => {
            const display = select.shadowRoot!.firstElementChild as HTMLElement
            display.focus()
            display.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, composed: true }))
        }

        itIgnoresInheritedStyle("closed", createSelect)
        itIgnoresInheritedStyle("open popup", createSelect, openSelect)
    })

    describe("ComboBox", function () {
        const createComboBox = () => new ComboBox({ model: new OptionModel("B", ["A", "B", "C"]) })
        const openComboBox = (combo: HTMLElement) => {
            const input = combo.shadowRoot!.querySelector("input")!
            input.focus()
            input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, composed: true }))
        }

        itIgnoresInheritedStyle("closed", createComboBox)
        itIgnoresInheritedStyle("open popup", createComboBox, openComboBox)
    })

    describe("TextField", function () {
        itIgnoresInheritedStyle("closed", () => new TextField({ model: new TextModel("text") }))
    })

    describe("Button", function () {
        itIgnoresInheritedStyle("closed", () => new Button({ action: () => { } }))
    })

    describe("Checkbox", function () {
        itIgnoresInheritedStyle("closed", () => new Checkbox({ model: new BooleanModel(true) }))
    })

    describe("Switch", function () {
        itIgnoresInheritedStyle("closed", () => new Switch({ model: new BooleanModel(true) }))
    })

    describe("RadioButton", function () {
        itIgnoresInheritedStyle("closed", () => new RadioButton({ model: new OptionModel("B", options as any), value: "B" }))
    })

    describe("ToolButton", function () {
        itIgnoresInheritedStyle("closed", () => new ToolButton({ model: new OptionModel("B", options as any), value: "B" }))
    })

    describe("Search", function () {
        itIgnoresInheritedStyle("closed", () => new Search({ model: new TextModel("text") }))
    })

    describe("TextArea", function () {
        itIgnoresInheritedStyle("closed", () => new TextArea({ model: new TextModel("text") }))
    })

    describe("DatePicker", function () {
        itIgnoresInheritedStyle("closed", () => new DatePicker({ model: new PlainDateModel(Temporal.PlainDate.from("2026-12-01")) }))
    })

    describe("Calendar", function () {
        itIgnoresInheritedStyle("closed", () => new Calendar({ model: new PlainDateModel(Temporal.PlainDate.from("2026-12-01")) }))
    })

    describe("TimePicker", function () {
        itIgnoresInheritedStyle("closed", () => new TimePicker({ model: new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]")) }))
    })

    // Tabs and Form put the content of the page into their light DOM. A :host
    // typography rule would change that content, so they are not covered.
    describe.skip("Tabs", function () {
        itIgnoresInheritedStyle("closed", () => new Tabs({ model: new OptionModel("B", options as any) }))
    })

    describe.skip("Form", function () {
        itIgnoresInheritedStyle("closed", () => new Form())
    })

    describe("ColorSelector", function () {
        itIgnoresInheritedStyle("closed", () => new ColorSelector({ model: new RGBAModel("#ff8800") }))
    })

    describe("TextTool", function () {
        itIgnoresInheritedStyle("closed", () => new TextTool())
    })

    describe("Menu", function () {
        itIgnoresInheritedStyle("closed", () => new Menu({ config: [{ name: "file", label: "File" }, { name: "edit", label: "Edit" }] } as any))
    })
})
