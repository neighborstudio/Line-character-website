/* eslint-disable @next/next/no-img-element */
export default function HandTitle({ width = 320, className = "" }: { width?: number; className?: string }) {
  return (
    <img
      src="/drawings/title.png"
      alt="Neighbors"
      width={width}
      height={Math.round((width * 234) / 854)}
      className={`hand-title ${className}`}
      style={{ width, height: "auto" }}
      draggable={false}
    />
  );
}
