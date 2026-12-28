"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import "../fun.css";
import "./lounge.css";

type Action = "reading" | "sleeping" | "tea" | "dream" | "wave" | "stretch";
type Scene = "living" | "bedroom" | "cafe" | "garden";
type Pos = { x: number; y: number };
type Work = { src: string; title: string; note?: string };

const ACTIONS: { id: Action; label: string }[] = [
  { id: "reading", label: "reading" },
  { id: "sleeping", label: "sleeping" },
  { id: "tea", label: "tea" },
  { id: "dream", label: "dreaming" },
  { id: "wave", label: "waving" },
  { id: "stretch", label: "stretching" },
];

const LINES: Record<Action, string[]> = {
  reading: [
    "{other}, just one more page…",
    "this part is so good, {other}",
    "shhh, I'm reading",
    "{other}, come look at this picture",
    "I could read all afternoon",
    "{other}, don't distract me… maybe",
  ],
  sleeping: [
    "z z z…",
    "five more minutes, {other}",
    "I had the nicest dream about {other}",
    "{other}, cover me with the blanket",
    "so cozy here…",
    "don't wake me up yet",
  ],
  tea: [
    "{other}, want some tea?",
    "it's still warm, {other}",
    "careful, it's hot",
    "{other}, sit down and have a cup",
    "I made it just for you",
    "milk or no milk, {other}?",
  ],
  dream: [
    "{other}, what are you thinking?",
    "somewhere quiet…",
    "I'm just daydreaming",
    "{other}, remember that day?",
    "I wonder what's outside",
    "everything feels soft today",
  ],
  wave: [
    "hi there, {other}!",
    "{other}, come sit with us",
    "good to see you",
    "hey! over here",
    "{other}, you made it!",
    "welcome home",
  ],
  stretch: [
    "ah, that feels good",
    "a little sleepy…",
    "{other}, let's take a break",
    "my arms feel so stiff",
    "time for a little pause",
    "{other}, shall we go outside?",
  ],
};

const SCENES: { id: Scene; label: string }[] = [
  { id: "living", label: "Living room" },
  { id: "bedroom", label: "Bedroom" },
  { id: "cafe", label: "Café" },
  { id: "garden", label: "Garden" },
];

const PEOPLE = [
  { name: "Ruo", img: "/drawings/char-square.png" },
  { name: "Ivy", img: "/drawings/char-round.png" },
  { name: "Jozian", img: "/drawings/char-star.png" },
  { name: "Violet", img: "/drawings/char-heart.png" },
];

const DEFAULT_POS: Pos[] = [
  { x: 22, y: 56 },
  { x: 41, y: 56 },
  { x: 72, y: 58 },
  { x: 86, y: 76 },
];

const INITIAL_ACTIONS: Action[] = ["reading", "sleeping", "tea", "dream"];
const INITIAL_LINES: string[] = ["", "", "", ""];

