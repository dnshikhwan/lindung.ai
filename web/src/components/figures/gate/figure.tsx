import { Plate } from "@/components/iso/react/draw";
import { GateArt } from "./art";
import { REST_STATE, readoutOf } from "./model";
import "./gate.css";

export function MaskingGateFigure() {
  return (
    <div className="gate-wrap iso mt-10">
      <Plate
        fig="Fig 1"
        title="Masking gate"
        hint="Drag carriage ← →"
        readout={readoutOf(REST_STATE)}
        keys={[
          { mark: "red", label: "Raw personal field (NRIC, Phone, Card)" },
          { mark: "lit", label: "Masked token sent to AI ([NRIC], [PHONE], [CARD])" },
          { mark: "edge", label: "Lindung masking bridge & token dial" },
        ]}
        caption="Drag the document carriage across the Lindung gate: raw NRIC, Phone, and Card slugs enter in amber, get stamped under the bridge, and emerge as masked tokens on the AI side with zero raw values sent."
      >
        <GateArt />
      </Plate>
    </div>
  );
}
