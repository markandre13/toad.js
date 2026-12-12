import { EnumModel } from "@toad/appkit/EnumModel"
import { TextModel } from "@toad/appkit/TextModel"
import { ComboBox } from "@toad/viewkit/ComboBox"
import { RadioButton } from "@toad/viewkit/RadioButton"
import { Search } from "@toad/viewkit/Search"
import { Select } from "@toad/viewkit/Select"
import { code } from "./index.source"

//
// APPLICATION LAYER
//

enum Color {
    BONDIBLUE = "Bondiblue",
    BLUEBERRY = "Blueberry",
    GRAPE = "Grape",
    STRAWBERRY = "Strawberry",
    TANGERINE = "Tangerine",
    LIME = "Lime",
}

const flavourEnabled = new EnumModel<Color>(Color.GRAPE, Color)

const flavourDisabled = new EnumModel<Color>(Color.TANGERINE, Color, { enabled: false })

const customFlavour = new TextModel("")
const customFlavourDisabled = new TextModel("", { enabled: false })

const search = new TextModel()
const searchDisabled = new TextModel("", {enabled: false})

//
// VIEW LAYER
//

export default () => (
    <>
        <h3>Option</h3>

        <div class="section">A list of values out of which one (and only one) can be selected.</div>

        <h5>&lt;RadioButton&gt;, &lt;Select&gt; &amp; &lt;ComboBox&gt;</h5>

        <style>{`
            th {
                background-color: var(--tx-gray-300);
            }
        `}</style>

        <div class="section">
            <table>
                <tr>
                    <td></td>
                    <th colspan={3}>enabled</th>
                    <th colspan={3}>disabled</th>
                </tr>
                <tr>
                    <th rowspan={2}>RadioButton</th>
                    <td>
                        <RadioButton model={flavourEnabled} value={Color.BLUEBERRY} />
                    </td>
                    <td>
                        <RadioButton model={flavourEnabled} value={Color.GRAPE} />
                    </td>
                    <td>
                        <RadioButton model={flavourEnabled} value={Color.TANGERINE} />
                    </td>
                    <td>
                        <RadioButton model={flavourDisabled} value={Color.BLUEBERRY} />
                    </td>
                    <td>
                        <RadioButton model={flavourDisabled} value={Color.GRAPE} />
                    </td>
                    <td>
                        <RadioButton model={flavourDisabled} value={Color.TANGERINE} />
                    </td>
                </tr>
                <tr>
                    <td>
                        <RadioButton model={flavourEnabled} value={Color.LIME} />
                    </td>
                    <td>
                        <RadioButton model={flavourEnabled} value={Color.STRAWBERRY} />
                    </td>
                    <td>
                        <RadioButton model={flavourEnabled} value={Color.BONDIBLUE} />
                    </td>
                    <td>
                        <RadioButton model={flavourDisabled} value={Color.LIME} />
                    </td>
                    <td>
                        <RadioButton model={flavourDisabled} value={Color.STRAWBERRY} />
                    </td>
                    <td>
                        <RadioButton model={flavourDisabled} value={Color.BONDIBLUE} />
                    </td>
                </tr>
                <tr>
                    <th>Select</th>
                    <td colspan={3}>
                        <Select model={flavourEnabled} />
                    </td>
                    <td colspan={3}>
                        <Select model={flavourDisabled} />
                    </td>
                </tr>
                <tr>
                    <th>ComboBox</th>
                    <td colspan={3}>
                        <ComboBox model={flavourEnabled} text={customFlavour} />
                    </td>
                    <td colspan={3}>
                        <ComboBox model={flavourDisabled} text={customFlavourDisabled} />
                    </td>
                </tr>
                <tr>
                    <th>Search</th>
                    <td colspan={3}>
                        <Search model={search}/>
                    </td>
                    <td colspan={3}>
                        <Search model={searchDisabled}/>
                    </td>
                </tr>
            </table>
        </div>
        {code}
    </>
)
