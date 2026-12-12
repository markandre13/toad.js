import { ZonedDateTimeModel } from "@toad/appkit/ZonedDateTimeModel"
import { Calendar } from "@toad/viewkit/Calendar"
import { DatePicker } from "@toad/viewkit/DatePicker"
import { TimePicker } from "@toad/viewkit/TimePicker"
import { code } from "./index.source"

//
// APPLICATION LAYER
//

const datetime = new ZonedDateTimeModel()

//
// VIEW LAYER
//

export default () => (
    <>
        <h3>Date and Time</h3>

        <h4>Calendar</h4>
        <div>
            <Calendar model={datetime} />
        </div>
        
        <h4>DatePicker</h4>
        <div>
            <DatePicker model={datetime} />
        </div>

        <h4>TimePicker</h4>
        <div>
            <TimePicker model={datetime} />
        </div>

        <h4>Date and Time</h4>
        <div>
            <DatePicker model={datetime} />
            <TimePicker model={datetime} />
        </div>

        {code}
    </>
)
