import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import "./fun.css";

export default function FunPage() {
  return (
    <SiteShell>
      <div className="container fun-page">
        <div className="fun-head">
          <h1 className="fun-title">Fun corner</h1>
        </div>

        <div className="fun-folder">
          <div className="fun-grid">
            <Link href="/polaroid" className="fun-tile">
              <span className="fun-icon">
                <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="6" y="12" width="28" height="22" rx="4" />
                  <path d="M14 12l2-4h8l2 4" />
                  <circle cx="20" cy="23" r="6" />
                  <circle cx="30" cy="17" r="1" fill="currentColor" stroke="none" />
                </svg>
              </span>
              <span className="fun-label">Polaroid</span>
            </Link>

            <Link href="/fun/draw" className="fun-tile">
              <span className="fun-icon">
                <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 31c4-1 6-4 8-9 2-5 6-12 12-15 1 6-2 11-7 14-4 3-8 5-13 10z" />
                  <path d="M9 31l6-2" />
                  <path d="M25 17l4 4" />
                </svg>
              </span>
              <span className="fun-label">Draw</span>
            </Link>

            <Link href="/fun/wheel" className="fun-tile">
              <span className="fun-icon">
                <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="20" cy="20" r="13" />
                  <path d="M20 20V8" />
                  <path d="M20 20l11 6" />
                  <path d="M20 20l-10 8" />
                  <path d="M20 20l-11-6" />
                  <circle cx="20" cy="20" r="2.2" fill="currentColor" stroke="none" />
                </svg>
              </span>
              <span className="fun-label">Wheel</span>
            </Link>

            <div className="fun-tile" aria-hidden="true">
              <span className="fun-icon is-soon">
                <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M20 13v14M13 20h14" />
                </svg>
              </span>
              <span className="fun-label is-soon">Soon</span>
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
