"use client";

import Image from "next/image";
import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import styles from "./CompareSlider.module.css";

type Pic = { src: string; width: number; height: number; label: string };

/**
 * 수정 전 · 후 비교: 두 그림을 겹쳐 놓고 가운데 손잡이를 좌우로 밀어 봄.
 * 왼쪽이 수정 전, 오른쪽이 수정 후.
 * 마우스 · 손가락으로 끌기, 키보드 좌우 화살표(Shift와 함께 누르면 크게), Home · End.
 */
export default function CompareSlider({ before, after }: { before: Pic; after: Pic }) {
  const [pos, setPos] = useState(50);
  const boxRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const moveTo = useCallback((clientX: number) => {
    const box = boxRef.current?.getBoundingClientRect();
    if (!box) return;
    const next = ((clientX - box.left) / box.width) * 100;
    setPos(Math.min(100, Math.max(0, next)));
  }, []);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    moveTo(e.clientX);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) moveTo(e.clientX);
  };
  const stop = () => {
    dragging.current = false;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2;
    let next: number | null = null;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = pos - step;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = pos + step;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = 100;
    if (next === null) return;
    e.preventDefault();
    setPos(Math.min(100, Math.max(0, next)));
  };

  return (
    <div
      ref={boxRef}
      className={styles.box}
      style={{ aspectRatio: `${after.width} / ${after.height}`, ["--pos" as string]: `${pos}%` }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      <Image className={styles.pic} src={after.src} width={after.width} height={after.height} alt={after.label} sizes="(min-width: 1200px) 1120px, 100vw" quality={90} draggable={false} />
      <div className={styles.beforeLayer}>
        <Image className={styles.pic} src={before.src} width={before.width} height={before.height} alt={before.label} sizes="(min-width: 1200px) 1120px, 100vw" quality={90} draggable={false} />
      </div>

      <div
        className={styles.handle}
        role="slider"
        tabIndex={0}
        aria-label="수정 전 · 후 비교 손잡이"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-valuetext={`수정 전 ${Math.round(pos)}%`}
        onKeyDown={onKeyDown}
      >
        <span className={styles.line} aria-hidden="true" />
        <span className={styles.knob} aria-hidden="true">
          ‹ ›
        </span>
        <span className={`${styles.tag} ${styles.tagBefore}`} aria-hidden="true">
          수정 전
        </span>
        <span className={`${styles.tag} ${styles.tagAfter}`} aria-hidden="true">
          수정 후
        </span>
      </div>
    </div>
  );
}
