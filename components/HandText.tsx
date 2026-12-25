/* eslint-disable @next/next/no-img-element */

type Props = {
  file: string;
  height?: number;
  alt: string;
  className?: string;
};

/** 用户手写字：调正为水平，边缘圆滑处理，不做任何倾斜 */
export default function HandText({ file, height = 24, alt, className = "" }: Props) {
  return (
    <img
      src={`/drawings/${file}.png`}
      alt={alt}
      className={`hand-text ${className}`}
      style={{ height, width: "auto", display: "block" }}
      draggable={false}
    />
  );
}
