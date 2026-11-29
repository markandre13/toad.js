import { OptionModel } from "@toad/appkit/OptionModel"
import { TextOptionModel } from "@toad/appkit/TextOptionModel"
import { ComboBox } from "@toad/viewkit/ComboBox"

const list = ["Alpha", "Bravo", "Charly"]

const readOnly = new OptionModel("Bravo", list)
const typed = new TextOptionModel("Bravo", list)
const delayed = new TextOptionModel("Bravo", list, { delayUpdate: true })

export default () => (
    <>
        <h3>ComboBox</h3>
        <table>
            <tbody>
                <tr>
                    <th>OptionModel<br />read-only</th>
                    <td><ComboBox model={readOnly} /></td>
                    <td>arrow keys change the value right away</td>
                </tr>
                <tr>
                    <th>TextOptionModel<br />delayUpdate: false</th>
                    <td><ComboBox model={typed} /></td>
                    <td>typing and arrow keys change the value right away</td>
                </tr>
                <tr>
                    <th>TextOptionModel<br />delayUpdate: true</th>
                    <td><ComboBox model={delayed} /></td>
                    <td>the value changes only when an item is selected with enter or the mouse</td>
                </tr>
            </tbody>
        </table>
    </>
)
