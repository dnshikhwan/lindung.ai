"use client";

import { useEffect, useRef } from "react";

export type Pose = "idle" | "mask" | "ask" | "restore";

const INK = "#17202b";
const LINE = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Face({ x, y, pose }: { x: number; y: number; pose: Pose }) {
  return (
    <g>
      {pose === "mask" ? (
        <path d={`M${x - 30} ${y} q10 -11 20 0 M${x + 10} ${y} q10 -11 20 0`} fill="none" {...LINE} />
      ) : (
        [-20, 20].map((dx) => (
          <g key={dx} className="agent-blink">
            <g className="agent-look">
              <ellipse cx={x + dx} cy={y} rx="8" ry="10" fill={INK} />
              <circle cx={x + dx + 3} cy={y - 4} r="3" fill="#fff" />
            </g>
          </g>
        ))
      )}
      <ellipse cx={x - 34} cy={y + 16} rx="9" ry="6" fill="#ff8f85" opacity="0.6" />
      <ellipse cx={x + 34} cy={y + 16} rx="9" ry="6" fill="#ff8f85" opacity="0.6" />
      {pose === "ask" ? (
        <ellipse cx={x} cy={y + 20} rx="8" ry="10" fill="#c4514c" {...LINE} strokeWidth="4" />
      ) : (
        <path d={`M${x - 11} ${y + 14} q11 13 22 0`} fill="none" {...LINE} />
      )}
    </g>
  );
}

function Key() {
  return (
    <g className="agent-key" fill="none" stroke="#f0a13a" strokeWidth="8" strokeLinecap="round">
      <circle cx="202" cy="128" r="13" />
      <path d="M194 139 L174 162 M182 153 l9 8" />
    </g>
  );
}

function Perisai({ pose }: { pose: Pose }) {
  return (
    <g className="agent-breathe">
      <path d="M88 188 v18 M152 188 v18" fill="none" {...LINE} stroke="var(--limb)" strokeWidth="9" />
      <path d="M52 122 q-28 6 -26 32" fill="none" {...LINE} stroke="var(--limb)" strokeWidth="9" />
      <path className="agent-wave" d="M188 122 q30 -4 28 -36" fill="none" {...LINE} stroke="var(--limb)" strokeWidth="9" />
      <path d="M120 24 C146 42 172 48 198 48 C200 118 180 176 120 204 C60 176 40 118 42 48 C68 48 94 42 120 24Z" fill="var(--brand)" {...LINE} />
      <path d="M120 44 C140 57 160 63 180 64 C180 118 162 162 120 184 C78 162 60 118 60 64 C80 63 100 57 120 44Z" fill="#fdfaf3" />
      <Face x={120} y={104} pose={pose} />
      {pose === "mask" && (
        <text className="agent-key" x="120" y="156" textAnchor="middle" fontSize="20" fontWeight="800" fill="var(--brand)">[•••]</text>
      )}
    </g>
  );
}

export function Agent({ pose }: { pose: Pose }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function look(e: PointerEvent) {
      const box = ref.current?.getBoundingClientRect();
      if (!box) return;
      const dx = e.clientX - (box.left + box.width / 2);
      const dy = e.clientY - (box.top + box.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(4, d / 60);
      ref.current!.style.setProperty("--lx", `${(dx / d) * reach}px`);
      ref.current!.style.setProperty("--ly", `${(dy / d) * reach}px`);
    }
    window.addEventListener("pointermove", look);
    return () => window.removeEventListener("pointermove", look);
  }, []);

  return (
    <div ref={ref}>
      <svg viewBox="0 0 240 220" className="agent h-auto w-full overflow-visible" role="img" aria-label="Lindung, a shield character">
        <ellipse cx="120" cy="212" rx="72" ry="6" fill={INK} opacity="0.12" />
        <g key={pose} className="agent-pop">
          <Perisai pose={pose} />
          {pose === "restore" && <Key />}
        </g>
      </svg>
    </div>
  );
}
