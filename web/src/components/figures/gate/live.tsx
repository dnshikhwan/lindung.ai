"use client";

import * as React from "react";
import { IsoFigure } from "@/components/iso/react/draw";
import { asksForStillness } from "@/components/iso/react/live";
import { frameOf } from "./frame";
import {
  REST_STATE,
  REST_TRAVEL,
  TRAVEL_MAX,
  TRAVEL_MIN,
  readoutOf,
  spokenOf,
  stateAt,
} from "./model";
import { EX, HEIGHT, WIDTH, at } from "./view";

const FOLLOW = 0.09;
const TOUR_DELAY = 1200;
const TOUR_BACK = 4200;
const LOOP = 7.4;
const MAX_DT = 1 / 30;
const STEP = 0.08;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smoothstep = (t: number) => {
  const u = clamp(t, 0, 1);
  return u * u * (3 - 2 * u);
};

function tourTravel(t: number): number {
  const phase = t % LOOP;
  if (phase < 0.8) return 0.08;
  if (phase < 3.6) return 0.08 + 0.84 * smoothstep((phase - 0.8) / 2.6);
  if (phase < 5.0) return 0.92;
  return 0.92 - 0.84 * smoothstep((phase - 5.0) / 2.0);
}

interface Props {
  label: string;
  base: React.ReactNode;
  frameBack: React.ReactNode;
  gateBack: React.ReactNode;
  carriageBase: React.ReactNode;
  slugs: [React.ReactNode, React.ReactNode, React.ReactNode];
  carriageFront: React.ReactNode;
  frontRod: React.ReactNode;
  plungers: [React.ReactNode, React.ReactNode, React.ReactNode];
  gateTopFront: React.ReactNode;
  frameFront: React.ReactNode;
  dial: React.ReactNode;
}

const REST_FRAME = frameOf(REST_STATE);

