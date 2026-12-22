import type { Metadata } from "next";
import localFont from "next/font/local";
import "lenis/dist/lenis.css";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";

// 글꼴 파일은 app/fonts 안에 직접 넣어 둠 (외부 서버에서 불러오지 않음)
const pretendard = localFont({
  src: "./fonts/PretendardVariable.woff2",
  weight: "45 920",
  display: "swap",
  variable: "--font-pretendard",
});

// Light는 케이스 맨 위 큰 영어 제목용 (2026-12-18), Bold는 스티커 · 숫자용
const intelOneMono = localFont({
  src: [
    { path: "./fonts/IntelOneMono-Light.woff2", weight: "300" },
    { path: "./fonts/IntelOneMono-Bold.woff2", weight: "700" },
  ],
  display: "swap",
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "이민정 · UX/UI · Product Designer",
  description: "대시보드부터 미니앱까지 디자인해요. 관제 화면 디자인 3년, 요즘은 AI로 재밌는 걸 만들고 출시해요.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${pretendard.variable} ${intelOneMono.variable}`}>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
