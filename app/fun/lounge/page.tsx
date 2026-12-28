"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import "../fun.css";
import "./lounge.css";

type Action = "reading" | "sleeping" | "tea" | "dream" | "wave" | "stretch";

const ACTIONS: Action[] = ["reading", "sleeping", "tea", "dream", "wave", "stretch"];
const INITIAL: Action[] = ["reading", "sleeping", "tea", "dream"];

const PEOPLE = [
  { name: "Ruo", img: "/drawings/char-square.png", className: "lounge-person-1" },
  { name: "Ivy", img: "/drawings/char-round.png", className: "lounge-person-2" },
  { name: "Jozian", img: "/drawings/char-star.png", className: "lounge-person-3" },
  { name: "Violet", img: "/drawings/char-heart.png", className: "lounge-person-4" },
];

const LINES: Record<Action, string[]> = {
  reading: ["just one more page…", "this part is so good", "shhh, I'm reading"],
  sleeping: ["z z z…", "five more minutes…", "I had the nicest dream"],
  tea: ["want some tea?", "it's still warm", "careful, it's hot"],
  dream: ["what are you thinking?", "somewhere quiet…", "I'm just daydreaming"],
  wave: ["hi there!", "come sit with us", "good to see you"],
  stretch: ["ah, that feels good", "a little sleepy…", "let's take a break"],
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomActions(prev: Action[]): Action[] {
  const next = prev.map((a) => {
    const pool = ACTIONS.filter((x) => x !== a);
    return pick(pool);
  });
  // 保证不会四个人全都一样
  if (new Set(next).size === 1) {
    next[Math.floor(Math.random() * next.length)] = pick(ACTIONS.filter((x) => x !== next[0]));
  }
  return next;
}

function ActionProp({ action }: { action: Action }) {
  if (action === "reading") {
    return (
      <svg className="lounge-prop" viewBox="0 0 48 30" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M24 8c-5-4-13-5-20-3v20c7-2 15-1 20 3" />
        <path d="M24 8c5-4 13-5 20-3v20c-7-2-15-1-20 3" />
        <path d="M24 8v20" />
      </svg>
    );
  }
  if (action === "sleeping") {
    return <span className="lounge-zzz" aria-hidden="true">z z z</span>;
  }
  if (action === "tea") {
    return (
      <svg className="lounge-prop" viewBox="0 0 40 34" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8 14h20v10a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8z" />
        <path d="M28 17h4a4 4 0 0 1 0 8h-4" />
        <path d="M14 9c-1-2 1-3 0-5M21 9c-1-2 1-3 0-5" />
      </svg>
    );
  }
  if (action === "dream") {
    return <span className="lounge-dots" aria-hidden="true">· · ·</span>;
  }
  if (action === "wave") {
    return (
      <svg className="lounge-prop" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M6 26c4-10 10-16 18-18" />
        <path d="M24 8l4-2M26 14l5-1M20 5l2-4" />
      </svg>
    );
  }
  return (
    <svg className="lounge-prop" viewBox="0 0 40 36" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M8 30c2-10 8-16 16-18" />
      <path d="M24 12c4-3 8-3 10-1M22 18c5-2 9-1 11 2" />
    </svg>
  );
}

export default function LoungePage() {
  const [actions, setActions] = useState<Action[]>(INITIAL);
  const [bubble, setBubble] = useState<{ index: number; text: string } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearBubble = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    setBubble(null);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setActions((prev) => randomActions(prev));
    }, 4200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function poke(index: number) {
    if (timerRef.current) clearTimeout(timerRef.current);
    const pool = LINES[actions[index]];
    setBubble((prev) => {
      const text = prev && prev.index === index
        ? pool[(pool.indexOf(prev.text) + 1) % pool.length]
        : pick(pool);
      timerRef.current = setTimeout(() => setBubble(null), 4600);
      return { index, text };
    });
  }

  function shuffle() {
    clearBubble();
    setActions((prev) => randomActions(prev));
  }

  return (
    <SiteShell>
      <div className="container fun-page">
        <div className="fun-sub">
          <Link href="/fun" className="fun-back">← Fun corner</Link>
          <h1 className="fun-sub-title">Lounge</h1>

          <div className="lounge-room" onClick={clearBubble} role="img" aria-label="四个小人在客厅里休息">
            <svg className="lounge-scene" viewBox="0 0 600 380" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {/* 墙与地板 */}
              <path d="M20 300H580" />
              <path d="M20 308H580" strokeOpacity="0.45" />

              {/* 地毯 */}
              <ellipse cx="300" cy="344" rx="228" ry="28" strokeDasharray="5 7" strokeOpacity="0.6" />

              {/* 挂画 */}
              <rect x="92" y="54" width="84" height="70" rx="4" />
              <circle cx="132" cy="90" r="17" />
              <path d="M132 73v34M115 90h34" strokeOpacity="0.5" />

              {/* 书架 */}
              <rect x="214" y="82" width="152" height="10" rx="2" />
              <path d="M226 82V56h12v26M242 82V62h9v20M255 82V50h11v32M270 82V60h14v22M288 82V54h10v28M302 82V64h13v18M319 82V57h11v25M334 82V66h12v16" />
              <rect x="214" y="154" width="152" height="10" rx="2" />
              <path d="M232 154v-24h14v24M250 154v-18h10v18M264 154v-28h12v28M280 154v-20h14v20" />
              <circle cx="330" cy="138" r="10" />
              <path d="M330 154v-6" />

              {/* 窗 */}
              <rect x="446" y="46" width="110" height="106" rx="4" />
              <path d="M501 46v106M446 99h110" />
              <path d="M432 46c8 20 8 86 0 106M570 46c-8 20-8 86 0 106" strokeOpacity="0.6" />

              {/* 落地灯 */}
              <path d="M56 300V126" />
              <path d="M40 126l8-34h16l8 34z" />
              <path d="M44 300h24" />

              {/* 沙发 */}
              <rect x="86" y="204" width="266" height="62" rx="18" />
              <path d="M100 224c0-8 6-14 14-14h44c8 0 14 6 14 14v42M232 224c0-8 6-14 14-14h44c8 0 14 6 14 14v42" strokeOpacity="0.65" />
              <rect x="76" y="250" width="286" height="44" rx="14" />
              <path d="M219 250v44" strokeOpacity="0.5" />
              <path d="M98 294v10M340 294v10" />

              {/* 单人扶手椅 */}
              <rect x="404" y="214" width="128" height="56" rx="18" />
              <rect x="394" y="252" width="148" height="42" rx="14" />
              <path d="M414 294v10M522 294v10" />

              {/* 茶几 */}
              <rect x="196" y="318" width="132" height="12" rx="4" />
              <path d="M212 330v14M312 330v14" />

              {/* 地板小靠垫 */}
              <path d="M508 318c14-10 34-10 48 0 8 10 4 22-8 24h-32c-12-2-16-14-8-24z" strokeOpacity="0.7" />
            </svg>

            {PEOPLE.map((person, index) => (
              <button
                key={person.name}
                type="button"
                className={`lounge-person ${person.className} is-${actions[index]}`}
                onClick={(e) => {
                  e.stopPropagation();
                  poke(index);
                }}
                aria-label={`${person.name}: ${actions[index]}`}
              >
                {bubble && bubble.index === index && (
                  <span className="lounge-bubble">{bubble.text}</span>
                )}
                <ActionProp action={actions[index]} />
                <img src={person.img} alt={person.name} draggable={false} />
              </button>
            ))}
          </div>

          <div className="lounge-hint">
            <span>tap someone to say hi</span>
            <button type="button" className="lounge-shuffle" onClick={shuffle}>shuffle</button>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
