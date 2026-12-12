import * as React from "react";
import { Dots, FaceText, Line, Solid } from "@/components/iso/react/draw";
import {
  BASE_ART,
  CARRIAGE_ART,
  DIAL_ART,
  FRAME_BACK_ART,
  FRAME_FRONT_ART,
  FRONT_ROD_ART,
  GATE_BACK_ART,
  GATE_TOP_FRONT_ART,
  PLUNGER_ART,
} from "./geometry";
import { GateLive } from "./live";

const BASE = (
  <g key="base">
    <path className="iso-halo" d={BASE_ART.halo} />
    {BASE_ART.feet.map((parts, index) => (
      <g key={index}>
        {parts.map((paths, part) => (
          <Solid
            key={part}
            paths={paths}
            tone={part ? "mid" : "lo"}
            crease="faint"
          />
        ))}
      </g>
    ))}
    <Solid paths={BASE_ART.slab} tone="mid" crease="faint" />
    <Line d={BASE_ART.groove} tone="lo" />
    <Line d={BASE_ART.screwRings} tone="lo" />
    <Dots points={BASE_ART.screws} size={0.5} tone="mid" />
    <Solid paths={BASE_ART.plate} tone="lo" crease="none" />
    <Line d={BASE_ART.plateLine} tone="faint" />
    <Line d={BASE_ART.plateRule} tone="lo" free />
    <Dots points={BASE_ART.plateScrews} size={0.45} tone="mid" />
    <Line d={BASE_ART.rulerBase} tone="faint" />
    <Line d={BASE_ART.rulerMinor} tone="lo" />
    <Line d={BASE_ART.rulerMajor} tone="mid" />
    <Line d={BASE_ART.rulerZero} tone="lit" />
    <FaceText transform={BASE_ART.rawZoneLabel} size={5.2} tone="mid" anchor="middle">
      RAW DOCUMENT
    </FaceText>
    <FaceText transform={BASE_ART.aiZoneLabel} size={5.2} tone="hi" anchor="middle">
      MASKED TO AI
    </FaceText>
    <FaceText transform={BASE_ART.bridgeZoneLabel} size={4.4} tone="hi" anchor="middle">
      LINDUNG GATE
    </FaceText>
  </g>
);

const FRAME_BACK = (
  <g key="frame-back">
    <Solid paths={FRAME_BACK_ART.leftBlock} tone="mid" crease="faint" />
    <Dots points={FRAME_BACK_ART.leftScrews} size={0.5} tone="mid" />
    <Line d={FRAME_BACK_ART.leftBores} tone="lo" />
    <Solid paths={FRAME_BACK_ART.bedFloor} tone="lo" crease="none" flat />
    <Line d={FRAME_BACK_ART.bedGrid} tone="faint" />
    <Solid paths={FRAME_BACK_ART.backRod} tone="mid" crease="none" />
  </g>
);

const GATE_BACK = (
  <g key="gate-back">
    <Solid paths={GATE_BACK_ART.foot} tone="lo" crease="faint" />
    <Solid paths={GATE_BACK_ART.pillar} tone="mid" crease="faint" />
    <Line d={GATE_BACK_ART.seam} tone="faint" />
  </g>
);

