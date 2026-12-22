"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Peelable.module.css";

/*
  첫 화면 스티커: 모서리를 떼어 뒤로 접은 스티커 + 눌러서 다른 데로 옮겨 붙이기 (2026-12-22 다시 만듦).
  - 마우스를 올리면: 정해 둔 모서리가 접히는 선을 따라 앞으로 뒤집혀 접힘 (참고: 민정이 준 스티커 사진)
    → 접힌 자리는 비어 바탕이 보이고, 뒤집힌 조각은 흰 뒷면 + 옅은 그림자
  - 누른 채 끌면: 스티커가 따라 움직이고, 놓으면 그 자리에 붙음 (새로고침하면 원래 자리)
  - 휴대폰(마우스 없음): 누르고 있는 동안 모서리가 들림
  - 움직임 줄이기를 켠 사람: 끌기만 되고 모서리는 들리지 않음
  - 새 라이브러리 없이 포인터 이벤트 + CSS로 만듦

  방법: 같은 앞면을 여러 번 그려요.
  ① 나머지: 접힐 모서리 삼각형만 지움(mask)  ② 뒷면: 그 삼각형 모양을 흰색으로 칠해
  접는 선을 기준으로 뒤집어 놓음(180° 회전 = 거울상). 접는 선이 모서리에서 안쪽으로 들어오며 접힘.
*/

type Corner = "tl" | "tr" | "bl" | "br";

let topLayer = 3; // 마지막으로 옮긴 스티커가 위에 오게

type PeelableProps = {
  /** 위치 · 크기 · 기울기(--tilt)를 정하는 클래스 (Hero.module.css) */
  className?: string;
  /** 앞면 (나머지 · 모서리 조각으로 두 번 그려요) */
  children: React.ReactNode;
  /** 가린 뒤에 거는 필터 클래스 (3D 스티커의 흰 다이컷 테두리 + 그림자 → 잘린 선에도 테두리가 생김) */
  filterClass?: string;
  /** 바닥에 남는 그림자 클래스 (모서리가 들려도 그림자는 제자리) */
  groundClass?: string;
  /** 들리는 모서리 (스티커 모양을 보고 그림이 있는 쪽으로 정함) */
  corner?: Corner;
  /** 들리는 크기: 짧은 변 길이에 곱하는 비율 */
  amount?: number;
  /** 화면 낭독기에 읽히는 스티커(Online · Open to work)는 p로 */
  as?: "div" | "p";
};

export default function Peelable({ className, children, filterClass = "", groundClass, corner = "br", amount = 0.35, as = "div" }: PeelableProps) {
  const ref = useRef<HTMLDivElement & HTMLParagraphElement>(null);
  const frameRef = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; baseX: number; baseY: number } | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [held, setHeld] = useState(false);
  const [layer, setLayer] = useState<number | undefined>(undefined);

  // 앞면 크기(기울기 전)를 재서 접는 선 계산에 씀. 화면 폭이 바뀌면 다시 잼
  useEffect(() => {
    const root = ref.current;
    const frame = frameRef.current;
    if (!root || !frame) return;
    const measure = () => {
      const w = frame.offsetWidth;
      const h = frame.offsetHeight;
      root.style.setProperty("--w", `${w}px`);
      root.style.setProperty("--h", `${h}px`);
      root.style.setProperty("--qmax", `${Math.round(Math.min(w, h) * amount)}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [amount]);

  function onPointerDown(e: React.PointerEvent) {
    if (e.button !== 0) return;
    const el = ref.current;
    if (!el) return;
    e.preventDefault(); // 그림 끌어가기 · 글자 선택 막기
    el.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, baseX: offset.x, baseY: offset.y };
    topLayer += 1;
    setLayer(topLayer);
    setHeld(true);
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    setOffset({ x: d.baseX + e.clientX - d.x, y: d.baseY + e.clientY - d.y });
  }

  function onPointerUp(e: React.PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setHeld(false);
  }

  const Tag = as;
  return (
    <Tag
      ref={ref}
      className={`${styles.peelable} ${held ? styles.held : ""} ${className ?? ""}`}
      data-corner={corner}
      style={{ transform: `translate(${offset.x}px, ${offset.y}px)`, zIndex: layer }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <span ref={frameRef} className={styles.frame}>
        {/* 바닥 그림자: 접혀서 빈 자리에는 그림자도 없음 */}
        {groundClass ? (
          <span className={`${styles.mask} ${styles.restMask} ${styles.ground}`} aria-hidden="true">
            <span className={`${styles.layer} ${groundClass}`}>{children}</span>
          </span>
        ) : null}
        {/* 가림은 테두리까지 그린 뒤에 (잘린 선에 흰 테두리가 생기지 않게) */}
        <span className={`${styles.mask} ${styles.restMask}`}>
          <span className={`${styles.layer} ${filterClass}`}>{children}</span>
        </span>
        {/* 뒤집혀 접힌 조각: 흰 뒷면 (화면 낭독기에는 숨김) */}
        <span className={styles.flap} aria-hidden="true">
          <span className={`${styles.mask} ${styles.cornerMask} ${styles.back}`}>
            <span className={`${styles.layer} ${filterClass}`}>{children}</span>
          </span>
          <span className={`${styles.mask} ${styles.shade}`}>
            <span className={`${styles.layer} ${filterClass}`}>{children}</span>
          </span>
        </span>
      </span>
    </Tag>
  );
}
