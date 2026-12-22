"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Reveal.module.css";

/**
 * 큰 그림이 스크롤로 들어올 때 살짝 올라오며 나타나는 효과 (사이트에서 이것 하나만 씀).
 * 움직임 줄이기를 켠 사람 · 자바스크립트가 꺼진 브라우저에서는 처음부터 그대로 보여요 (CSS에서 처리).
 * drop을 주면 글이 아래에서 천천히 올라와요. 값은 몇 번째로 나타날지 (0부터).
 */
export default function Reveal({ children, className, drop }: { children: React.ReactNode; className?: string; drop?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={drop === undefined ? undefined : { transitionDelay: `${drop * 0.22}s` }}
      className={`${styles.reveal} ${drop === undefined ? "" : styles.drop} ${shown ? styles.shown : ""} ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
