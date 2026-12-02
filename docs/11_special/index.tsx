import { BooleanModel } from "@toad/appkit/BooleanModel"
import { Converter } from "@toad/appkit/Converter"
import { EmailModel } from "@toad/appkit/EmailModel"
import { EnumModel } from "@toad/appkit/EnumModel"
import { HtmlModel } from "@toad/appkit/HtmlModel"
import { IntegerModel } from "@toad/appkit/IntegerModel"
import { NumberModel } from "@toad/appkit/NumberModel"
import { OptionModel } from "@toad/appkit/OptionModel"
import { PlainDateModel } from "@toad/appkit/PlainDateModel"
import { RGBModel } from "@toad/appkit/RGBModel"
import { TextModel } from "@toad/appkit/TextModel"
import { VALUE_LOADING, VALUE_UNKNOWN } from "@toad/appkit/ValueModel"
import { ZonedDateTimeModel } from "@toad/appkit/ZonedDateTimeModel"
import { code } from "./index.source"
import { Checkbox } from "@toad/viewkit/Checkbox"
import { ColorSelector } from "@toad/viewkit/ColorSelector"
import { ComboBox } from "@toad/viewkit/ComboBox"
import { Calendar } from "@toad/viewkit/Calendar"
import { DatePicker } from "@toad/viewkit/DatePicker"
import { Display } from "@toad/viewkit/Display"
import { RadioButton } from "@toad/viewkit/RadioButton"
import { Select } from "@toad/viewkit/Select"
import { Slider } from "@toad/viewkit/Slider"
import { Switch } from "@toad/viewkit/Switch"
import { TextArea } from "@toad/viewkit/TextArea"
import { TextField } from "@toad/viewkit/TextField"
import { TimePicker } from "@toad/viewkit/TimePicker"
import { Temporal } from "temporal-polyfill"

//
// Application Layer
//

const numberKnown = new NumberModel(42, { min: 0, max: 99 })
const numberUnknown = new NumberModel(VALUE_UNKNOWN, { min: 0, max: 99 })
const numberLoading = new NumberModel(VALUE_LOADING, { min: 0, max: 99 })

const integerKnown = new IntegerModel(42, { min: 0, max: 99 })
const integerUnknown = new IntegerModel(VALUE_UNKNOWN, { min: 0, max: 99 })
const integerLoading = new IntegerModel(VALUE_LOADING, { min: 0, max: 99 })

const textKnown = new TextModel("hello")
const textUnknown = new TextModel(VALUE_UNKNOWN)
const textLoading = new TextModel(VALUE_LOADING)

const emailKnown = new EmailModel("jane@example.com")
const emailUnknown = new EmailModel(VALUE_UNKNOWN)
const emailLoading = new EmailModel(VALUE_LOADING)

const htmlKnown = new HtmlModel("Salt &amp; Pepper")
const htmlUnknown = new HtmlModel(VALUE_UNKNOWN)
const htmlLoading = new HtmlModel(VALUE_LOADING)

const booleanKnown = new BooleanModel(true)
const booleanUnknown = new BooleanModel(VALUE_UNKNOWN)
const booleanLoading = new BooleanModel(VALUE_LOADING)

const colorKnown = new RGBModel({ r: 255, g: 128, b: 0 })
const colorUnknown = new RGBModel(VALUE_UNKNOWN)
const colorLoading = new RGBModel(VALUE_LOADING)

enum Color {
    BLUEBERRY = "Blueberry",
    GRAPE = "Grape",
    TANGERINE = "Tangerine",
    LIME = "Lime",
}

const choiceKnown = new EnumModel<Color>(Color.GRAPE, Color)
const choiceUnknown = new EnumModel<Color>(VALUE_UNKNOWN, Color)
const choiceLoading = new EnumModel<Color>(VALUE_LOADING, Color)

const comboTextKnown = new TextModel("")
const comboTextUnknown = new TextModel("")
const comboTextLoading = new TextModel("")

const optionKnown = new OptionModel<string>("Grape", ["Blueberry", "Grape", "Tangerine", "Lime"])
const optionUnknown = new OptionModel<string>(VALUE_UNKNOWN, ["Blueberry", "Grape", "Tangerine", "Lime"])
const optionLoading = new OptionModel<string>(VALUE_LOADING, ["Blueberry", "Grape", "Tangerine", "Lime"])

const optionTextKnown = new TextModel("")
const optionTextUnknown = new TextModel("")
const optionTextLoading = new TextModel("")

