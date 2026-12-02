import { AccelerationModel } from "@toad/appkit/units/AccelerationModel"
import { AreaModel } from "@toad/appkit/units/AreaModel"
import { FactorModel } from "@toad/appkit/units/FactorModel"
import { LengthModel } from "@toad/appkit/units/LengthModel"
import { MassModel } from "@toad/appkit/units/MassModel"
import { RotationModel } from "@toad/appkit/units/RotationModel"
import { TimeModel } from "@toad/appkit/units/TimeModel"
import { VelocityModel } from "@toad/appkit/units/VelocityModel"
import { VolumeModel } from "@toad/appkit/units/VolumeModel"
import { Form } from "@toad/viewkit/Form"
import { FormText } from "@toad/viewkit/FormText"
import { code } from "./index.source"

//
// APPLICATION LAYER
//

const lengthModel = new LengthModel(42, { label: "Length" })
const massModel = new MassModel(42, { label: "Mass" })
const timeModel = new TimeModel(42, { label: "Time" })
const volumeModel = new VolumeModel(42, { label: "Volume" })
const areaModel = new AreaModel(42, { label: "Area" })
const velocityModel = new VelocityModel(42, { label: "Velocity" })
const accelerationModel = new AccelerationModel(42, { label: "Acceleration" })
const rotationModel = new RotationModel(42, { label: "Rotation" })
const factorModel = new FactorModel(42, { label: "Factor" })

//
// VIEW LAYER
//

export default () => (
    <>
        <h3>Unit</h3>
        <div class="section">
            <p>
                Each unit model shows its value together with its symbol, e.g. <code>42 m</code>.
            </p>
        </div>

        <Form>
            <FormText model={lengthModel} />
            <FormText model={massModel} />
            <FormText model={timeModel} />
            <FormText model={volumeModel} />
            <FormText model={areaModel} />
            <FormText model={velocityModel} />
            <FormText model={accelerationModel} />
            <FormText model={rotationModel} />
            <FormText model={factorModel} />
        </Form>

        {code}
    </>
)
