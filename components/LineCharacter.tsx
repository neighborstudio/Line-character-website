/* eslint-disable @next/next/no-img-element */

type Variant = "square" | "heart" | "star" | "round";

type Props = {
  variant?: Variant;
  size?: number;
  className?: string;
};

const FILES: Record<Variant, string> = {
  square: "/drawings/char-square.png",
  heart: "/drawings/char-heart.png",
  star: "/drawings/char-star.png",
  round: "/drawings/char-round.png",
};

const LABELS: Record<Variant, string> = {
  square: "Ruo · 方形线条人物",
  heart: "Violet · 爱心形线条人物",
  star: "Jozian · 五角形线条人物",
  round: "Ivy · 圆形线条人物",
};

export const NEIGHBORS: { variant: Variant; name: string; nameFile: string }[] = [
  { variant: "square", name: "Ruo", nameFile: "name-ruo" },
  { variant: "heart", name: "Violet", nameFile: "name-violet" },
  { variant: "star", name: "Jozian", nameFile: "name-jozian" },
  { variant: "round", name: "Ivy", nameFile: "name-ivy" },
];

/** 用户原创线条人物：保留手绘形状，边缘圆滑数字化，水平摆放不倾斜 */
export default function LineCharacter({
  variant = "square",
  size = 240,
  className = "",
}: Props) {
  return (
    <img
      src={FILES[variant]}
      alt={LABELS[variant]}
      className={`hand-drawing ${className}`}
      style={{ width: size, height: "auto" }}
      draggable={false}
    />
  );
}
