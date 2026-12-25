"use client";

import { useState } from "react";
import SiteShell from "@/components/SiteShell";
import LineCharacter, { NEIGHBORS } from "@/components/LineCharacter";
import HandText from "@/components/HandText";

const ORDER = ["square", "round", "star", "heart"];
const ORDERED = ORDER.map((variant) => NEIGHBORS.find((n) => n.variant === variant)!);

const BIOS: Record<string, string> = {
  square:
    "笨手笨脚的小画家。虽然画的一般但是非常自信，每天都在开心开心，喜欢捉弄朋友，和朋友待在一起就很开心。",
  round:
    "喜欢抹茶味和苹果味的东西。外冷内热，早慧也有点多愁善感，喜欢表现得高冷；四肢不协调但喜欢跳舞，有些易燃易怒但只停留在表面。",
  star: "Neighbors 里的小天使，有甜甜的笑容，大家都很喜欢她。",
  heart: "喜欢紫色，喜欢草莓，喜欢雪花。",
};

export default function WorksPage() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <SiteShell>
      <div className="container page">
        <div className="title-hand title-with-note">
          <HandText file="title-neighbors" height={62} alt="Neighbors" />
          <p className="title-note">
            · Neighbors是四个线条人物的组合。由Ruo Ivy Jozian Violet组成。她们是彼此最好的朋友。
          </p>
        </div>

        <div className="divider" />

        <div className="works-grid">
          {ORDERED.map((n) => {
            const isOpen = open === n.variant;
            return (
              <button
                type="button"
                className={`work-card ${isOpen ? "is-open" : ""}`}
                key={n.variant}
                onClick={() => setOpen(isOpen ? null : n.variant)}
                aria-expanded={isOpen}
              >
                <span className="work-canvas">
                  <LineCharacter variant={n.variant} size={130} />
                </span>
                <span className="work-meta">
                  <HandText file={n.nameFile} height={22} alt={n.name} />
                  <span className="work-toggle" aria-hidden="true">
                    {isOpen ? "−" : "+"}
                  </span>
                </span>
                {isOpen && (
                  <span className="work-bio">{BIOS[n.variant]}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </SiteShell>
  );
}
