import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import HandText from "@/components/HandText";

export default function HomePage() {
  return (
    <SiteShell>
      <div className="container home-stage">
        <div className="home-title">
          <HandText file="title-neighbors" height={64} alt="Neighbors" />
        </div>

        <div className="home-actions">
          <Link href="/works" className="start-play" aria-label="Start">
            <span className="play-circle">
              <svg viewBox="0 0 84 84" className="play-svg" aria-hidden="true">
                <circle cx="42" cy="42" r="36" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <path d="M35 28 L59 42 L35 56 Z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="about-word">start</span>
          </Link>
        </div>
      </div>
    </SiteShell>
  );
}
