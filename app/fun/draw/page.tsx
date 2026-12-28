"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import "../fun.css";

const PAPER = "#fffdf8";
const COLORS = [
  { name: "Ink", value: "#1a1a1a" },
  { name: "Red", value: "#d94c4c" },
  { name: "Orange", value: "#e58a3c" },
  { name: "Yellow", value: "#e6c34a" },
  { name: "Green", value: "#5f9b6b" },
  { name: "Teal", value: "#4b9a9a" },
  { name: "Blue", value: "#4a78b5" },
  { name: "Purple", value: "#8b6bb0" },
  { name: "Pink", value: "#d97fa1" },
  { name: "Brown", value: "#8c6a52" },
];

type Tool = "pen" | "eraser";

export default function DrawPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const historyRef = useRef<string[]>([]);
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState(COLORS[0].value);
  const [size, setSize] = useState(4);
  const [canUndo, setCanUndo] = useState(false);

  const pushHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    historyRef.current = [...historyRef.current.slice(-29), canvas.toDataURL("image/png")];
    setCanUndo(historyRef.current.length > 1);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    historyRef.current = [canvas.toDataURL("image/png")];
    setCanUndo(false);
  }, []);

  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function start(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawing.current = true;
    const p = point(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.strokeStyle = tool === "pen" ? color : PAPER;
    ctx.lineWidth = tool === "pen" ? size : size * 4;
    ctx.lineTo(p.x + 0.01, p.y + 0.01);
    ctx.stroke();
  }

  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const p = point(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  function end() {
    if (!drawing.current) return;
    drawing.current = false;
    pushHistory();
  }

  function undo() {
    if (historyRef.current.length <= 1) return;
    historyRef.current = historyRef.current.slice(0, -1);
    const src = historyRef.current[historyRef.current.length - 1];
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = src;
    setCanUndo(historyRef.current.length > 1);
  }

  function clear() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    pushHistory();
  }

  function save() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "neighbors-draw.png";
    a.click();
  }

  return (
    <SiteShell>
      <div className="container fun-page">
        <div className="fun-sub">
          <Link href="/fun" className="fun-back">
            ← Fun corner
          </Link>
          <h1 className="fun-sub-title">Draw</h1>

          <div className="fun-card draw-wrap">
            <canvas
              ref={canvasRef}
              width={800}
              height={600}
              className="draw-canvas"
              onPointerDown={start}
              onPointerMove={move}
              onPointerUp={end}
              onPointerCancel={end}
            />

            <div className="draw-panels">
              <section className="draw-panel">
                <h2 className="draw-panel-title">Colors</h2>
                <div className="draw-swatches">
                  {COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      className={`draw-swatch ${tool === "pen" && color === c.value ? "is-on" : ""}`}
                      style={{ backgroundColor: c.value }}
                      onClick={() => {
                        setColor(c.value);
                        setTool("pen");
                      }}
                      aria-label={c.name}
                      title={c.name}
                    />
                  ))}
                  <label className="draw-custom" title="自定义颜色">
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => {
                        setColor(e.target.value);
                        setTool("pen");
                      }}
                      aria-label="自定义颜色"
                    />
                    <span>+</span>
                  </label>
                </div>
              </section>

              <section className="draw-panel">
                <h2 className="draw-panel-title">Brush</h2>
                <div className="draw-tools">
                  <button
                    type="button"
                    className={`fun-btn ${tool === "pen" ? "is-on" : ""}`}
                    onClick={() => setTool("pen")}
                  >
                    Pen
                  </button>
                  <button
                    type="button"
                    className={`fun-btn ${tool === "eraser" ? "is-on" : ""}`}
                    onClick={() => setTool("eraser")}
                  >
                    Eraser
                  </button>
                </div>
                <div className="draw-tools" style={{ marginTop: 8 }}>
                  {[
                    { label: "S", value: 2 },
                    { label: "M", value: 4 },
                    { label: "L", value: 8 },
                  ].map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      className={`fun-btn ${size === s.value ? "is-on" : ""}`}
                      onClick={() => setSize(s.value)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </section>

              <section className="draw-panel">
                <h2 className="draw-panel-title">Actions</h2>
                <div className="draw-tools">
                  <button
                    type="button"
                    className="fun-btn"
                    onClick={undo}
                    disabled={!canUndo}
                  >
                    Undo
                  </button>
                  <button type="button" className="fun-btn is-quiet" onClick={clear}>
                    Clear
                  </button>
                  <button type="button" className="fun-btn is-primary" onClick={save}>
                    Save
                  </button>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
