import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import "../fun.css";

export default function WheelChoicePage() {
  return (
    <SiteShell>
      <div className="container fun-page">
        <div className="fun-sub">
          <Link href="/fun" className="fun-back">
            ← Fun corner
          </Link>
          <h1 className="fun-sub-title">Wheel</h1>

          <div className="fun-choice-list">
            <Link href="/fun/wheel/food" className="fun-choice">
              <svg viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 28h36c0 10-8 17-18 17s-18-7-18-17z" />
                <path d="M16 45h24" />
                <path d="M18 23l3-12M24 23l3-12M30 23l3-12" />
                <path d="M42 16l4 20" />
                <path d="M47 16l-2 20" />
              </svg>
              <span className="fun-choice-name">Food</span>
            </Link>

            <Link href="/fun/wheel/number" className="fun-choice">
              <svg viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="11" y="11" width="34" height="34" rx="7" />
                <circle cx="21" cy="21" r="2" fill="currentColor" stroke="none" />
                <circle cx="35" cy="21" r="2" fill="currentColor" stroke="none" />
                <circle cx="28" cy="28" r="2" fill="currentColor" stroke="none" />
                <circle cx="21" cy="35" r="2" fill="currentColor" stroke="none" />
                <circle cx="35" cy="35" r="2" fill="currentColor" stroke="none" />
              </svg>
              <span className="fun-choice-name">Number</span>
            </Link>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
