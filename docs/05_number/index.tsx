import { IntegerModel } from "@toad/appkit/IntegerModel"
import { NumberModel } from "@toad/appkit/NumberModel"
import { RGBAModel } from "@toad/appkit/RGBAModel"
import { ColorSelector } from "@toad/viewkit/ColorSelector"
import { Slider } from "@toad/viewkit/Slider"
import { TextField } from "@toad/viewkit/TextField"
import { code } from "./index.source"
import { Form } from "@toad/viewkit/Form"
import { FormText } from "@toad/viewkit/FormText"
import { BigNumberModel } from "@toad/appkit/BigNumberModel"

//
// Application Layer
//

let floatModel = new NumberModel(42, { min: 0, max: 99, step: 1 })
let integerModel = new IntegerModel(42, { min: 0, max: 99, step: 1 })
let bigNumberModel = new BigNumberModel(42, { min: 0, max: 99, step: 1 })

const sliderEnabled = new NumberModel(42, { min: 0, max: 99, step: 1 })
const sliderDisabled = new NumberModel(83, { min: 0, max: 99, step: 1, enabled: false })

const colorModel = new RGBAModel({ r: 255, g: 128, b: 0 })

const loopStart = new NumberModel(10, { min: 0, max: 99, step: 1, label: "Loop start" })
const position = new NumberModel(42, { min: 0, max: 99, step: 1, label: "Position" })
const loopEnd = new NumberModel(80, { min: 0, max: 99, step: 1, label: "Loop end" })

const pairLow = new NumberModel(20, { min: 0, max: 99, step: 1, label: "Low" })
const pairHigh = new NumberModel(70, { min: 0, max: 99, step: 1, label: "High" })

//
// View Layer
//

export default () => (
    <>
        <h3>Number</h3>

        <div class="section">
            Note that number models also accept string values with expressions, e.g. <code>6 * 7</code>
            which are then evaluated.
        </div>

        <h5>&lt;Text&gt; &amp; &lt;Slider&gt; with NumberModel</h5>
        <div class="section">
            <p>
                NumberModel is a wrapper for JavaScript's number type.
            </p>
            <TextField model={floatModel} style={{ width: "100px" }} />
            <Slider model={floatModel} style={{ width: "200px" }} />
        </div>

        <h5>&lt;Text&gt; &amp; &lt;Slider&gt; with IntegerModel</h5>
        <div class="section">
            <p>
                IntegerModel is a wrapper for JavaScript's number type which rounds
                values assigned to it to integer.
            </p>
            <TextField model={integerModel} style={{ width: "100px" }} />
            <Slider model={integerModel} style={{ width: "200px" }} />
        </div>

        <h5>&lt;Text&gt; &amp; &lt;Slider&gt; with BigNumberModel</h5>
        <div class="section">
            <p>
                BigNumberModel is a wrapper for <a href="https://github.com/MikeMcl/bignumber.js">bignumber.js</a>'
                supporting arbitrary-precision decimal and non-decimal arithmetic operations.
            </p>
            <TextField model={bigNumberModel} style={{ width: "100px" }} />
            <Slider model={bigNumberModel} style={{ width: "200px" }} />
        </div>

        <h5>&lt;Slider&gt; for Range</h5>
        <div class="section">
            <Slider model={[pairLow, pairHigh]} style={{ width: "200px" }} />
            <Form>
                <FormText model={pairLow} />
                <FormText model={pairHigh} />
            </Form>
        </div>

        <h5>&lt;Slider&gt; for Range with Value</h5>
        <div class="section">
            <Slider model={[loopStart, position, loopEnd]} style={{ width: "200px" }} />
            <Form>
                <FormText model={loopStart} />
                <FormText model={position} />
                <FormText model={loopEnd} />
            </Form>
        </div>

        <h5>&lt;ColorSelector&gt;</h5>

        <div class="section">
            <ColorSelector model={colorModel} />
        </div>
        {code}
    </>
)
