"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import "./portfolio.css";

type Work = { src: string; title: string; note?: string };

const DEFAULT_WORKS: Work[] = [
  { src: "/works/01-merry-christbors.jpg", title: "Merry Christbors", note: "圣诞快乐，画里的小人们都来庆祝啦。" },
  { src: "/works/02-christbors.jpg", title: "Christbors", note: "坐着小火车，穿过下雪的圣诞夜。" },
  { src: "/works/03-company.jpg", title: "Company", note: "有你在，颜色都变得热闹起来。" },
  { src: "/works/04-neighbors.jpg", title: "Neighbors", note: "翻开个人档案，四个好朋友的日常都写在纸上。" },
  { src: "/works/05-school.jpg", title: "School", note: "一摞课本，和课间偷偷画下的小涂鸦。" },
];

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 1200;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("canvas"));
        ctx.fillStyle = "#fffdf8";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.86));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ContactPage() {
  const [works, setWorks] = useState<Work[]>(DEFAULT_WORKS);
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<"book" | "exhibit">("book");
  const [admin, setAdmin] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const fileRefs = useRef<Record<number, HTMLInputElement | null>>({});
  const addRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    fetch("/api/notice")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.portfolio) && d.portfolio.length > 0) {
          const list = d.portfolio.map((w: Record<string, unknown>) => ({
            src: typeof w.src === "string" ? w.src : "",
            title: typeof w.title === "string" ? w.title : "Untitled",
            note: typeof w.note === "string" ? w.note : "",
          }));
          setWorks(list);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mode === "exhibit") {
        setMode("book");
      } else if (e.key === "ArrowLeft") {
        setIndex((i) => (works.length ? (i - 1 + works.length) % works.length : 0));
      } else if (e.key === "ArrowRight") {
        setIndex((i) => (works.length ? (i + 1) % works.length : 0));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, works.length]);

  const current = works[index] ?? works[0];
  const prev = () => setIndex((i) => (works.length ? (i - 1 + works.length) % works.length : 0));
  const next = () => setIndex((i) => (works.length ? (i + 1) % works.length : 0));

  function login() {
    if (codeInput.trim() === "neighbors2026") {
      setAdmin(true);
      setLoginOpen(false);
      setCodeInput("");
      setStatus("");
    } else {
      setStatus("口令不对，再试一次");
    }
  }

  async function save() {
    setSaving(true);
    setStatus("");
    try {
      const res = await fetch("/api/notice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminCode: "neighbors2026", portfolio: works }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "保存失败");
      setStatus("已保存 ✅");
      setAdmin(false);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  function updateWork(i: number, patch: Partial<Work>) {
    setWorks((prev) => prev.map((w, k) => (k === i ? { ...w, ...patch } : w)));
  }

  async function replaceImage(i: number, file?: File) {
    if (!file) return;
    try {
      updateWork(i, { src: await compressImage(file) });
    } catch {
      setStatus("图片读取失败");
    }
  }

  async function addWork(file?: File) {
    if (!file) return;
    try {
      const src = await compressImage(file);
      setWorks((prev) => [...prev, { src, title: "New work", note: "" }]);
      setIndex(works.length);
    } catch {
      setStatus("图片读取失败");
    }
  }

  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= works.length) return;
    setWorks((prev) => {
      const copy = [...prev];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });
    setIndex(j);
  }

  function remove(i: number) {
    if (!window.confirm("确定删除这幅作品吗？")) return;
    setWorks((prev) => prev.filter((_, k) => k !== i));
    setIndex((cur) => Math.max(0, Math.min(cur, works.length - 2)));
  }

  if (mode === "exhibit") {
    return (
      <div className="exhibit">
        <div className="exhibit-top">
          <Link href="/contact" className="exhibit-brand" onClick={() => setMode("book")}>
            <img src="/drawings/logo-house.png" alt="" />
            <span>Neighbors</span>
          </Link>
          <button type="button" className="pf-btn" onClick={() => setMode("book")}>
            退出展览
          </button>
        </div>

        <div className="exhibit-room">
          {current && (
            <>
              <div className="exhibit-frame">
                <img src={current.src} alt={current.title} />
              </div>
              <div className="exhibit-plaque">
                <strong>{current.title}</strong>
                <span>
                  {String(index + 1).padStart(2, "0")} / {String(works.length).padStart(2, "0")}
                  {current.note ? ` · ${current.note}` : ""}
                </span>
              </div>
            </>
          )}
          <div className="exhibit-controls">
            <button type="button" className="pf-arrow" onClick={prev} aria-label="上一幅">
              ←
            </button>
            <span className="pf-page-num">
              {String(index + 1).padStart(2, "0")} / {String(works.length).padStart(2, "0")}
            </span>
            <button type="button" className="pf-arrow" onClick={next} aria-label="下一幅">
              →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <SiteShell>
      <div className="container portfolio-page">
        <div className="portfolio-top">
          <img
            src="/drawings/title-portfolio.png"
            alt="Portfolio"
            className="hand-text portfolio-title-img"
            draggable={false}
          />
          <div className="portfolio-actions">
            {admin ? (
              <>
                <button type="button" className="pf-btn is-primary" onClick={save} disabled={saving}>
                  {saving ? "保存中…" : "保存"}
                </button>
                <button
                  type="button"
                  className="pf-btn"
                  onClick={() => {
                    setAdmin(false);
                    setStatus("");
                  }}
                >
                  退出管理
                </button>
              </>
            ) : loginOpen ? (
              <>
                <input
                  type="password"
                  className="pf-admin-input"
                  placeholder="管理员口令"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && login()}
                />
                <button type="button" className="pf-btn is-primary" onClick={login}>
                  进入
                </button>
                <button type="button" className="pf-btn" onClick={() => setLoginOpen(false)}>
                  取消
                </button>
              </>
            ) : (
              <button type="button" className="pf-btn is-quiet" onClick={() => setLoginOpen(true)}>
                管理
              </button>
            )}
            <button type="button" className="pf-btn" onClick={() => setMode("exhibit")}>
              展览模式
            </button>
            {status && <span className="pf-status">{status}</span>}
          </div>
        </div>

        {admin && (
          <div className="pf-manage">
            <div className="pf-manage-head">
              <span className="pf-manage-title">作品管理 · 共 {works.length} 幅</span>
              <button type="button" className="pf-btn" onClick={() => addRef.current?.click()}>
                + 添加作品
              </button>
              <input
                ref={addRef}
                type="file"
                accept="image/*"
                className="visually-hidden"
                onChange={(e) => addWork(e.target.files?.[0])}
              />
            </div>
            <div className="pf-manage-grid">
              {works.map((w, i) => (
                <div className="pf-manage-item" key={i}>
                  <img src={w.src} alt={w.title} />
                  <input
                    value={w.title}
                    maxLength={40}
                    onChange={(e) => updateWork(i, { title: e.target.value })}
                    aria-label="作品标题"
                  />
                  <input
                    value={w.note ?? ""}
                    maxLength={80}
                    placeholder="一句话说明"
                    onChange={(e) => updateWork(i, { note: e.target.value })}
                    aria-label="作品说明"
                  />
                  <input
                    ref={(el) => {
                      fileRefs.current[i] = el;
                    }}
                    type="file"
                    accept="image/*"
                    className="visually-hidden"
                    onChange={(e) => replaceImage(i, e.target.files?.[0])}
                  />
                  <div className="pf-manage-mini">
                    <button type="button" onClick={() => fileRefs.current[i]?.click()}>
                      换图
                    </button>
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0}>
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => move(i, 1)}
                      disabled={i === works.length - 1}
                    >
                      ↓
                    </button>
                    <button type="button" onClick={() => remove(i)}>
                      删
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {current && (
          <div className="pf-book">
            <div className="pf-spread">
              <div className="pf-left">
                <img className="pf-art" src={current.src} alt={current.title} />
              </div>
              <div className="pf-right">
                <span className="pf-no">NO. {String(index + 1).padStart(2, "0")}</span>
                <h2 className="pf-name">{current.title}</h2>
                <span className="pf-line" aria-hidden="true" />
                <p className="pf-note">{current.note || "Neighbors 的一页小画。"}</p>
                <span className="pf-page-num">
                  {String(index + 1).padStart(2, "0")} / {String(works.length).padStart(2, "0")}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="pf-nav">
          <button type="button" className="pf-arrow" onClick={prev} aria-label="上一页">
            ←
          </button>
          <div className="pf-dots">
            {works.map((w, i) => (
              <button
                key={i}
                type="button"
                className={`pf-dot ${i === index ? "is-on" : ""}`}
                onClick={() => setIndex(i)}
                aria-label={`第 ${i + 1} 幅：${w.title}`}
              />
            ))}
          </div>
          <button type="button" className="pf-arrow" onClick={next} aria-label="下一页">
            →
          </button>
        </div>
      </div>
    </SiteShell>
  );
}
