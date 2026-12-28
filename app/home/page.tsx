"use client";

import { useState } from "react";
import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import HandText from "@/components/HandText";
import "./home-contact.css";

export default function HomePage() {
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <SiteShell>
      <div className="container home-stage">
        <div className="home-corner">
          <button
            type="button"
            className="home-about-link"
            onClick={() => setAboutOpen((v) => !v)}
            aria-expanded={aboutOpen}
          >
            About us
          </button>

          {aboutOpen && (
            <>
              <div className="home-about-mask" onClick={() => setAboutOpen(false)} />
              <div className="home-about-pop" role="dialog" aria-label="About us">
                <div className="home-about-pop-head">
                  <span className="home-about-pop-title">Contact</span>
                  <button
                    type="button"
                    className="home-about-pop-close"
                    onClick={() => setAboutOpen(false)}
                    aria-label="关闭"
                  >
                    ×
                  </button>
                </div>
                <a className="home-about-pop-row" href="mailto:ink000608bp@qq.com">
                  <small>EMAIL</small>
                  <strong>ink000608bp@qq.com</strong>
                </a>
                <div className="home-about-pop-row">
                  <small>XIAOHONGSHU</small>
                  <strong>63016955145</strong>
                </div>
              </div>
            </>
          )}
        </div>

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
