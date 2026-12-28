"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import "../fun.css";

const PAPER = "#fffdf8";
const INK = "#1a1a1a";

type Tool = "pen" | "eraser";

export default function DrawPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const [tool, setTool] = useState<Tool>("pen");
  const [size, setSize] = useState(4);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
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
    ctx.strokeStyle = tool === "pen" ? INK : PAPER;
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
    drawing.current = false;
  }

  function clear() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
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

            <div className="draw-tools">
              <button type="button" className="fun-btn is-quiet" onClick={clear}>
                Clear
              </button>
              <button type="button" className="fun-btn is-primary" onClick={save}>
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
