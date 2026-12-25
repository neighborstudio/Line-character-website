"use client";

import { useEffect, useState } from "react";

type Piece = {
  src: string;
  title: string;
  captionFile: string;
};

/** 示例作品：先放你自己的四个线条人物，以后换成别的作品只需替换这里的图片 */
const PIECES: Piece[] = [
  { src: "/drawings/char-square.png", title: "Ruo", captionFile: "name-ruo" },
  { src: "/drawings/char-round.png", title: "Ivy", captionFile: "name-ivy" },
  { src: "/drawings/char-star.png", title: "Jozian", captionFile: "name-jozian" },
  { src: "/drawings/char-heart.png", title: "Violet", captionFile: "name-violet" },
];

export default function NoticeBoard() {
  const [open, setOpen] = useState<Piece | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div className="notice-board">
        <div className="notice-columns">
          <section className="notice-col notice-announcements">
            <p className="notice-col-label">NOTICE</p>
            <div className="notice-announcements-body" />
          </section>

          <div className="notice-divider" aria-hidden="true" />

          <section className="notice-col notice-works">
            <p className="notice-col-label">WORKS</p>
            <div className="notice-works-grid">
              {PIECES.map((piece) => (
                <button
                  type="button"
                  key={piece.src}
                  className="notice-work-btn"
                  onClick={() => setOpen(piece)}
                  aria-label={`查看作品 ${piece.title}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={piece.src} alt={piece.title} draggable={false} />
                  <span className="notice-work-name">{piece.title}</span>
                </button>
              ))}
            </div>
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
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={open.src} alt={open.title} draggable={false} />
            <span className="notice-lightbox-name">{open.title}</span>
          </div>
        </div>
      )}
    </>
  );
}
