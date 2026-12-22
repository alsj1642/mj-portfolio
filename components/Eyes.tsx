"use client";

import { useEffect, useRef } from "react";
import styles from "./Eyes.module.css";

/**
 * 프로필 자리의 작은 눈 두 개. 마우스가 있으면 눈동자가 커서를 따라가고,
 * 휴대폰에서는 천천히 좌우로 둘러봐요 (CSS). 움직임 줄이기를 켜면 가운데에 멈춰 있어요.
 * blink가 켜지면 한 번 깜빡여요.
 */
export default function Eyes({ blink }: { blink?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const media = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const eyes = Array.from(root.children) as HTMLElement[];
    let frame = 0;

    const reset = () => eyes.forEach((eye) => eye.style.removeProperty("--look"));
    const look = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const { clientX, clientY } = event;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        for (const eye of eyes) {
          const box = eye.getBoundingClientRect();
          const dx = clientX - (box.left + box.width / 2);
          const dy = clientY - (box.top + box.height / 2);
          const far = Math.hypot(dx, dy) || 1;
          // 눈동자가 흰자 밖으로 나가지 않는 거리. 눈이 세로로 길어 위아래로 더 많이 움직임
          const x = Math.min(box.width * 0.19, far * 0.2);
          const y = Math.min(box.height * 0.29, far * 0.2);
          eye.style.setProperty("--look", `${((dx / far) * x).toFixed(1)}px ${((dy / far) * y).toFixed(1)}px`);
        }
      });
    };
    const sync = () => {
      window.removeEventListener("pointermove", look);
      cancelAnimationFrame(frame);
      if (media.matches) window.addEventListener("pointermove", look, { passive: true });
      else reset();
    };

    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("pointermove", look);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!blink || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const eye of Array.from(ref.current?.children ?? [])) {
      eye.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(0.08)" }, { transform: "scaleY(1)" }], { duration: 320, easing: "ease-in-out" });
    }
  }, [blink]);

  return (
    <span ref={ref} className={styles.eyes} aria-hidden="true">
      <span className={styles.eye} />
      <span className={styles.eye} />
    </span>
  );
}
