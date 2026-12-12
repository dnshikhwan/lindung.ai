export interface GateState {
  /** Normalized carriage travel from 0 (raw infeed) to 1 (masked outfeed). */
  travel: number;
  /** Carriage world X offset relative to center (x = 0). */
  carriageX: number;
  /** Individual die plunge depth in [0, 1] for NRIC, Phone, Card. */
  plunges: [number, number, number];
  /** Whether each field slug has crossed the masking gate. */
  masked: [boolean, boolean, boolean];
  /** Count of masked tokens (0..3). */
  tokenCount: number;
  /** Count of raw values still exposed on the AI side (always 0). */
  rawSent: number;
}

export const TRAVEL_MIN = -62;
export const TRAVEL_MAX = 62;
export const FIELD_OFFSETS: readonly [number, number, number] = [-26, 0, 26];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Bell-shaped cam profile: peaks at 1 when a field slug sits directly under x = 0. */
function camPlunge(fieldWorldX: number): number {
  const dist = Math.abs(fieldWorldX);
  const span = 18;
  if (dist >= span) return 0;
  const u = 1 - dist / span;
  return u * u * (3 - 2 * u);
}

export function stateAt(rawTravel: number): GateState {
  const travel = clamp(rawTravel, 0, 1);
  const carriageX = TRAVEL_MIN + travel * (TRAVEL_MAX - TRAVEL_MIN);

  const worldXs = FIELD_OFFSETS.map((off) => carriageX + off) as [
    number,
    number,
    number,
  ];
  const plunges = worldXs.map((wx) => camPlunge(wx)) as [
    number,
    number,
    number,
  ];
  const masked = worldXs.map((wx) => wx >= 2) as [boolean, boolean, boolean];
  const tokenCount = masked.filter(Boolean).length;

  return {
    travel,
    carriageX,
    plunges,
    masked,
    tokenCount,
    rawSent: 0,
  };
}

const FIELD_NAMES = ["NRIC", "PHONE", "CARD"] as const;

export function readoutOf(s: GateState): string {
  const tokens = FIELD_NAMES.filter((_, i) => s.masked[i]).map((n) => `[${n}]`);
  if (tokens.length === 0) return "Raw doc · 0/3 masked · 0 raw to AI";
  return `AI receives: ${tokens.join(" ")} · 0 raw`;
}

export function spokenOf(s: GateState): string {
  return `Masking gate at ${Math.round(s.travel * 100)} percent: ${s.tokenCount} of 3 fields replaced with tokens, 0 raw values sent to AI.`;
}

export const REST_TRAVEL = 0.72;
export const REST_STATE = stateAt(REST_TRAVEL);
