import { IntegerModel } from "@toad/appkit/IntegerModel"
import { NumberModel } from "@toad/appkit/NumberModel"
import { RGBAModel } from "@toad/appkit/RGBAModel"
import { ColorSelector } from "@toad/viewkit/ColorSelector"
import { Slider } from "@toad/viewkit/Slider"
import { TextField } from "@toad/viewkit/TextField"
import { code } from "./index.source"
import { Form, FormHelp, FormLabel } from "@toad/viewkit/Form"
import { FormText } from "@toad/viewkit/FormText"
import { BigNumberModel } from "@toad/appkit/BigNumberModel"
import { SMPTEConverter } from "@toad/appkit/smpte"
import { FormSlider } from "@toad/viewkit/FormSlider"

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

const frame = new IntegerModel(89356, { min: 0, max: 691200, step: 1, label: "Frame" })
const fps = new IntegerModel(24, { min: 1, step: 1, label: "fps" })
const smpte = new SMPTEConverter(frame, fps, { label: "SMPTE" })

//
// View Layer
//

export default () => (
    <>
        <h3>Number</h3>

        <div class="section">
            Note that number models also accept string values with expressions, e.g. <code>6 * 7</code>
            {" "}which are then evaluated.
        </div>

        <div style={{ display: "flex", flexDirection: "row", alignItems: "flex-start" }}>
        <div>

            <h5>&lt;Text&gt; &amp; &lt;Slider&gt; with NumberModel</h5>
            <div class="section">
                <p>
                    NumberModel is a wrapper for JavaScript's number type.
                </p>
                <TextField model={floatModel} style={{ width: "5em" }} />
                <Slider model={floatModel} />
            </div>

            <h5>&lt;Text&gt; &amp; &lt;Slider&gt; with IntegerModel</h5>
            <div class="section">
                <p>
                    IntegerModel is a wrapper for JavaScript's number type which rounds
                    values assigned to it to integer.
                </p>
                <TextField model={integerModel} style={{ width: "5em" }} />
                <Slider model={integerModel} />
            </div>

            <h5>&lt;Text&gt; &amp; &lt;Slider&gt; with BigNumberModel</h5>
            <div class="section">
                <p>
                    BigNumberModel is a wrapper for <a href="https://github.com/MikeMcl/bignumber.js">bignumber.js</a>'
                    supporting arbitrary-precision decimal and non-decimal arithmetic operations.
                </p>
                <TextField model={bigNumberModel} style={{ width: "5em" }} />
                <Slider model={bigNumberModel} />
            </div>

            <h5>&lt;Slider&gt; for Range</h5>
            <div class="section">
                <Slider model={[pairLow, pairHigh]} />
                <Form>
                    <FormText model={pairLow} />
                    <FormText model={pairHigh} />
                </Form>
            </div>
            <h5>&lt;Slider&gt; for Range with Value</h5>
            <div class="section">
                <Slider model={[loopStart, position, loopEnd]} />
                <Form>
                    <FormText model={loopStart} />
                    <FormText model={position} />
                    <FormText model={loopEnd} />
                </Form>
            </div>
        </div>
        <div>

            <h5>&lt;Converter&gt; with IntegerModel</h5>
            <div class="section">
                <p>
                    Subclasses of Converter can convert values from and to from another model.<br />
                    SMPTEConverter takes two IntegerModels, frame and fps, to view and edit them
                    in SMPTE notation (hour:minute:second:frame)
                </p>

                <Form>
                    <FormSlider model={frame} />
                    <FormText model={fps} />
                    <FormText model={smpte} />
                </Form>
            </div>

            <h5>&lt;ColorSelector&gt;</h5>

            <div class="section">
                <ColorSelector model={colorModel} />
            </div>
        </div>
        </div>

        {code}
    </>
)
