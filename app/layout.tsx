import type { Metadata, Viewport } from "next";
import { Gowun_Dodum, Jua } from "next/font/google";
import "./globals.css";

const jua = Jua({ weight: "400", variable: "--font-jua", preload: false, display: "swap" });
const gowun = Gowun_Dodum({
  weight: "400",
  variable: "--font-gowun",
  preload: false,
  display: "swap",
});

export const metadata: Metadata = {
  title: "몽글몽글 친구 탄생소 | 나는 어떤 몽글이?",
  description: "사진 한 장과 질문 3개로, 몽글몽글 마을에 나만의 캐릭터가 태어나요!",
};

export const viewport: Viewport = {
  themeColor: "#FFF6EC",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${jua.variable} ${gowun.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