class PercentConverter extends Converter<string> {
    constructor(private source: NumberModel) {
        super()
    }
    output(): string {
        return `${this.source.value} %`
    }
    input(value: string) {
        this.source.value = parseFloat(value)
    }
}

const converterKnown = new PercentConverter(numberKnown)
const converterUnknown = new PercentConverter(numberKnown)
converterUnknown.value = VALUE_UNKNOWN
const converterLoading = new PercentConverter(numberKnown)
converterLoading.value = VALUE_LOADING

const zonedKnown = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
const zonedUnknown = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
zonedUnknown.value = VALUE_UNKNOWN
const zonedLoading = new ZonedDateTimeModel(Temporal.ZonedDateTime.from("1969-07-20T20:17:40[America/New_York]"))
zonedLoading.value = VALUE_LOADING

const plainKnown = new PlainDateModel("1969-07-20")
const plainUnknown = new PlainDateModel("1969-07-20")
plainUnknown.value = VALUE_UNKNOWN
const plainLoading = new PlainDateModel("1969-07-20")
plainLoading.value = VALUE_LOADING

//
// View Layer
//

export default () => (
    <>
        <style>{`
            th {
                background-color: var(--tx-gray-300);
            }
        `}</style>

        <h3>Special Values</h3>

        <div class="section">
            A model can hold the special values <em>VALUE_UNKNOWN</em> (the value is not known, the user may provide
            one) and <em>VALUE_LOADING</em> (the value is known, but not available yet). The views show them with a
            checker or stripe pattern and do not show a value. Use <em>isUnknown()</em> and <em>isLoading()</em> to
            check for them. Reading <em>value</em> returns <em>undefined</em> in that case.
        </div>

        <h5>NumberModel</h5>
        <div class="section">
            <table>
                <tr>
                    <th></th>
                    <th>value is known</th>
                    <th>value is unknown</th>
                    <th>value is loading</th>
                </tr>
                <tr>
                    <th>&lt;TextField&gt;</th>
                    <td><TextField model={numberKnown} /></td>
                    <td><TextField model={numberUnknown} /></td>
                    <td><TextField model={numberLoading} /></td>
                </tr>
                <tr>
                    <th>&lt;Slider&gt;</th>
                    <td><div style={{ width: "200px" }}><Slider model={numberKnown} /></div></td>
                    <td><div style={{ width: "200px" }}><Slider model={numberUnknown} /></div></td>
                    <td><div style={{ width: "200px" }}><Slider model={numberLoading} /></div></td>
                </tr>
                <tr>
                    <th>&lt;Display&gt;</th>
                    <td><Display model={numberKnown} /></td>
                    <td><Display model={numberUnknown} /></td>
                    <td><Display model={numberLoading} /></td>
                </tr>
            </table>
        </div>

        <h5>IntegerModel</h5>
        <div class="section">
            <table>
                <tr>
                    <th></th>
                    <th>value is known</th>
                    <th>value is unknown</th>
                    <th>value is loading</th>
                </tr>
                <tr>
                    <th>&lt;TextField&gt;</th>
                    <td><TextField model={integerKnown} /></td>
                    <td><TextField model={integerUnknown} /></td>
                    <td><TextField model={integerLoading} /></td>
                </tr>
                <tr>
                    <th>&lt;Slider&gt;</th>
                    <td><div style={{ width: "200px" }}><Slider model={integerKnown} /></div></td>
                    <td><div style={{ width: "200px" }}><Slider model={integerUnknown} /></div></td>
                    <td><div style={{ width: "200px" }}><Slider model={integerLoading} /></div></td>
                </tr>
                <tr>
                    <th>&lt;Display&gt;</th>
                    <td><Display model={integerKnown} /></td>
                    <td><Display model={integerUnknown} /></td>
                    <td><Display model={integerLoading} /></td>
                </tr>
            </table>
        </div>

        <h5>TextModel</h5>
        <div class="section">
            <table>
                <tr>
                    <th></th>
                    <th>value is known</th>
                    <th>value is unknown</th>
                    <th>value is loading</th>
                </tr>
                <tr>
                    <th>&lt;TextField&gt;</th>
                    <td><TextField model={textKnown} /></td>
                    <td><TextField model={textUnknown} /></td>
                    <td><TextField model={textLoading} /></td>
                </tr>
                <tr>
                    <th>&lt;TextArea&gt;</th>
                    <td><div style={{ width: "200px" }}><TextArea model={textKnown} /></div></td>
                    <td><div style={{ width: "200px" }}><TextArea model={textUnknown} /></div></td>
                    <td><div style={{ width: "200px" }}><TextArea model={textLoading} /></div></td>
                </tr>
                <tr>
                    <th>&lt;Display&gt;</th>
                    <td><Display model={textKnown} /></td>
                    <td><Display model={textUnknown} /></td>
                    <td><Display model={textLoading} /></td>
                </tr>
            </table>
        </div>

        <h5>EmailModel</h5>
        <div class="section">
            <table>
                <tr>
                    <th></th>
                    <th>value is known</th>
                    <th>value is unknown</th>
                    <th>value is loading</th>
                </tr>
                <tr>
                    <th>&lt;TextField&gt;</th>
                    <td><TextField model={emailKnown} /></td>
                    <td><TextField model={emailUnknown} /></td>
                    <td><TextField model={emailLoading} /></td>
                </tr>
                <tr>
                    <th>&lt;Display&gt;</th>
                    <td><Display model={emailKnown} /></td>
                    <td><Display model={emailUnknown} /></td>
                    <td><Display model={emailLoading} /></td>
                </tr>
            </table>
        </div>

        <h5>HtmlModel</h5>
        <div class="section">
            <table>
                <tr>
                    <th></th>
                    <th>value is known</th>
                    <th>value is unknown</th>
                    <th>value is loading</th>
                </tr>
                <tr>
                    <th>&lt;TextField&gt;</th>
                    <td><TextField model={htmlKnown} /></td>
                    <td><TextField model={htmlUnknown} /></td>
                    <td><TextField model={htmlLoading} /></td>
                </tr>
                <tr>
                    <th>&lt;TextArea&gt;</th>
                    <td><div style={{ width: "200px" }}><TextArea model={htmlKnown} /></div></td>
                    <td><div style={{ width: "200px" }}><TextArea model={htmlUnknown} /></div></td>
                    <td><div style={{ width: "200px" }}><TextArea model={htmlLoading} /></div></td>
                </tr>
                <tr>
                    <th>&lt;Display&gt;</th>
                    <td><Display model={htmlKnown} /></td>
                    <td><Display model={htmlUnknown} /></td>
                    <td><Display model={htmlLoading} /></td>
                </tr>
            </table>
        </div>

        <h5>BooleanModel</h5>
        <div class="section">
            <table>
                <tr>
                    <th></th>
                    <th>value is known</th>
                    <th>value is unknown</th>
                    <th>value is loading</th>
                </tr>
                <tr>
                    <th>&lt;Checkbox&gt;</th>
                    <td><Checkbox model={booleanKnown} /></td>
                    <td><Checkbox model={booleanUnknown} /></td>
                    <td><Checkbox model={booleanLoading} /></td>
                </tr>
                <tr>
                    <th>&lt;Switch&gt;</th>
                    <td><Switch model={booleanKnown} /></td>
                    <td><Switch model={booleanUnknown} /></td>
                    <td><Switch model={booleanLoading} /></td>
                </tr>
            </table>
        </div>

        <h5>RGBModel</h5>
        <div class="section">
            <table>
                <tr>
                    <th></th>
                    <th>value is known</th>
                    <th>value is unknown</th>
                    <th>value is loading</th>
                </tr>
                <tr>
                    <th>&lt;ColorSelector&gt;</th>
                    <td><ColorSelector model={colorKnown} /></td>
                    <td><ColorSelector model={colorUnknown} /></td>
                    <td><ColorSelector model={colorLoading} /></td>
                </tr>
            </table>
        </div>

        <h5>OptionModel</h5>
        <div class="section">
            <table>
                <tr>
                    <th></th>
                    <th>value is known</th>
                    <th>value is unknown</th>
                    <th>value is loading</th>
                </tr>
                <tr>
                    <th>&lt;RadioButton&gt;</th>
                    <td>
                        <RadioButton model={optionKnown} value="Blueberry" />
                        <RadioButton model={optionKnown} value="Grape" />
                        <RadioButton model={optionKnown} value="Tangerine" />
                    </td>
                    <td>
                        <RadioButton model={optionUnknown} value="Blueberry" />
                        <RadioButton model={optionUnknown} value="Grape" />
                        <RadioButton model={optionUnknown} value="Tangerine" />
                    </td>
                    <td>
                        <RadioButton model={optionLoading} value="Blueberry" />
                        <RadioButton model={optionLoading} value="Grape" />
                        <RadioButton model={optionLoading} value="Tangerine" />
                    </td>
                </tr>
                <tr>
                    <th>&lt;Select&gt;</th>
                    <td><Select model={optionKnown} /></td>
                    <td><Select model={optionUnknown} /></td>
                    <td><Select model={optionLoading} /></td>
                </tr>
                <tr>
                    <th>&lt;ComboBox&gt;</th>
                    <td><ComboBox model={optionKnown} text={optionTextKnown} /></td>
                    <td><ComboBox model={optionUnknown} text={optionTextUnknown} /></td>
                    <td><ComboBox model={optionLoading} text={optionTextLoading} /></td>
                </tr>
            </table>
        </div>

        <h5>EnumModel</h5>
        <div class="section">
            <table>
                <tr>
                    <th></th>
                    <th>value is known</th>
                    <th>value is unknown</th>
                    <th>value is loading</th>
                </tr>
                <tr>
                    <th>&lt;RadioButton&gt;</th>
                    <td>
                        <RadioButton model={choiceKnown} value={Color.BLUEBERRY} />
                        <RadioButton model={choiceKnown} value={Color.GRAPE} />
                        <RadioButton model={choiceKnown} value={Color.TANGERINE} />
                    </td>
                    <td>
                        <RadioButton model={choiceUnknown} value={Color.BLUEBERRY} />
                        <RadioButton model={choiceUnknown} value={Color.GRAPE} />
                        <RadioButton model={choiceUnknown} value={Color.TANGERINE} />
                    </td>
                    <td>
                        <RadioButton model={choiceLoading} value={Color.BLUEBERRY} />
                        <RadioButton model={choiceLoading} value={Color.GRAPE} />
                        <RadioButton model={choiceLoading} value={Color.TANGERINE} />
                    </td>
                </tr>
                <tr>
                    <th>&lt;Select&gt;</th>
                    <td><Select model={choiceKnown} /></td>
                    <td><Select model={choiceUnknown} /></td>
                    <td><Select model={choiceLoading} /></td>
                </tr>
                <tr>
                    <th>&lt;ComboBox&gt;</th>
                    <td><ComboBox model={choiceKnown} text={comboTextKnown} /></td>
                    <td><ComboBox model={choiceUnknown} text={comboTextUnknown} /></td>
                    <td><ComboBox model={choiceLoading} text={comboTextLoading} /></td>
                </tr>
            </table>
        </div>

        <h5>Converter</h5>
        <div class="section">
            <table>
                <tr>
                    <th></th>
                    <th>value is known</th>
                    <th>value is unknown</th>
                    <th>value is loading</th>
                </tr>
                <tr>
                    <th>&lt;TextField&gt;</th>
                    <td><TextField model={converterKnown} /></td>
                    <td><TextField model={converterUnknown} /></td>
                    <td><TextField model={converterLoading} /></td>
                </tr>
            </table>
        </div>

        <h5>ZonedDateTimeModel</h5>
        <div class="section">
            <table>
                <tr>
                    <th></th>
                    <th>value is known</th>
                    <th>value is unknown</th>
                    <th>value is loading</th>
                </tr>
                <tr>
                    <th>&lt;Calendar&gt;</th>
                    <td><Calendar model={zonedKnown} /></td>
                    <td><Calendar model={zonedUnknown} /></td>
                    <td><Calendar model={zonedLoading} /></td>
                </tr>
                <tr>
                    <th>&lt;DatePicker&gt;</th>
                    <td><DatePicker model={zonedKnown} /></td>
                    <td><DatePicker model={zonedUnknown} /></td>
                    <td><DatePicker model={zonedLoading} /></td>
                </tr>
                <tr>
                    <th>&lt;TimePicker&gt;</th>
                    <td><TimePicker model={zonedKnown} /></td>
                    <td><TimePicker model={zonedUnknown} /></td>
                    <td><TimePicker model={zonedLoading} /></td>
                </tr>
            </table>
        </div>

        <h5>PlainDateModel</h5>
        <div class="section">
            <table>
                <tr>
                    <th></th>
                    <th>value is known</th>
                    <th>value is unknown</th>
                    <th>value is loading</th>
                </tr>
                <tr>
                    <th>&lt;Calendar&gt;</th>
                    <td><Calendar model={plainKnown} /></td>
                    <td><Calendar model={plainUnknown} /></td>
                    <td><Calendar model={plainLoading} /></td>
                </tr>
                <tr>
                    <th>&lt;DatePicker&gt;</th>
                    <td><DatePicker model={plainKnown} /></td>
                    <td><DatePicker model={plainUnknown} /></td>
                    <td><DatePicker model={plainLoading} /></td>
                </tr>
            </table>
        </div>
        {code}
    </>
)
