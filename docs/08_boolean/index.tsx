import { BooleanModel } from "@toad/appkit/BooleanModel"
import { Checkbox } from "@toad/viewkit/Checkbox"
import { If } from "@toad/viewkit/If"
import { Switch } from "@toad/viewkit/Switch"
import { code } from "./index.source"

//
// APPLICATION LAYER
//

const off = new BooleanModel(false)
const on = new BooleanModel(true)
const offDisabled = new BooleanModel(false, { enabled: false })
const onDisabled = new BooleanModel(true, { enabled: false })

//
// VIEW LAYER
//

export default () => (
    <>
        <h3>Boolean</h3>

        <div class="section">
            A Boolean can either be <em>true</em> or <em>false</em>.
        </div>

        <h5>&lt;Checkbox&gt;, &lt;Switch&gt; and &lt;If&gt;</h5>

        <div class="section">
            <table>
                <tr>
                    <th></th>
                    <th colspan={2}>enabled</th>
                    <th colspan={2}>disabled</th>
                </tr>
                <tr>
                    <th></th>
                    <th>false</th>
                    <th>true</th>
                    <th>false</th>
                    <th>true</th>
                    <th>when to use</th>
                </tr>
                <tr>
                    <th>Checkbox</th>
                    <td>
                        <Checkbox model={off} />
                    </td>
                    <td>
                        <Checkbox model={on} />
                    </td>
                    <td>
                        <Checkbox model={offDisabled} />
                    </td>
                    <td>
                        <Checkbox model={onDisabled} />
                    </td>
                    <td>multiple choice lists</td>
                </tr>
                <tr>
                    <th>Switch</th>
                    <td>
                        <Switch model={off} />
                    </td>
                    <td>
                        <Switch model={on} />
                    </td>
                    <td>
                        <Switch model={offDisabled} />
                    </td>
                    <td>
                        <Switch model={onDisabled} />
                    </td>
                    <td>switching something on/off</td>
                </tr>
            </table>
        </div>
        <div class="section">
            The answer to life, the universe and everything?
            <If model={off}>
                <p>What is 6 &times; 7?</p>
            </If>
        </div>
        {code}
    </>
)
