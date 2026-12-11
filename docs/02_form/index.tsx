import { code } from "./index.source"
import { EmailModel } from "@toad/appkit/EmailModel"
import { NumberModel } from "@toad/appkit/NumberModel"
import { PlainDateModel } from "@toad/appkit/PlainDateModel"
import { TextModel } from "@toad/appkit/TextModel"
import { VALUE_UNKNOWN } from "@toad/appkit/ValueModel"
import { DatePicker } from "@toad/viewkit/DatePicker"
import { Form } from "@toad/viewkit/Form"
import { FormDatePicker } from "@toad/viewkit/FormDatePicker"
import { FormText } from "@toad/viewkit/FormText"

//
// APPLICATION LAYER
//

const nameModel = new TextModel("", {
    label: "Account Name",
    description: `The name by which other users will see you.`,
})

const mailModel = new EmailModel("", {
    label: "Email address",
    placeholder: "you@provider.com",
    description: `To identify you set and reset your password.`,
})

const birthModel = new PlainDateModel(undefined, {
    label: "Year of Birth",
    description: `Just for legal reasons.`,
})

//
// VIEW LAYER
//

export default () => (
    <>
        <h3>Form</h3>
        <div class="section">
            <p>
                Forms arrange larger groups of input fields and also make use of the additional label and description
                information on the model.
            </p>
        </div>

        <Form>
            <FormText model={nameModel} />
            <FormText model={mailModel} />
            <FormDatePicker model={birthModel} />
        </Form>

        {code}
    </>
)
