import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EVO Furniture | Тавилгын онлайн дэлгүүр",
  description: "EVO Furniture — Ор, шкаф, буйдан, ширээ, сандал.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="mn"><body>{children}</body></html>;
}
