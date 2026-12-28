"use client";

import { useEffect, useRef, useState } from "react";
import "./notice-board.css";

type Piece = {
  src: string;
  title: string;
  captionFile?: string;
};

const DEFAULT_PIECES: Piece[] = [
  { src: "/drawings/char-square.png", title: "Ruo", captionFile: "name-ruo" },
  { src: "/drawings/char-round.png", title: "Ivy", captionFile: "name-ivy" },
  { src: "/drawings/char-star.png", title: "Jozian", captionFile: "name-jozian" },
  { src: "/drawings/char-heart.png", title: "Violet", captionFile: "name-violet" },
];

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 360;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("canvas"));
        ctx.fillStyle = "#fffdf8";
        ctx.fillRect(0, 0, size, size);
        const scale = Math.min(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function NoticeBoard() {
  const [notice, setNotice] = useState("");
  const [pieces, setPieces] = useState<Piece[]>(DEFAULT_PIECES);
  const [admin, setAdmin] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState<Piece | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const fileRefs = useRef<Record<number, HTMLInputElement | null>>({});

  const loadLatest = () =>
    fetch("/api/notice", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.notice === "string") setNotice(d.notice);
        if (Array.isArray(d.works) && (d.works.length > 0 || d.initialized)) {
          setPieces(
            d.works.map((w: Record<string, unknown>, i: number) => ({
              src: typeof w.src === "string" ? w.src : DEFAULT_PIECES[i % DEFAULT_PIECES.length].src,
              title: typeof w.title === "string" ? w.title : DEFAULT_PIECES[i % DEFAULT_PIECES.length].title,
              captionFile: typeof w.captionFile === "string" ? w.captionFile : undefined,
            }))
          );
        }
      })
      .catch(() => {});

  useEffect(() => {
    loadLatest();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function login() {
    if (codeInput.trim() === "neighbors2026") {
      setAdmin(true);
      setLoginOpen(false);
      setCodeInput("");
      setStatus("");
      loadLatest();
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
        body: JSON.stringify({
          adminCode: "neighbors2026",
          notice,
          works: pieces.map(({ src, title }) => ({ src, title })),
        }),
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

  async function replaceImage(index: number, file?: File) {
    if (!file) return;
    try {
      const src = await compressImage(file);
      setPieces((prev) => prev.map((p, i) => (i === index ? { ...p, src, captionFile: undefined } : p)));
    } catch {
      setStatus("图片读取失败");
    }
  }

  function updateTitle(index: number, title: string) {
    setPieces((prev) => prev.map((p, i) => (i === index ? { ...p, title } : p)));
  }

  function removePiece(index: number) {
    setPieces((prev) => prev.filter((_, i) => i !== index));
  }

  function addPiece(piece: Piece) {
    setPieces((prev) => (prev.length >= 12 ? prev : [...prev, piece]));
    setAddOpen(false);
  }

  return (
    <>
      <div className="notice-board">
        <div className="notice-admin-bar">
          {admin ? (
            <div className="notice-admin-actions">
              <span className="notice-admin-tag">管理模式</span>
              <button type="button" className="notice-admin-btn is-primary" onClick={save} disabled={saving}>
                {saving ? "保存中…" : "保存"}
              </button>
              <button
                type="button"
                className="notice-admin-btn"
                onClick={() => {
                  setAdmin(false);
                  setStatus("");
                }}
              >
                退出
              </button>
            </div>
          ) : loginOpen ? (
            <div className="notice-admin-actions">
              <input
                type="password"
                className="notice-admin-input"
                placeholder="管理员口令"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && login()}
              />
              <button type="button" className="notice-admin-btn is-primary" onClick={login}>
                进入
              </button>
              <button type="button" className="notice-admin-btn" onClick={() => setLoginOpen(false)}>
                取消
              </button>
            </div>
          ) : (
            <button type="button" className="notice-admin-btn is-entry" onClick={() => setLoginOpen(true)}>
              管理
            </button>
          )}
          {status && <span className="notice-admin-status">{status}</span>}
        </div>

        <div className="notice-columns">
          <section className="notice-col notice-announcements">
            <p className="notice-col-label">NOTICE</p>
            {admin ? (
              <textarea
                className="notice-edit-text"
                value={notice}
                onChange={(e) => setNotice(e.target.value)}
                placeholder="在这里打字写公告…"
                rows={8}
              />
            ) : (
              <div className="notice-announcements-body">
                {notice.split("\n").map((line, i) => (
                  <p key={i}>{line || "\u00a0"}</p>
                ))}
              </div>
            )}
          </section>

          <div className="notice-divider" aria-hidden="true" />

          <section className="notice-col notice-works">
            <p className="notice-col-label">WORKS</p>
            <div className="notice-works-grid">
              {pieces.map((piece, index) => (
                <div className="notice-work-slot" key={index}>
                  <button
                    type="button"
                    className="notice-work-btn"
                    onClick={() => !admin && setOpen(piece)}
                    aria-label={`查看作品 ${piece.title}`}
                  >
                    <img src={piece.src} alt={piece.title} draggable={false} />
                    <span className="notice-work-name">{piece.title}</span>
                  </button>
                  {admin && (
                    <div className="notice-work-edit">
                      <input
                        className="notice-admin-input"
                        value={piece.title}
                        maxLength={20}
                        onChange={(e) => updateTitle(index, e.target.value)}
                        aria-label="作品名字"
                      />
                      <input
                        ref={(el) => {
                          fileRefs.current[index] = el;
                        }}
                        type="file"
                        accept="image/*"
                        className="visually-hidden"
                        onChange={(e) => replaceImage(index, e.target.files?.[0])}
                      />
                      <button
                        type="button"
                        className="notice-admin-btn"
                        onClick={() => fileRefs.current[index]?.click()}
                      >
                        换图
                      </button>
                      <button
                        type="button"
                        className="notice-admin-btn"
                        onClick={() => removePiece(index)}
                      >
                        删除
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
            {admin && (
              <div className="notice-works-add">
                <button
                  type="button"
                  className="notice-admin-btn is-primary"
                  onClick={() => setAddOpen((v) => !v)}
                  disabled={pieces.length >= 12}
                >
                  + 添加小人
                </button>
                {addOpen && (
                  <div className="notice-add-choices">
                    {DEFAULT_PIECES.map((p) => (
                      <button
                        key={p.title}
                        type="button"
                        className="notice-add-choice"
                        onClick={() => addPiece({ ...p, captionFile: undefined })}
                      >
                        <img src={p.src} alt="" />
                        <span>{p.title}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      {open && (
        <div
          className="notice-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={open.title}
          onClick={() => setOpen(null)}
        >
          <button
            type="button"
            className="notice-lightbox-close"
            onClick={() => setOpen(null)}
            aria-label="关闭"
          >
            ×
          </button>
          <div
            className="notice-lightbox-card"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={open.src} alt={open.title} draggable={false} />
            <span className="notice-lightbox-name">{open.title}</span>
          </div>
        </div>
      )}
    </>
  );
}
