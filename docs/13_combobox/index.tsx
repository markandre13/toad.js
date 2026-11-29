import { OptionModel } from "@toad/appkit/OptionModel"
import { TextOptionModel } from "@toad/appkit/TextOptionModel"
import { ComboBox } from "@toad/viewkit/ComboBox"
import { Select } from "@toad/viewkit/Select"

const list = ["Alpha", "Bravo", "Charly"]

const readOnly = new OptionModel("Bravo", list)
const typed = new TextOptionModel("Bravo", list)
const delayed = new TextOptionModel("Bravo", list, { delayUpdate: true })

export default () => (
    <>
        <h3>Select &amp; ComboBox test page</h3>
        <table>
            <tbody>
                <tr>
                    <th colspan={3} style={{textAlign: "left", fontSize: "large"}}>
                        Select
                    </th>
                </tr>
                <tr>
                    <td>OptionModel</td>
                    <td><Select model={readOnly} /></td>
                    <td>the value is chosen from the list, arrow keys change the value right away</td>
                </tr>
                <tr>
                    <th colspan={3} style={{textAlign: "left", fontSize: "large"}}>
                        ComboBox
                    </th>
                </tr>
                <tr>
                    <td>OptionModel</td>
                    <td><ComboBox model={readOnly} /></td>
                    <td>arrow keys change the value right away</td>
                </tr>
                <tr>
                    <td>TextOptionModel<br />delayUpdate: false</td>
                    <td><ComboBox model={typed} /></td>
                    <td>typing and arrow keys change the value right away</td>
                </tr>
                <tr>
                    <td>TextOptionModel<br />delayUpdate: true</td>
                    <td><ComboBox model={delayed} /></td>
                    <td>the value changes only when an item is selected with enter or the mouse</td>
                </tr>
            </tbody>
        </table>
    </>
)
