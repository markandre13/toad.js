import { ZonedDateTimeModel } from "@toad/appkit/ZonedDateTimeModel"
import { DatePicker } from "@toad/viewkit/DatePicker"
import { TimePicker } from "@toad/viewkit/TimePicker"
import { Temporal } from "temporal-polyfill"

const dateKnown = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
const dateNow = new ZonedDateTimeModel()
const dateWithError = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T03:00:00[America/New_York]"))
dateWithError.error = "not a launch day"

const timeKnown = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
const timeNow = new ZonedDateTimeModel()
const timeWithError = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T03:00:00[America/New_York]"))
timeWithError.error = "outside business hours"

const shared = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))

export default () => (
    <>
        <h3>Date and time test page</h3>
        <table>
            <tbody>
                <tr>
                    <th colspan={3} style={{ textAlign: "left", fontSize: "large" }}>
                        DatePicker
                    </th>
                </tr>
                <tr>
                    <td>ZonedDateTimeModel<br />1969-07-20</td>
                    <td><DatePicker model={dateKnown} /></td>
                    <td>click the button to open a calendar, click a day to pick it</td>
                </tr>
                <tr>
                    <td>ZonedDateTimeModel<br />now</td>
                    <td><DatePicker model={dateNow} /></td>
                    <td>the model is initialized with the current date</td>
                </tr>
                <tr>
                    <td>ZonedDateTimeModel<br />with error</td>
                    <td><DatePicker model={dateWithError} /></td>
                    <td>while the model has an error, the picker is shown in red</td>
                </tr>
                <tr>
                    <th colspan={3} style={{ textAlign: "left", fontSize: "large" }}>
                        TimePicker
                    </th>
                </tr>
                <tr>
                    <td>ZonedDateTimeModel<br />20:17</td>
                    <td><TimePicker model={timeKnown} /></td>
                    <td>type the hour or minute, use the arrow keys or the mouse wheel, or open the wheels with the button</td>
                </tr>
                <tr>
                    <td>ZonedDateTimeModel<br />now</td>
                    <td><TimePicker model={timeNow} /></td>
                    <td>the model is initialized with the current time</td>
                </tr>
                <tr>
                    <td>ZonedDateTimeModel<br />with error</td>
                    <td><TimePicker model={timeWithError} /></td>
                    <td>while the model has an error, the picker is shown in red</td>
                </tr>
                <tr>
                    <th colspan={3} style={{ textAlign: "left", fontSize: "large" }}>
                        DatePicker and TimePicker
                    </th>
                </tr>
                <tr>
                    <td>ZonedDateTimeModel<br />shared</td>
                    <td><DatePicker model={shared} /> <TimePicker model={shared} /></td>
                    <td>both pickers edit the same model, changing one changes the other</td>
                </tr>
            </tbody>
        </table>
    </>
)