export function GateLive(props: Props) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const readoutRef = React.useRef<Element | null>(null);
  const carriageRef = React.useRef<SVGGElement | null>(null);
  const plungerRefs = React.useRef<(SVGGElement | null)[]>([null, null, null]);
  const slugRefs = React.useRef<(SVGGElement | null)[]>([null, null, null]);
  const needleRef = React.useRef<SVGPathElement | null>(null);

  const current = React.useRef(REST_TRAVEL);
  const target = React.useRef(REST_TRAVEL);
  const raf = React.useRef(0);
  const last = React.useRef(0);
  const clock = React.useRef(0);
  const touring = React.useRef(false);
  const dragging = React.useRef(false);

  const [visible, setVisible] = React.useState(false);
  const [engaged, setEngaged] = React.useState(false);
  const [idle, setIdle] = React.useState(true);
  const [poke, setPoke] = React.useState(0);

  const paint = React.useCallback(
    (travel: number) => {
      const s = stateAt(travel);
      const f = frameOf(s);
      carriageRef.current?.setAttribute("transform", f.carriage);
      for (let i = 0; i < 3; i++) {
        plungerRefs.current[i]?.setAttribute("transform", f.plungers[i]);
        const slugEl = slugRefs.current[i];
        if (slugEl) {
          if (f.masked[i]) slugEl.dataset.masked = "";
          else delete slugEl.dataset.masked;
        }
      }
      needleRef.current?.setAttribute("d", f.needle);

      const node = rootRef.current;
      if (node) {
        readoutRef.current ??=
          node.closest(".iso-plate")?.querySelector("[data-readout]") ?? null;
        const text = readoutOf(s);
        if (readoutRef.current && readoutRef.current.textContent !== text) {
          readoutRef.current.textContent = text;
        }
        const pct = `${Math.round(s.travel * 100)}`;
        if (node.getAttribute("aria-valuenow") !== pct) {
          node.setAttribute("aria-valuenow", pct);
        }
        const spoken = spokenOf(s);
        if (node.getAttribute("aria-valuetext") !== spoken) {
          node.setAttribute("aria-valuetext", spoken);
        }
      }
    },
    [],
  );

  const stop = React.useCallback(() => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
  }, []);

  const run = React.useCallback(() => {
    if (raf.current) return;
    last.current = 0;
    const tick = (now: number) => {
      const dt = last.current
        ? Math.min((now - last.current) / 1000, MAX_DT)
        : 1 / 60;
      last.current = now;
      const still = asksForStillness();

      if (touring.current && !still) {
        clock.current += dt;
        target.current = tourTravel(clock.current);
      }

      const alpha = still ? 1 : 1 - Math.exp(-dt / FOLLOW);
      current.current += (target.current - current.current) * alpha;
      if (Math.abs(target.current - current.current) < 0.001) {
        current.current = target.current;
      }

      paint(current.current);
      const done =
        !touring.current && Math.abs(target.current - current.current) < 0.001;
      raf.current = done ? 0 : requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [paint]);

  const steer = React.useCallback(
    (nextTravel: number) => {
      touring.current = false;
      target.current = clamp(nextTravel, 0, 1);
      run();
    },
    [run],
  );

  React.useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver((entries) => {
      setVisible(Boolean(entries.at(-1)?.isIntersecting));
    });
    obs.observe(node);
    return () => {
      obs.disconnect();
      stop();
    };
  }, [stop]);

  React.useEffect(() => {
    if (engaged) return;
    const id = window.setTimeout(() => setIdle(true), TOUR_BACK);
    return () => window.clearTimeout(id);
  }, [engaged, poke]);

  React.useEffect(() => {
    if (!visible) {
      touring.current = false;
      stop();
      return;
    }
    if (idle && !engaged && !asksForStillness()) {
      const id = window.setTimeout(() => {
        clock.current = 2.4;
        touring.current = true;
        run();
      }, TOUR_DELAY);
      return () => {
        window.clearTimeout(id);
        touring.current = false;
      };
    }
    touring.current = false;
  }, [visible, idle, engaged, run, stop]);

  const travelFromClientX = (clientX: number) => {
    const svg = rootRef.current?.querySelector("svg");
    const box = svg?.getBoundingClientRect();
    if (!box || !box.width) return null;
    const sx = ((clientX - box.left) / box.width) * WIDTH;
    const origin = at([0, 0, 0]);
    const worldX = (sx - origin[0]) / EX[0];
    return clamp((worldX - TRAVEL_MIN) / (TRAVEL_MAX - TRAVEL_MIN), 0, 1);
  };

  const wake = () => {
    setIdle(false);
    setPoke((n) => n + 1);
  };

  return (
    <div
      ref={rootRef}
      className="gate-live"
      role="slider"
      tabIndex={0}
      aria-label="Isometric masking gate: drag or use arrow keys to slide the document carriage through the gate"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(REST_TRAVEL * 100)}
      aria-valuetext={spokenOf(REST_STATE)}
      onPointerDown={(e) => {
        const next = travelFromClientX(e.clientX);
        if (next === null) return;
        dragging.current = true;
        setEngaged(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        wake();
        steer(next);
      }}
      onPointerMove={(e) => {
        if (!dragging.current) return;
        const next = travelFromClientX(e.clientX);
        if (next === null) return;
        wake();
        steer(next);
      }}
      onPointerUp={(e) => {
        dragging.current = false;
        setEngaged(false);
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      onPointerCancel={() => {
        dragging.current = false;
        setEngaged(false);
      }}
      onFocus={() => setEngaged(true)}
      onBlur={() => setEngaged(false)}
      onKeyDown={(e) => {
        const delta = e.shiftKey ? STEP * 2 : STEP;
        let next: number | null = null;
        if (e.key === "ArrowRight" || e.key === "ArrowUp")
          next = target.current + delta;
        else if (e.key === "ArrowLeft" || e.key === "ArrowDown")
          next = target.current - delta;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = 1;
        if (next === null) return;
        e.preventDefault();
        wake();
        steer(next);
      }}
    >
      <IsoFigure width={WIDTH} height={HEIGHT} label={props.label}>
        {props.base}
        {props.frameBack}
        {props.gateBack}
        <g ref={carriageRef} transform={REST_FRAME.carriage}>
          {props.carriageBase}
          {props.slugs.map((slug, index) => (
            <g
              key={index}
              ref={(node) => {
                slugRefs.current[index] = node;
              }}
              className="gate-slug"
              data-masked={REST_FRAME.masked[index] ? "" : undefined}
            >
              {slug}
            </g>
          ))}
          {props.carriageFront}
        </g>
        {props.frontRod}
        {props.plungers.map((plunger, index) => (
          <g
            key={index}
            ref={(node) => {
              plungerRefs.current[index] = node;
            }}
            transform={REST_FRAME.plungers[index]}
          >
            {plunger}
          </g>
        ))}
        {props.gateTopFront}
        {props.frameFront}
        <g>
          {props.dial}
          <path
            ref={needleRef}
            className="iso-line gate-needle"
            data-tone="lit"
            data-free=""
            d={REST_FRAME.needle}
          />
        </g>
      </IsoFigure>
    </div>
  );
}
