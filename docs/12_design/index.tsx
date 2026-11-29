import { EnumModel } from "@toad/appkit/EnumModel"
import { TextModel } from "@toad/appkit/TextModel"
import { Select } from "@toad/viewkit/Select"
import { ComboBox } from "@toad/viewkit/ComboBox"
import { Button, ButtonVariant } from "@toad/viewkit/Button"
import { Search } from "@toad/viewkit/Search"
import { TextField } from "@toad/viewkit/TextField"

const text = new TextModel("hello world.")
const searchText = new TextModel("")

const Layout = (props: { height: number; margin?: number }) => {
    const color = "#08f"
    const left = 0
    const right = 200
    const top = 10.5
    const margin = props.margin ?? 2
    const height = props.height - 1

    return (<svg>
        <line x1={left} y1={top} x2={right} y2={top} stroke={color} />
        <line x1={left} y1={top + margin} x2={right} y2={top + margin} stroke={color} />
        <line x1={left} y1={top + margin + height} x2={right} y2={top + margin + height} stroke={color} />
        <line x1={left} y1={top + margin + height + margin} x2={right} y2={top + margin + height + margin} stroke={color} />
        <text x={right + 10} y={top + height / 2 - 15} fill={color} text-anchor="start" dominant-baseline="central" font-weight="200">margin 2px</text>
        <text x={right + 10} y={top + height / 2} fill={color} text-anchor="start" dominant-baseline="central" font-weight="200">{`height ${props.height}px`}</text>
        <text x={right + 10} y={top + height / 2 + 15} fill={color} text-anchor="start" dominant-baseline="central" font-weight="200">margin 2px</text>
    </svg>)
}

enum Color {
    BLUEBERRY = "Blueberry",
    GRAPE = "Grape",
    TANGERINE = "Tangerine",
    LIME = "Lime",
}

const choice = new EnumModel<Color>(Color.GRAPE, Color)

export default () => (
    <>
        <h3>Design System</h3>
        <div>
            toad.js aims for a vendor independent look
        </div>

        <div>
            component heights used by various design systems:
            <ul>
                <li>24px mac os, checkbox is 16x16</li>
                <li>20px adobe illustrator and affinity designer</li>
                <li>24px (s), 32px (m), 40px (l), 48px (xl), checkbox is 16x16 (m): adobe spectrum</li>
            </ul>
        </div>

        <h4>TextField</h4>

        <div style={{ position: "relative", height: "46px" }}>
            <div style={{ position: "absolute", left: 0, top: 0 }}>
                <Layout height={24} />
            </div>
            <div style={{ position: "absolute", left: "10px", top: "10px", opacity: 0.75 }}>
                <TextField model={text} />
            </div>
        </div>
        <div>
            normal
        </div>

        <div style={{ position: "relative", height: "46px" }}>
            <div style={{ position: "absolute", left: 0, top: 0 }}>
                <Layout height={18} />
            </div>
            <div style={{ position: "absolute", left: "10px", top: "10px", opacity: 0.75 }} class="tx-panel">
                <TextField model={text} />
            </div>
        </div>
        <div>
            compact
        </div>

        <h4>Select</h4>

        <div style={{ position: "relative", height: "46px" }}>
            <div style={{ position: "absolute", left: 0, top: 0 }}>
                <Layout height={24} />
            </div>
            <div style={{ position: "absolute", left: "10px", top: "10px", opacity: 0.75 }}>
                <Select model={choice} />
            </div>
        </div>

        <div style={{ position: "relative", height: "46px" }}>
            <div style={{ position: "absolute", left: 0, top: 0 }}>
                <Layout height={18} />
            </div>
            <div style={{ position: "absolute", left: "10px", top: "10px", opacity: 0.75 }} class="tx-panel">
                <Select model={choice} />
            </div>
        </div>

        <h4>ComboBox</h4>

        <div style={{ position: "relative", height: "46px" }}>
            <div style={{ position: "absolute", left: 0, top: 0 }}>
                <Layout height={24} />
            </div>
            <div style={{ position: "absolute", left: "10px", top: "10px", opacity: 0.75 }}>
                <ComboBox model={choice} />
            </div>
        </div>

        <div style={{ position: "relative", height: "46px" }}>
            <div style={{ position: "absolute", left: 0, top: 0 }}>
                <Layout height={18} />
            </div>
            <div style={{ position: "absolute", left: "10px", top: "10px", opacity: 0.75 }} class="tx-panel">
                <ComboBox model={choice} />
            </div>
        </div>

        <h4>Button</h4>

        <div style={{ position: "relative", height: "46px" }}>
            <div style={{ position: "absolute", left: 0, top: 0 }}>
                <Layout height={24} margin={3} />
            </div>
            <div style={{ position: "absolute", left: "10px", top: "10px", opacity: 0.75 }}>
                <Button variant={ButtonVariant.SECONDARY}>Button</Button>
            </div>
        </div>

        <div style={{ position: "relative", height: "46px" }}>
            <div style={{ position: "absolute", left: 0, top: 0 }}>
                <Layout height={18} margin={3} />
            </div>
            <div style={{ position: "absolute", left: "10px", top: "10px", opacity: 0.75 }} class="tx-panel">
                <Button variant={ButtonVariant.SECONDARY}>Button</Button>
            </div>
        </div>

        <h4>Search</h4>

        <div style={{ position: "relative", height: "46px" }}>
            <div style={{ position: "absolute", left: 0, top: 0 }}>
                <Layout height={24} />
            </div>
            <div style={{ position: "absolute", left: "10px", top: "10px", opacity: 0.75 }}>
                <Search model={searchText} />
            </div>
        </div>

        <div style={{ position: "relative", height: "46px" }}>
            <div style={{ position: "absolute", left: 0, top: 0 }}>
                <Layout height={18} />
            </div>
            <div style={{ position: "absolute", left: "10px", top: "10px", opacity: 0.75 }} class="tx-panel">
                <Search model={searchText} />
            </div>
        </div>

    </>
)