const DEFAULT_WORKS: Work[] = [
  { src: "/works/01-merry-christbors.jpg", title: "Merry Christbors" },
  { src: "/works/02-christbors.jpg", title: "Christbors" },
  { src: "/works/03-company.jpg", title: "Company" },
  { src: "/works/04-neighbors.jpg", title: "Neighbors" },
  { src: "/works/05-school.jpg", title: "School" },
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function resolveLine(text: string, index: number) {
  if (!text.includes("{other}")) return text;
  const others = PEOPLE.map((p, i) => ({ name: p.name, i })).filter((x) => x.i !== index);
  const target = others[(index + text.length) % others.length];
  return text.replaceAll("{other}", target.name);
}

function randomActions(prev: Action[]): Action[] {
  const all = ACTIONS.map((x) => x.id);
  const next = prev.map((a) => pick(all.filter((x) => x !== a)));
  if (new Set(next).size === 1) {
    next[Math.floor(Math.random() * next.length)] = pick(all);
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

function SceneArt({ scene }: { scene: Scene }) {
  if (scene === "bedroom") {
    return (
      <svg className="lounge-scene" viewBox="0 0 600 380" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 300H580M20 308H580" strokeOpacity="0.45" />
        <ellipse cx="300" cy="344" rx="210" ry="26" strokeDasharray="5 7" strokeOpacity="0.55" />
        <rect x="90" y="48" width="94" height="74" rx="4" />
        <path d="M137 48v74M90 85h94" />
        <path d="M420 60c22-12 44-12 66 0 12 7 12 22 0 29-22 12-44 12-66 0-12-7-12-22 0-29z" />
        <path d="M420 60v29M486 60v29" strokeOpacity="0.5" />
        <rect x="74" y="224" width="330" height="74" rx="14" />
        <rect x="74" y="196" width="36" height="98" rx="10" />
        <rect x="368" y="196" width="36" height="98" rx="10" />
        <path d="M112 244h254M112 264h254" strokeOpacity="0.55" />
        <rect x="122" y="206" width="86" height="34" rx="12" />
        <rect x="268" y="206" width="86" height="34" rx="12" />
        <path d="M94 298v12M384 298v12" />
        <rect x="444" y="238" width="94" height="60" rx="8" />
        <path d="M444 258h94M470 272h42" />
        <path d="M472 238v-46h38v46" />
        <circle cx="491" cy="212" r="12" />
        <path d="M491 200v-16" />
      </svg>
    );
  }
  if (scene === "cafe") {
    return (
      <svg className="lounge-scene" viewBox="0 0 600 380" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 300H580M20 308H580" strokeOpacity="0.45" />
        <rect x="416" y="48" width="126" height="96" rx="4" />
        <path d="M479 48v96M416 96h126" />
        <path d="M404 48c8 18 8 78 0 96M554 48c-8 18-8 78 0 96" strokeOpacity="0.5" />
        <path d="M210 20v34M160 54h100l-12 18h-76z" />
        <circle cx="210" cy="88" r="10" />
        <path d="M210 98v18" strokeOpacity="0.5" />
        <rect x="54" y="206" width="206" height="92" rx="8" />
        <path d="M54 226h206M100 226v72M214 226v72" strokeOpacity="0.6" />
        <rect x="84" y="178" width="48" height="28" rx="4" />
        <path d="M132 186h10a6 6 0 0 1 0 12h-10" />
        <path d="M172 178h44v28h-44z" />
        <circle cx="332" cy="266" r="54" />
        <path d="M332 320v18M302 338h60" />
        <circle cx="332" cy="266" r="28" strokeOpacity="0.4" />
        <circle cx="298" cy="222" r="22" />
        <path d="M298 244v54" />
        <circle cx="368" cy="222" r="22" />
        <path d="M368 244v54" />
        <circle cx="332" cy="250" r="9" />
        <path d="M332 241v-12" />
        <rect x="458" y="246" width="74" height="52" rx="8" />
        <path d="M458 266h74" />
      </svg>
    );
  }
  if (scene === "garden") {
    return (
      <svg className="lounge-scene" viewBox="0 0 600 380" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 296H580" />
        <path d="M20 312H580" strokeDasharray="4 8" strokeOpacity="0.5" />
        <circle cx="512" cy="78" r="28" />
        <path d="M512 40v-12M512 128v-12M474 78h-12M562 78h-12M485 51l-9-9M549 115l-9-9M539 51l9-9M475 115l9-9" strokeOpacity="0.6" />
        <path d="M72 296V172" />
        <circle cx="72" cy="140" r="46" />
        <path d="M52 168c8-16 20-22 20-22M92 168c-8-16-20-22-20-22" strokeOpacity="0.5" />
        <path d="M164 296V206" />
        <ellipse cx="164" cy="184" rx="32" ry="38" />
        <path d="M224 296V188" />
        <ellipse cx="224" cy="166" rx="36" ry="42" />
        <path d="M100 244h220" />
        <path d="M124 244v52M296 244v52" />
        <path d="M100 226h220" strokeOpacity="0.55" />
        <path d="M430 296v-38M528 296v-38" />
        <path d="M408 258h142" />
        <path d="M422 258v36M536 258v36" />
        <circle cx="452" cy="310" r="6" />
        <circle cx="490" cy="314" r="5" />
        <circle cx="520" cy="308" r="6" />
        <path d="M452 296v8M490 296v12M520 296v6" />
      </svg>
    );
  }
  return (
    <svg className="lounge-scene" viewBox="0 0 600 380" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 300H580" />
      <path d="M20 308H580" strokeOpacity="0.45" />
      <ellipse cx="300" cy="344" rx="228" ry="28" strokeDasharray="5 7" strokeOpacity="0.6" />
      <rect x="92" y="54" width="84" height="70" rx="4" />
      <circle cx="132" cy="90" r="17" />
      <path d="M132 73v34M115 90h34" strokeOpacity="0.5" />
      <rect x="214" y="82" width="152" height="10" rx="2" />
      <path d="M226 82V56h12v26M242 82V62h9v20M270 82V60h14v22M288 82V54h10v28M302 82V64h13v18M319 82V57h11v25M334 82V66h12v16" />
      <path d="M252 82V46h16v36M252 52h16" strokeWidth="2.8" />
      <rect x="214" y="154" width="152" height="10" rx="2" />
      <path d="M232 154v-24h14v24M250 154v-18h10v18M264 154v-28h12v28M280 154v-20h14v20" />
      <circle cx="330" cy="138" r="10" />
      <path d="M330 154v-6" />
      <rect x="446" y="46" width="110" height="106" rx="4" />
      <path d="M501 46v106M446 99h110" />
      <path d="M432 46c8 20 8 86 0 106M570 46c-8 20-8 86 0 106" strokeOpacity="0.6" />
      <path d="M56 300V126" />
      <path d="M40 126l8-34h16l8 34z" />
      <path d="M44 300h24" />
      <rect x="86" y="204" width="266" height="62" rx="18" />
      <path d="M100 224c0-8 6-14 14-14h44c8 0 14 6 14 14v42M232 224c0-8 6-14 14-14h44c8 0 14 6 14 14v42" strokeOpacity="0.65" />
      <rect x="76" y="250" width="286" height="44" rx="14" />
      <path d="M219 250v44" strokeOpacity="0.5" />
      <path d="M98 294v10M340 294v10" />
      <rect x="404" y="214" width="128" height="56" rx="18" />
      <rect x="394" y="252" width="148" height="42" rx="14" />
      <path d="M414 294v10M522 294v10" />
      <rect x="196" y="318" width="132" height="12" rx="4" />
      <path d="M212 330v14M312 330v14" />
      <path d="M508 318c14-10 34-10 48 0 8 10 4 22-8 24h-32c-12-2-16-14-8-24z" strokeOpacity="0.7" />
    </svg>
  );
}

const BOOK_POS = { left: "41%", top: "11%", width: "7%", height: "11.5%" };

export default function LoungePage() {
  const [scene, setScene] = useState<Scene>("living");
  const [positions, setPositions] = useState<Pos[]>(DEFAULT_POS);
  const [actions, setActions] = useState<Action[]>(INITIAL_ACTIONS);
  const [lines, setLines] = useState<string[]>(INITIAL_LINES);
  const [pinned, setPinned] = useState<boolean[]>([false, false, false, false]);
  const [active, setActive] = useState<number | null>(null);
  const [bookOpen, setBookOpen] = useState(false);
  const [works, setWorks] = useState<Work[]>(DEFAULT_WORKS);
  const [bookIndex, setBookIndex] = useState(0);

  const roomRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    index: number;
    startX: number;
    startY: number;
    orig: Pos;
    moved: boolean;
  } | null>(null);

  const loadWorks = useCallback(() => {
    fetch("/api/notice", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { portfolio?: Work[] }) => {
        if (Array.isArray(d.portfolio) && d.portfolio.length > 0) setWorks(d.portfolio);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadWorks();
    const id = setInterval(() => {
      setActions((prev) => {
        const next = randomActions(prev);
        return prev.map((a, i) => (pinned[i] ? a : next[i]));
      });
    }, 4200);
    return () => clearInterval(id);
  }, [loadWorks, pinned]);

  function onPointerDown(e: React.PointerEvent<HTMLButtonElement>, index: number) {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      index,
      startX: e.clientX,
      startY: e.clientY,
      orig: positions[index],
      moved: false,
    };
  }

  function onPointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    const d = dragRef.current;
    const room = roomRef.current;
    if (!d || !room) return;
    const rect = room.getBoundingClientRect();
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < 5) return;
    d.moved = true;
    const x = Math.min(88, Math.max(4, d.orig.x + (dx / rect.width) * 100));
    const y = Math.min(80, Math.max(14, d.orig.y + (dy / rect.height) * 100));
    setPositions((prev) => prev.map((p, i) => (i === d.index ? { x, y } : p)));
  }

  function onPointerUp(e: React.PointerEvent<HTMLButtonElement>, index: number) {
    const d = dragRef.current;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
    if (d && !d.moved) {
      setActive((prev) => (prev === index ? null : index));
    }
  }

  function chooseAction(index: number, action: Action) {
    setPinned((prev) => prev.map((v, i) => (i === index ? true : v)));
    setActions((prev) => prev.map((a, i) => (i === index ? action : a)));
    setLines((prev) =>
      prev.map((line, i) =>
        i === index ? pick(LINES[action].filter((l) => l !== line)) : line,
      ),
    );
  }

  function chooseLine(index: number, text: string) {
    setPinned((prev) => prev.map((v, i) => (i === index ? true : v)));
    setLines((prev) => prev.map((l, i) => (i === index ? text : l)));
  }

  function shuffle() {
    setActive(null);
    setPinned([false, false, false, false]);
    const next = randomActions(actions);
    setActions(next);
    setLines(["", "", "", ""]);
  }

  function resetPositions() {
    setPositions(DEFAULT_POS);
    setActive(null);
  }

  function openBookModal() {
    loadWorks();
    setBookIndex(0);
    setBookOpen(true);
  }

  const current = works[bookIndex] ?? works[0];
  const nextWork = works[(bookIndex + 1) % works.length];

  return (
    <SiteShell>
      <div className="container fun-page">
        <div className="fun-sub">
          <Link href="/fun" className="fun-back">← Fun corner</Link>
          <h1 className="fun-sub-title">Lounge</h1>

          <div className="lounge-scenes" role="tablist" aria-label="场景">
            {SCENES.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={scene === s.id}
                className={`lounge-scene-tab ${scene === s.id ? "is-on" : ""}`}
                onClick={() => {
                  setScene(s.id);
                  setActive(null);
                }}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div
            className="lounge-room"
            ref={roomRef}
            onClick={() => setActive(null)}
            role="img"
            aria-label="可以拖动小人的休息室"
          >
            <SceneArt scene={scene} />

            {scene === "living" && (
              <button
                type="button"
                className="lounge-book-hotspot"
                style={BOOK_POS}
                onClick={(e) => {
                  e.stopPropagation();
                  openBookModal();
                }}
                title="点这本书打开迷你作品集"
                aria-label="打开迷你作品集"
              />
            )}

            {PEOPLE.map((person, index) => (
              <button
                key={person.name}
                type="button"
                className={`lounge-person is-${actions[index]}`}
                style={{ left: `${positions[index].x}%`, top: `${positions[index].y}%` }}
                onPointerDown={(e) => onPointerDown(e, index)}
                onPointerMove={onPointerMove}
                onPointerUp={(e) => onPointerUp(e, index)}
                onClick={(e) => e.stopPropagation()}
                aria-label={`${person.name}，拖动可换位置，点击选动作和台词`}
              >
                {active === index && (
                  <span
                    className={`lounge-panel ${
                      positions[index].x < 28
                        ? "is-left"
                        : positions[index].x > 72
                          ? "is-right"
                          : ""
                    }`}
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                  >
                    <span className="lounge-panel-title">{person.name}</span>
                    <span className="lounge-panel-actions">
                      {ACTIONS.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          className={`lounge-panel-act ${actions[index] === a.id ? "is-on" : ""}`}
                          onClick={() => chooseAction(index, a.id)}
                        >
                          {a.label}
                        </button>
                      ))}
                    </span>
                    <span className="lounge-panel-lines">
                      {LINES[actions[index]].map((text) => (
                        <button
                          key={text}
                          type="button"
                          className={`lounge-panel-line ${lines[index] === text ? "is-on" : ""}`}
                          onClick={() => chooseLine(index, text)}
                        >
                          “{resolveLine(text, index)}”
                        </button>
                      ))}
                    </span>
                  </span>
                )}
                {active !== index && lines[index] && (
                  <span
                    className={`lounge-bubble ${
                      positions[index].x < 22
                        ? "is-left"
                        : positions[index].x > 78
                          ? "is-right"
                          : ""
                    }`}
                  >
                    <b>{person.name}:</b> {resolveLine(lines[index], index)}
                  </span>
                )}
                <ActionProp action={actions[index]} />
                <img src={person.img} alt={person.name} draggable={false} />
                <span className="lounge-person-name">{person.name}</span>
              </button>
            ))}
          </div>

          <div className="lounge-hint">
            <span>drag to move · tap to choose</span>
            <button type="button" className="lounge-shuffle" onClick={shuffle}>shuffle</button>
            <button type="button" className="lounge-shuffle" onClick={resetPositions}>reset</button>
          </div>
        </div>
      </div>

      {bookOpen && current && (
        <div className="mini-book-mask" onClick={() => setBookOpen(false)}>
          <div
            className="mini-book"
            role="dialog"
            aria-label="迷你作品集"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="mini-book-close"
              onClick={() => setBookOpen(false)}
              aria-label="关闭"
            >
              ×
            </button>
            <div className="mini-book-pages">
              <div className="mini-book-page">
                <img src={current.src} alt={current.title} />
              </div>
              <div className="mini-book-page is-right">
                <div className="mini-book-caption">
                  <span className="mini-book-num">
                    {bookIndex + 1} / {works.length}
                  </span>
                  <strong>{current.title}</strong>
                  {current.note && <span className="mini-book-note">{current.note}</span>}
                </div>
                {nextWork && (
                  <img className="mini-book-preview" src={nextWork.src} alt={nextWork.title} />
                )}
              </div>
            </div>
            <div className="mini-book-nav">
              <button
                type="button"
                onClick={() => setBookIndex((i) => (i - 1 + works.length) % works.length)}
              >
                ← prev
              </button>
              <button
                type="button"
                onClick={() => setBookIndex((i) => (i + 1) % works.length)}
              >
                next →
              </button>
            </div>
          </div>
        </div>
      )}
    </SiteShell>
  );
}
