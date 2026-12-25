import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Neighbors · 一点点手绘日常",
  description: "Neighbors —— 一个关于原创手绘线条人物、邻居般温柔日常的个人网站。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
