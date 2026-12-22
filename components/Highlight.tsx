"use client";

import { useEffect, useRef } from "react";
import styles from "./Highlight.module.css";

/**
 * 글에서 [[ ]]로 감싼 부분에 형광펜 밑줄을 그음 (2026-12-22 민정 요청).
 * 스크롤해서 그 부분이 화면에 들어오면 왼쪽에서 오른쪽으로 한 번 그어지고, 그대로 남아요.
 * 움직임 줄이기 · 자바스크립트가 꺼진 브라우저에서는 처음부터 그어져 있어요 (CSS에서 처리).
 */
export default function Highlight({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, i) => {
            const el = entry.target as HTMLElement;
            el.style.transitionDelay = `${0.3 + i * 0.35}s`; // 글이 올라온 뒤에, 한 번에 여럿이면 차례로
            el.classList.add(styles.drawn);
            io.unobserve(el);
          });
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    ref.current?.querySelectorAll("mark").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <span ref={ref}>
      {text.split(/\[\[(.+?)\]\]/).map((part, i) =>
        i % 2 ? (
          <mark key={i} className={styles.mark}>
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </span>
  );
}
