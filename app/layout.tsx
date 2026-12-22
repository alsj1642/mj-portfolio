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
  metadataBase: new URL("https://portfolio-site-mj-39f9.vercel.app"),
  title: "이민정 · UX/UI · Product Designer",
  description: "대시보드부터 미니앱까지 디자인합니다. 관제 화면 디자인 3년, 요즘은 AI로 재밌는 걸 만들고 출시합니다.",
  // 공유 그림은 app/opengraph-image.png, 탭 아이콘은 app/icon.svg (제목과 설명은 위 글을 그대로 씀)
  openGraph: { type: "website", locale: "ko_KR", siteName: "이민정 포트폴리오" },
  twitter: { card: "summary_large_image" },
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
