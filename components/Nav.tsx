"use client";

import Link from "next/link";
import HandText from "./HandText";

const items = [
  { href: "/home", icon: "icon-home", label: "Home" },
  { href: "/works", icon: "icon-neighbors", label: "Neighbors" },
  { href: "/about", icon: "icon-about", label: "About" },
  { href: "/guestbook", icon: "icon-messages", label: "Messages" },
  { href: "/contact", icon: "icon-portfolio", label: "Portfolio" },
  { href: "/fun", icon: "icon-fun", label: "Fun corner" },
];

export default function Nav() {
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
        </nav>
      </div>
    </header>
  );
}
