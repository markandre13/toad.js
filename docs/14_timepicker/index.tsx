import { ZonedDateTimeModel } from "@toad/appkit/ZonedDateTimeModel"
import { TimePicker } from "@toad/viewkit/TimePicker"
import { Temporal } from "temporal-polyfill"

const known = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
const now = new ZonedDateTimeModel()
const withError = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T03:00:00[America/New_York]"))
withError.error = "outside business hours"

export default () => (
    <>
        <h3>TimePicker test page</h3>
        <table>
            <tbody>
                <tr>
                    <th colspan={3} style={{ textAlign: "left", fontSize: "large" }}>
                        TimePicker
                    </th>
                </tr>
                <tr>
                    <td>ZonedDateTimeModel<br />1969-07-20 20:17</td>
                    <td><TimePicker model={known} /></td>
                    <td>type the hour or minute, use the arrow keys or the mouse wheel, or open the wheels with the button</td>
                </tr>
                <tr>
                    <td>ZonedDateTimeModel<br />now</td>
                    <td><TimePicker model={now} /></td>
                    <td>the model is initialized with the current time</td>
                </tr>
                <tr>
                    <td>ZonedDateTimeModel<br />with error</td>
                    <td><TimePicker model={withError} /></td>
                    <td>while the model has an error, the picker is shown in red</td>
                </tr>
            </tbody>
        </table>
    </>
)
