import { PlainDateModel } from "@toad/appkit/PlainDateModel"
import { ZonedDateTimeModel } from "@toad/appkit/ZonedDateTimeModel"
import { Calendar } from "@toad/viewkit/Calendar"
import { DatePicker } from "@toad/viewkit/DatePicker"
import { TimePicker } from "@toad/viewkit/TimePicker"
import { Temporal } from "temporal-polyfill"

const dateKnown = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
const timeKnown = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
const calendarPlain = new PlainDateModel("1969-07-20")

export default () => (
    <>
        <h3>Date and Time</h3>

        <h4>Calendar</h4>
        <div>
            <Calendar model={calendarPlain} />
        </div>

        <h4>DatePicker</h4>
        <div>
            <DatePicker model={dateKnown} />
        </div>

        <h4>TimePicker</h4>
        <div>
            <TimePicker model={timeKnown} />
        </div>
    </>
)
