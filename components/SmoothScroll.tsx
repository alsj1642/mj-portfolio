"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { addSectionSnap } from "@/lib/sectionSnap";

/**
 * 사이트 전체 부드러운 스크롤 (Lenis).
 * 움직임 줄이기를 켠 사람에게는 켜지 않아요 (브라우저 기본 스크롤 그대로).
 */
export default function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // 메인에서만: 조금 움직이고 멈추면 섹션 시작에 안착
  useEffect(() => {
    if (pathname === "/" && lenisRef.current) return addSectionSnap(lenisRef.current);
  }, [pathname]);

  // 다른 페이지로 넘어가면 맨 위에서 시작.
  // 스크롤이 미끄러지는 중에 링크를 누르면 Lenis가 남은 움직임을 새 페이지에서 이어 가서 중간에 멈추던 문제 (2026-12-18)
  // 주소에 #(예: /#work)이 있으면 그 구역으로 가야 하니 건드리지 않음
  // 처음 열 때(새로고침 포함)는 브라우저가 정한 위치를 그대로 둠
  const firstRef = useRef(true);
  useEffect(() => {
    if (firstRef.current) {
      firstRef.current = false;
      return;
    }
    if (window.location.hash) return;
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.stop();
      lenis.scrollTo(0, { immediate: true, force: true });
      lenis.start();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return null;
}
