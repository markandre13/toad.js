import { EnumModel } from "@toad/appkit/EnumModel"
import { Tabs, Tab } from "@toad/viewkit/Tab"
import { loadFont } from "@toad/util/loadFont"
import { loadStyle } from "@toad/util/loadStyle"
import { replaceChildren } from "toad.jsx"

export enum TAB {
    INTRODUCTION = "introduction",
    DEMO = "demo",
    FORM = "form",
    ACTION = "action",
    TEXT = "text",
    NUMBER = "number",
    BOOLEAN = "boolean",
    CHOICE = "choice",
    TABLE = "table",
    TABS = "tabs",
    MENU = "menu",
    SPECIAL = "special",
    DESIGN = "design",
    COMBOBOX = "combobox",
    TIMEPICKER = "timepicker",
}

window.onload = () => {
    const tabModel = new EnumModel(TAB.INTRODUCTION, TAB, { fragment: "tab", default: TAB.INTRODUCTION })
    loadFont()
    loadStyle()
    replaceChildren(document.body, <>
        <p style={{ textAlign: "center" }}>
            <img src="static/toad.gif" alt="TOAD" />
            <br />
            Web Edition
        </p>
        <Tabs orientation="vertical" model={tabModel} >
            <Tab value={TAB.INTRODUCTION} label="Introduction" content={() => import("./00_introduction")} />
            <Tab value={TAB.DEMO} label="Demo" content={() => import("./01_demo")} />
            <Tab value={TAB.FORM} label="Form" content={() => import("./02_form")} />
            <Tab value={TAB.ACTION} label="Action" content={() => import("./03_action")} />
            <Tab value={TAB.TEXT} label="Text" content={() => import("./04_text")} />
            <Tab value={TAB.NUMBER} label="Number" content={() => import("./05_number")} />
            <Tab value={TAB.BOOLEAN} label="Boolean" content={() => import("./06_boolean")} />
            <Tab value={TAB.CHOICE} label="Choice" content={() => import("./07_choice")} />
            <Tab value={TAB.TABLE} label="Table" content={() => import("./08_table")} />
            <Tab value={TAB.TABS} label="Tabs" content={() => import("./09_tabs")} />
            <Tab value={TAB.MENU} label="Menu" content={() => import("./10_menu")} />
            <Tab value={TAB.SPECIAL} label="Special" content={() => import("./11_special")} />
            <Tab value={TAB.DESIGN} label="Design" content={() => import("./12_design")} />
            <Tab value={TAB.COMBOBOX} label="ComboBox" content={() => import("./13_combobox")} />
            <Tab value={TAB.TIMEPICKER} label="Date & Time" content={() => import("./14_timepicker")} />
        </Tabs>
    </>)
}
