"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import SpinWheel from "@/components/SpinWheel";
import "../../fun.css";

const DEFAULT_FOODS = ["火锅", "面", "寿司", "汉堡", "麻辣烫", "烤肉", "饺子", "奶茶"];

type Option = { id: number; text: string };

function makeOptions(labels: string[]): Option[] {
  return labels.map((text, i) => ({ id: i + 1, text }));
}

export default function FoodWheelPage() {
  const [options, setOptions] = useState<Option[]>(() => makeOptions(DEFAULT_FOODS));
  const idRef = useRef(100);

  const items = options.map((o) => o.text.trim()).filter(Boolean);

  function update(id: number, text: string) {
    setOptions((prev) => prev.map((o) => (o.id === id ? { ...o, text } : o)));
  }

  function remove(id: number) {
    setOptions((prev) => (prev.length <= 2 ? prev : prev.filter((o) => o.id !== id)));
  }

  function add() {
    if (options.length >= 12) return;
    const id = ++idRef.current;
    setOptions((prev) => [...prev, { id, text: "" }]);
  }

  function reset() {
    setOptions(makeOptions(DEFAULT_FOODS));
  }

  return (
    <SiteShell>
      <div className="container fun-page">
        <div className="fun-sub">
          <Link href="/fun/wheel" className="fun-back">
            ← Wheel
          </Link>
          <h1 className="fun-sub-title">Food</h1>

          <div className="fun-card">
            <SpinWheel items={items} spinLabel="Spin" />

            <div className="fun-divider" />

            <div className="fun-section-label">Options</div>
            <div className="fun-options">
              {options.map((o) => (
                <div className="fun-option" key={o.id}>
                  <input
                    className="fun-input"
                    value={o.text}
                    maxLength={8}
                    onChange={(e) => update(o.id, e.target.value)}
                    aria-label="食物选项"
                  />
                  <button
                    type="button"
                    className="fun-remove"
                    onClick={() => remove(o.id)}
                    disabled={options.length <= 2}
                    aria-label="删除选项"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <div className="fun-row" style={{ marginTop: 16 }}>
              <button type="button" className="fun-btn" onClick={add} disabled={options.length >= 12}>
                + Add
              </button>
              <button type="button" className="fun-btn is-quiet" onClick={reset}>
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
