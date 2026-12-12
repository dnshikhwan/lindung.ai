import { pathOf } from "@/components/iso/iso-kit";
import { type GateState } from "./model";
import { DIAL, DIAL_R, DIAL_TOP, DIE_DROP, at, shift } from "./view";

export interface GateFrame {
  carriage: string;
  plungers: [string, string, string];
  needle: string;
  masked: [boolean, boolean, boolean];
}

const RAD = Math.PI / 180;

export function frameOf(s: GateState): GateFrame {
  // Smooth needle sweep from -135deg (0 tokens) to +135deg (3 tokens)
  const smoothTokens = Math.min(3, Math.max(0, s.travel * 3.6 - 0.2));
  const angle = (-135 + (smoothTokens / 3) * 270) * RAD;
  const tipR = DIAL_R - 3.2;
  const tailR = 3.5;

  const tail = at([
    DIAL[0] - tailR * Math.cos(angle),
    DIAL[1] - tailR * Math.sin(angle),
    DIAL_TOP + 0.3,
  ]);
  const tip = at([
    DIAL[0] + tipR * Math.cos(angle),
    DIAL[1] + tipR * Math.sin(angle),
    DIAL_TOP + 0.3,
  ]);

  return {
    carriage: shift(s.carriageX, 0),
    plungers: [
      shift(0, -s.plunges[0] * DIE_DROP),
      shift(0, -s.plunges[1] * DIE_DROP),
      shift(0, -s.plunges[2] * DIE_DROP),
    ],
    needle: pathOf([tail, tip]),
    masked: s.masked,
  };
}
