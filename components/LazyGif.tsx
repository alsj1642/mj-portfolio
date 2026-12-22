"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 가벼운 첫 장면 그림 위에, 화면에 보일 때만 GIF를 불러와 겹쳐요.
 * 움직임 줄이기 설정을 켠 사람에게는 첫 장면만 보여요 (GIF를 내려받지도 않음).
 * 부모 칸이 position: relative 여야 해요.
 */
export default function LazyGif({ src }: { src: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      setShow(true);
      seen.disconnect();
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  return (
    <span ref={ref} style={{ position: "absolute", inset: 0 }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- 움직이는 GIF라 크기 변환 없이 그대로 */}
      {show ? <img src={src} alt="" /> : null}
    </span>
  );
}
