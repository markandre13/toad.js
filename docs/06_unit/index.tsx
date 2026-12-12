import { AccelerationModel, AccelerationUnit } from "@toad/appkit/units/AccelerationModel"
import { AreaModel, AreaUnit } from "@toad/appkit/units/AreaModel"
import { FactorModel, FactorUnit } from "@toad/appkit/units/FactorModel"
import { LengthModel, LengthUnit } from "@toad/appkit/units/LengthModel"
import { MassModel, MassUnit } from "@toad/appkit/units/MassModel"
import { RotationModel, RotationUnit } from "@toad/appkit/units/RotationModel"
import { TimeModel, TimeUnit } from "@toad/appkit/units/TimeModel"
import { type Unit } from "@toad/appkit/units/Unit"
import { VelocityModel, VelocityUnit } from "@toad/appkit/units/VelocityModel"
import { VolumeModel, VolumeUnit } from "@toad/appkit/units/VolumeModel"
import { Form } from "@toad/viewkit/Form"
import { FormText } from "@toad/viewkit/FormText"
import { code } from "./index.source"

//
// APPLICATION LAYER
//

const symbols = (unit: Unit) => `Valid symbols are: ${Array.from(unit.symbol2scale.keys()).join(", ")}`

const lengthModel = new LengthModel(42, { label: "Length", description: symbols(LengthUnit) })
const massModel = new MassModel(42, { label: "Mass", description: symbols(MassUnit) })
const timeModel = new TimeModel(42, { label: "Time", description: symbols(TimeUnit) })
const volumeModel = new VolumeModel(42, { label: "Volume", description: symbols(VolumeUnit) })
const areaModel = new AreaModel(42, { label: "Area", description: symbols(AreaUnit) })
const velocityModel = new VelocityModel(42, { label: "Velocity", description: symbols(VelocityUnit) })
const accelerationModel = new AccelerationModel(42, { label: "Acceleration", description: symbols(AccelerationUnit) })
const rotationModel = new RotationModel(42, { label: "Rotation", description: symbols(RotationUnit) })
const factorModel = new FactorModel(42, { label: "Factor", description: symbols(FactorUnit) })

//
// VIEW LAYER
//

export default () => (
    <>
        <h3>Unit</h3>
        <div class="section">
            <p>
                Each unit model shows its value together with its symbol, e.g. <code>42 m</code>.<br />
                You can also enter expressions like the following <code>3m * 3 + 2mm</code>.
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
