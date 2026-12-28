"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import SpinWheel from "@/components/SpinWheel";
import "../../fun.css";

export default function NumberWheelPage() {
  const [tab, setTab] = useState<"range" | "custom">("range");
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(10);
  const [custom, setCustom] = useState("1, 2, 3, 5, 8, 10");

  const items = useMemo(() => {
    if (tab === "range") {
      const a = Math.min(min, max);
      const b = Math.max(min, max);
      if (b - a + 1 > 20) return [];
      return Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
    }
    return custom
      .split(/[,，\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
  }, [tab, min, max, custom]);

  return (
    <SiteShell>
      <div className="container fun-page">
        <div className="fun-sub">
          <Link href="/fun/wheel" className="fun-back">
            ← Wheel
          </Link>
          <h1 className="fun-sub-title">Number</h1>

          <div className="fun-card">
            <div className="fun-tabs" role="tablist" aria-label="数字模式">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "range"}
                className={`fun-btn ${tab === "range" ? "is-on" : ""}`}
                onClick={() => setTab("range")}
              >
                Range
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "custom"}
                className={`fun-btn ${tab === "custom" ? "is-on" : ""}`}
                onClick={() => setTab("custom")}
              >
                Custom
              </button>
            </div>

            {tab === "range" ? (
              <div className="fun-two" style={{ marginBottom: 22 }}>
                <label className="fun-field">
                  <span>From</span>
                  <input
                    type="number"
                    className="fun-input"
                    value={min}
                    min={-999}
                    max={999}
                    onChange={(e) => setMin(Number(e.target.value))}
                  />
                </label>
                <label className="fun-field">
                  <span>To</span>
                  <input
                    type="number"
                    className="fun-input"
                    value={max}
                    min={-999}
                    max={999}
                    onChange={(e) => setMax(Number(e.target.value))}
                  />
                </label>
              </div>
            ) : (
              <label className="fun-field" style={{ marginBottom: 22 }}>
                <span>用逗号或空格分开</span>
                <input
                  className="fun-input"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  placeholder="1, 2, 3, 5, 8"
                />
              </label>
            )}

            {items.length >= 2 ? (
              <SpinWheel items={items} spinLabel="Spin" />
            ) : (
              <p className="wheel-result" style={{ fontSize: 17, color: "var(--ink-soft)" }}>
                {tab === "range" ? "最多 20 个数字" : "至少填 2 个数字"}
              </p>
            )}
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
