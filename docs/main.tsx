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
    UNIT = "unit",
    DATETIME = "datetime",
    BOOLEAN = "boolean",
    OPTION = "option",
    TABLE = "table",
    SPECIAL = "special",
    TAB = "tab",
    MENU = "menu",
    DESIGN = "design",
}

window.onload = () => {
    const tabModel = new EnumModel(TAB.INTRODUCTION, TAB, { fragment: "tab", default: TAB.INTRODUCTION })
    loadFont()
    loadStyle()
    replaceChildren(document.body, <>
        <p style={{ textAlign: "center" }}>
            <img src="static/toad.gif" alt="TOAD" />
            <br />
            a lightweight, cross-platform, mvc toolkit for applications
        </p>
        <Tabs orientation="vertical" model={tabModel} >
            <Tab value={TAB.INTRODUCTION} label="Introduction" content={() => import("./00_introduction")} />
            {/* <Tab value={TAB.DEMO} label="Demo" content={() => import("./01_demo")} /> */}
            <Tab value={TAB.FORM} label="Form" content={() => import("./02_form")} />
            <Tab value={TAB.ACTION} label="Action" content={() => import("./03_action")} />
            <Tab value={TAB.TEXT} label="Text" content={() => import("./04_text")} />
            <Tab value={TAB.NUMBER} label="Number" content={() => import("./05_number")} />
            <Tab value={TAB.UNIT} label="Unit" content={() => import("./06_unit")} />
            <Tab value={TAB.DATETIME} label="Date & Time" content={() => import("./07_datetime")} />
            <Tab value={TAB.BOOLEAN} label="Boolean" content={() => import("./08_boolean")} />
            <Tab value={TAB.OPTION} label="Option" content={() => import("./09_option")} />
            <Tab value={TAB.TABLE} label="Table" content={() => import("./10_table")} />
            <Tab value={TAB.SPECIAL} label="Special" content={() => import("./11_special")} />
            <Tab value={TAB.TAB} label="Tab" content={() => import("./12_tab")} />
            <Tab value={TAB.MENU} label="Menu" content={() => import("./13_menu")} />
            {/* <Tab value={TAB.DESIGN} label="Design" content={() => import("./14_design")} /> */}
        </Tabs>
    </>)
}
