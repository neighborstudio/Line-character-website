"use client";

import { useEffect, useRef, useState } from "react";

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function sectorPath(index: number, total: number) {
  const step = 360 / total;
  const start = -90 + index * step;
  const end = start + step;
  const p1 = polar(150, 150, 149, start);
  const p2 = polar(150, 150, 149, end);
  return `M 150 150 L ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A 149 149 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} Z`;
}

export default function SpinWheel({
  items,
  spinLabel = "Spin",
}: {
  items: string[];
  spinLabel?: string;
}) {
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [spinning, setSpinning] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const total = items.length;
  const step = total > 0 ? 360 / total : 360;
  const fontSize = total <= 8 ? 14 : total <= 12 ? 12 : 10;
  const radius = total <= 10 ? 96 : 104;

  function spin() {
    if (spinning || total < 2) return;
    setSpinning(true);
    setResult(null);

    const index = Math.floor(Math.random() * total);
    const target = ((360 - ((index + 0.5) * step) % 360) % 360 + 360) % 360;
    const next = Math.ceil((rotation + 1) / 360) * 360 + 360 * 5 + target;
    setRotation(next);

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setResult(items[index]);
      setSpinning(false);
    }, 4300);
  }

  return (
    <div className="wheel-stage">
      <div className="wheel-wrap">
        <span className="wheel-pointer" aria-hidden="true" />
        <svg className="wheel-svg" viewBox="0 0 300 300" role="img" aria-label="转盘">
          <g className="wheel-rotor" style={{ transform: `rotate(${rotation}deg)` }}>
            {items.map((item, i) => {
              const mid = -90 + (i + 0.5) * step;
              const pos = polar(150, 150, radius, mid);
              return (
                <g key={`${i}-${item}`}>
                  <path
                    d={sectorPath(i, total)}
                    fill={i % 2 === 0 ? "var(--paper)" : "var(--cream-deep)"}
                    stroke="var(--line)"
                    strokeWidth="1.4"
                  />
                  <text
                    x={pos.x.toFixed(2)}
                    y={pos.y.toFixed(2)}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={fontSize}
                    fontFamily="var(--body)"
                    fill="var(--ink)"
                  >
                    {item.length > 6 ? `${item.slice(0, 5)}…` : item}
                  </text>
                </g>
              );
            })}
            <circle cx="150" cy="150" r="16" fill="var(--paper)" stroke="var(--line)" strokeWidth="1.6" />
            <circle cx="150" cy="150" r="4" fill="var(--ink)" />
          </g>
        </svg>
      </div>

      <div className="fun-row">
        <button
          type="button"
          className="fun-btn is-primary wheel-spin"
          onClick={spin}
          disabled={spinning || total < 2}
        >
          {spinning ? "..." : spinLabel}
        </button>
      </div>

      <div className="wheel-result" aria-live="polite">
        {result ? result : ""}
      </div>
    </div>
  );
}
