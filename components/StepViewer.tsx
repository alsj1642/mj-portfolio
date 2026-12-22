"use client";

import Image from "next/image";
import { useId, useState } from "react";
import styles from "./StepViewer.module.css";

export type StepShot = { src: string; width: number; height: number; label: string; caption?: string };
export type Step = { title: string; text: string[]; note?: string; shots: StepShot[] };

/**
 * 직접 눌러 보기: 왼쪽 휴대폰 화면 + 오른쪽 01 · 02 · 03 단계.
 * 단계를 누르면 설명이 펼쳐지고 왼쪽 화면이 그 단계 화면으로 바뀌어요.
 * 모든 단계 화면을 같은 자리에 겹쳐 두고 고른 것만 보여 줘요 (판 높이가 단계마다 바뀌지 않게).
 */
export default function StepViewer({ steps }: { steps: Step[] }) {
  const [active, setActive] = useState(0);
  const id = useId();

  return (
    <div className={styles.viewer}>
      <div className={styles.stage}>
        {steps.map((step, i) => (
          <div key={step.title} className={`${styles.screen} ${i === active ? styles.on : ""}`} aria-hidden={i !== active}>
            {step.shots.map((shot) => (
              <figure
                key={shot.src}
                className={`${styles.shot} ${shot.width > shot.height ? styles.landscape : ""}`}
                style={{ "--n": step.shots.length } as React.CSSProperties}
              >
                {/* 움직이는 GIF는 변환하지 않고 그대로 보냄 (변환하면 멈춘 그림이 됨) */}
                <Image
                  src={shot.src}
                  width={shot.width}
                  height={shot.height}
                  alt={shot.label}
                  sizes={shot.width > shot.height ? "(min-width: 960px) 440px, 100vw" : "(min-width: 960px) 300px, 50vw"}
                  quality={90}
                  unoptimized={shot.src.endsWith(".gif")}
                />
                {shot.caption ? <figcaption className={styles.caption}>{shot.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        ))}
      </div>

      <ol className={styles.list}>
        {steps.map((step, i) => {
          const open = i === active;
          return (
            <li key={step.title} className={`${styles.item} ${open ? styles.open : ""}`}>
              <h3 className={styles.itemHead}>
                <button type="button" className={styles.button} aria-expanded={open} aria-controls={`${id}-${i}`} onClick={() => setActive(i)}>
                  <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={styles.title}>{step.title}</span>
                  <span className={styles.sign} aria-hidden="true">
                    {open ? "−" : "+"}
                  </span>
                </button>
              </h3>
              <div id={`${id}-${i}`} className={styles.body} hidden={!open}>
                {step.text.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                {step.note ? <p className={styles.note}>{step.note}</p> : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
