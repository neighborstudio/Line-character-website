"use client";

import { useState } from "react";
import Link from "next/link";
import HandText from "./HandText";
import "./nav-extra.css";

const items = [
  { href: "/home", icon: "icon-home", label: "Home" },
  { href: "/works", icon: "icon-neighbors", label: "Neighbors" },
  { href: "/about", icon: "icon-about", label: "About" },
  { href: "/guestbook", icon: "icon-messages", label: "Messages" },
  { href: "/contact", icon: "icon-portfolio", label: "Portfolio" },
  { href: "/fun", icon: "icon-fun", label: "Fun corner" },
];

export default function Nav() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link href="/" className="brand" aria-label="Neighbors 首页">
          <img
            src="/drawings/logo-house.png"
            alt="小房子"
            className="hand-text brand-house"
            draggable={false}
          />
          <HandText file="logo-neighbors" height={27} alt="Neighbors" />
        </Link>
        <nav className="nav-links" aria-label="主导航">
          {items.map((item) => (
            <Link key={item.href} href={item.href} className="nav-item" aria-label={item.label}>
              <img
                src={`/drawings/${item.icon}.png`}
                alt=""
                className="nav-icon"
                draggable={false}
              />
            </Link>
          ))}
          <button
            type="button"
            className="nav-item nav-phone-btn"
            aria-label="Contact"
            onClick={() => setContactOpen((v) => !v)}
          >
            <img src="/drawings/icon-phone.svg" alt="" className="nav-icon" draggable={false} />
          </button>
        </nav>
      </div>

      {contactOpen && (
        <>
          <div className="nav-contact-mask" onClick={() => setContactOpen(false)} />
          <div className="nav-contact-pop" role="dialog" aria-label="联系方式">
            <div className="nav-contact-pop-head">
              <span className="nav-contact-pop-title">Contact</span>
              <button
                type="button"
                className="nav-contact-pop-close"
                onClick={() => setContactOpen(false)}
                aria-label="关闭"
              >
                ×
              </button>
            </div>
            <a className="nav-contact-pop-row" href="mailto:ink000608bp@qq.com">
              <small>EMAIL</small>
              <strong>ink000608bp@qq.com</strong>
            </a>
            <div className="nav-contact-pop-row">
              <small>XIAOHONGSHU</small>
              <strong>63016955145</strong>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