const CARRIAGE_BASE = (
  <g key="carriage-base">
    <path className="iso-halo gate-shadow" d={CARRIAGE_ART.halo} />
    {CARRIAGE_ART.backBushes.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    <Solid paths={CARRIAGE_ART.plate} tone="mid" crease="faint" />
    <Line d={CARRIAGE_ART.seat} tone="lo" />
    <Dots points={CARRIAGE_ART.rivets} size={0.4} tone="lo" />
    <Solid paths={CARRIAGE_ART.doc} tone="hi" crease="faint" />
    <Line d={CARRIAGE_ART.docGroove} tone="faint" />
  </g>
);

const SLUGS: [React.ReactNode, React.ReactNode, React.ReactNode] = [
  <g key="slug-0">
    <Solid paths={CARRIAGE_ART.slugs[0].body} tone="hi" crease="faint" />
    <text
      className="iso-face-text gate-slug-text gate-slug-raw"
      transform={CARRIAGE_ART.slugs[0].labelMatrix}
      fontSize={5.5}
      textAnchor="middle"
      dominantBaseline="central"
    >
      {CARRIAGE_ART.slugs[0].rawLabel}
    </text>
    <text
      className="iso-face-text gate-slug-text gate-slug-tok"
      transform={CARRIAGE_ART.slugs[0].labelMatrix}
      fontSize={4.8}
      textAnchor="middle"
      dominantBaseline="central"
    >
      {CARRIAGE_ART.slugs[0].tokenLabel}
    </text>
  </g>,
  <g key="slug-1">
    <Solid paths={CARRIAGE_ART.slugs[1].body} tone="hi" crease="faint" />
    <text
      className="iso-face-text gate-slug-text gate-slug-raw"
      transform={CARRIAGE_ART.slugs[1].labelMatrix}
      fontSize={5.5}
      textAnchor="middle"
      dominantBaseline="central"
    >
      {CARRIAGE_ART.slugs[1].rawLabel}
    </text>
    <text
      className="iso-face-text gate-slug-text gate-slug-tok"
      transform={CARRIAGE_ART.slugs[1].labelMatrix}
      fontSize={4.8}
      textAnchor="middle"
      dominantBaseline="central"
    >
      {CARRIAGE_ART.slugs[1].tokenLabel}
    </text>
  </g>,
  <g key="slug-2">
    <Solid paths={CARRIAGE_ART.slugs[2].body} tone="hi" crease="faint" />
    <text
      className="iso-face-text gate-slug-text gate-slug-raw"
      transform={CARRIAGE_ART.slugs[2].labelMatrix}
      fontSize={5.5}
      textAnchor="middle"
      dominantBaseline="central"
    >
      {CARRIAGE_ART.slugs[2].rawLabel}
    </text>
    <text
      className="iso-face-text gate-slug-text gate-slug-tok"
      transform={CARRIAGE_ART.slugs[2].labelMatrix}
      fontSize={4.8}
      textAnchor="middle"
      dominantBaseline="central"
    >
      {CARRIAGE_ART.slugs[2].tokenLabel}
    </text>
  </g>,
];

const CARRIAGE_FRONT = (
  <g key="carriage-front">
    {CARRIAGE_ART.frontBushes.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    <Dots points={CARRIAGE_ART.frontBushScrews} size={0.45} tone="mid" />
  </g>
);

const FRONT_ROD = (
  <g key="front-rod">
    <Solid paths={FRONT_ROD_ART} tone="mid" crease="none" />
  </g>
);

const PLUNGERS: [React.ReactNode, React.ReactNode, React.ReactNode] = [
  <g key="plunger-0">
    <Solid paths={PLUNGER_ART[0].stem} tone="mid" crease="none" />
    <Solid paths={PLUNGER_ART[0].head} tone="hi" crease="faint" />
  </g>,
  <g key="plunger-1">
    <Solid paths={PLUNGER_ART[1].stem} tone="mid" crease="none" />
    <Solid paths={PLUNGER_ART[1].head} tone="hi" crease="faint" />
  </g>,
  <g key="plunger-2">
    <Solid paths={PLUNGER_ART[2].stem} tone="mid" crease="none" />
    <Solid paths={PLUNGER_ART[2].head} tone="hi" crease="faint" />
  </g>,
];

const GATE_TOP_FRONT = (
  <g key="gate-top-front">
    <Solid paths={GATE_TOP_FRONT_ART.beam} tone="mid" crease="faint" />
    <Line d={GATE_TOP_FRONT_ART.beamGroove} tone="faint" />
    <Line d={GATE_TOP_FRONT_ART.statusBar} tone="lit" />
    <Dots points={GATE_TOP_FRONT_ART.beamScrews} size={0.45} tone="mid" />
    {GATE_TOP_FRONT_ART.collars.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    {GATE_TOP_FRONT_ART.knobs.map((knob, index) => (
      <g key={index}>
        <Solid paths={knob.body} tone="mid" crease="faint" />
        <Line d={knob.knurl} tone="lo" />
        <Line d={knob.cap} tone="faint" />
      </g>
    ))}
    <Solid paths={GATE_TOP_FRONT_ART.frontFoot} tone="lo" crease="faint" />
    <Dots points={GATE_TOP_FRONT_ART.frontFootScrews} size={0.45} tone="mid" />
    <Solid paths={GATE_TOP_FRONT_ART.frontPillar} tone="mid" crease="faint" />
    <Line d={GATE_TOP_FRONT_ART.frontSeam} tone="faint" />
  </g>
);

const FRAME_FRONT = (
  <g key="frame-front">
    <Solid paths={FRAME_FRONT_ART.rightBlock} tone="mid" crease="faint" />
    <Dots points={FRAME_FRONT_ART.rightScrews} size={0.5} tone="mid" />
    <Line d={FRAME_FRONT_ART.rodEnds} tone="lo" />
    <Dots points={FRAME_FRONT_ART.rodNuts} size={0.55} tone="mid" />
  </g>
);

const DIAL = (
  <g key="dial">
    <Solid paths={DIAL_ART.stand} tone="lo" crease="faint" />
    <Dots points={DIAL_ART.standScrews} size={0.45} tone="mid" />
    <Solid paths={DIAL_ART.crown} tone="mid" crease="faint" />
    <Solid paths={DIAL_ART.puck} tone="mid" crease="faint" />
    <Line d={DIAL_ART.knurl} tone="faint" />
    <Line d={DIAL_ART.bezel} tone="lo" />
    <Line d={DIAL_ART.face} tone="faint" />
    <Line d={DIAL_ART.minor} tone="lo" />
    <Line d={DIAL_ART.major} tone="mid" />
    <Dots points={DIAL_ART.pivot} size={0.6} tone="hi" />
    <FaceText transform={DIAL_ART.label} size={2.6} tone="lo" anchor="middle">
      TOK
    </FaceText>
  </g>
);

const LABEL =
  "An isometric benchtop masking gate. A document carriage with three data slugs slides along two guide rods through a central bridge carrying three vertical stamping dies. As each slug passes beneath the bridge, its die strokes down to replace the raw value with a token, while a dial gauge at the right counts masked tokens and confirms zero raw values leave the trusted zone.";

export function GateArt() {
  return (
    <GateLive
      label={LABEL}
      base={BASE}
      frameBack={FRAME_BACK}
      gateBack={GATE_BACK}
      carriageBase={CARRIAGE_BASE}
      slugs={SLUGS}
      carriageFront={CARRIAGE_FRONT}
      frontRod={FRONT_ROD}
      plungers={PLUNGERS}
      gateTopFront={GATE_TOP_FRONT}
      frameFront={FRAME_FRONT}
      dial={DIAL}
    />
  );
}
