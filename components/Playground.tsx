import Image from "next/image";
import LazyGif from "./LazyGif";
import Reveal from "./Reveal";
import Section from "./Section";
import styles from "./Playground.module.css";

// 글은 2026-12-22 민정 지시 그대로.
// 그림은 public/playground 폴더. gif가 있으면 still(첫 장면)을 먼저 보여 주고 화면에 보일 때 gif를 불러옴
const ITEMS = [
  {
    title: "손이 모자라! 버거팡",
    still: "burgerpang-still.jpg",
    gif: "burgerpang-highlight.gif",
    desc: "웹캠 손 인식으로 감자를 깎고 버거를 쌓는 게임",
    tech: "Claude Code, MediaPipe",
    href: "https://burger-alba.vercel.app/",
  },
  {
    title: "K-Indie Recap",
    still: "kindie-recap-still.jpg",
    gif: "kindie-recap-highlight.gif",
    desc: "한국 인디밴드 32팀의 발매 기록을 데이터로 돌아보는 웹 서비스",
    tech: "Claude Code, Flask",
    href: "https://als1642.pythonanywhere.com/",
  },
  {
    title: "눈치봇",
    still: "nunchi-thumbnail.png",
    desc: "클라이언트 피드백을 디자이너가 할 일로 번역해 주는 AI",
    tech: "Claude Code",
    href: "https://client-translator-silk.vercel.app/",
  },
  {
    title: "Soft Lava",
    still: "thumb-lava.png",
    desc: "라바램프를 보며 숨 고르는 호흡 가이드 · 무드 타이머",
    tech: "Claude Code",
    href: "https://soft-lava.netlify.app",
  },
];

/** 대표작(Work)보다 작은 카드. 넓은 화면에서 네 개가 한 줄에 들어가는 크기 */
export default function Playground() {
  return (
    <Section id="playground" no={2} title="Playground">
      <p className={styles.lead}>대표작은 아니지만, 새로운 도구로 빠르게 만들어 본 실험들입니다.</p>
      <ul className={`grid12 cardGroup ${styles.list}`}>
        {ITEMS.map((item) => {
          const body = (
            <>
              <span className={styles.media} aria-hidden="true">
                <Image src={`/playground/${item.still}`} alt="" fill sizes="(min-width: 960px) 25vw, (min-width: 640px) 50vw, 100vw" />
                {item.gif ? <LazyGif src={`/playground/${item.gif}`} /> : null}
              </span>
              <h3 className={styles.title}>
                {item.title}
                <span aria-hidden="true"> ↗</span>
              </h3>
              <p className={styles.desc}>{item.desc}</p>
              <p className={styles.tech}>{item.tech}</p>
              <span className="srOnly">새 탭에서 열림</span>
            </>
          );
          return (
            <li key={item.title}>
              <Reveal className={styles.reveal}>
                <a data-card="" className={styles.card} href={item.href} target="_blank" rel="noopener noreferrer">
                  {body}
                </a>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
