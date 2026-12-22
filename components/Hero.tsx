import Link from "next/link";
import Highlight from "./Highlight";
import Reveal from "./Reveal";
import styles from "./Hero.module.css";

// 큰 글씨는 brand.md "1. 한 줄 소개"의 두 문장 그대로. 바꿀 때는 brand.md를 먼저 고치기.
const WORDS = ["숫자를 다듬던 3년,", "이제는 만지고 싶은", "화면을 만듭니다."]; // 유리 둘레에 엇갈려 놓는 세 줄
const STATEMENT = ["요즘은 AI와 함께", "재밌는 걸 만들고", "직접 출시합니다."];
// 강점 3개 (2026-12-22 민정이 정한 글, brand.md 3번과 같음)
const STRENGTHS = ["데이터 시각화 · 관제 화면 설계", "AI로 기획부터 출시까지", "웹 · 모바일 · 대형 화면 UX/UI"];
// 자세한 소개 (2026-12-22 민정이 정한 글, brand.md 1번과 같음). [[ ]]는 형광펜을 긋는 곳
const DETAIL =
  "관제실 대형 화면에 띄우는 VPP 상황판을 디자인 전담으로 다시 설계해, [[멀리서도 숫자가 먼저 읽히게]] 바꾸고 실제 관제실에 적용했습니다. 스꾸에서는 3D 비주얼을 맡아 [[약 80명이 쓴 토스 미니앱으로 출시]]했고, 찜한 옷이 싸지면 알려 주는 웹앱 띱을 [[기획부터 구현까지 직접]] 만들고 있습니다. 에너지 관리 서비스의 디자인 시스템을 처음부터 만들어 [[59개 화면에 적용]]한 경험도 있습니다.";

/**
 * 첫 화면(큰 글씨 세 줄) → 내리면 큰 문장 → 더 내리면 자세한 소개.
 * data-glass가 붙은 글자는 GlassStage가 대신 그려서 한 줄씩 올라오고, 유리에 닿으면 휘어요. 값은 글자 진하기.
 * data-sink는 스크롤하면 한 자씩 가라앉으며 사라지고, data-late는 첫 화면 아래에 있는 글자예요.
 */
export default function Hero() {
  return (
    <>
      <section className={styles.hero} aria-labelledby="hero-title">
        <h1 id="hero-title" className={styles.words}>
          {WORDS.map((word) => (
            <span key={word} className={styles.word}>
              <span data-glass="1" data-sink="">
                {word}
              </span>{" "}
            </span>
          ))}
        </h1>
        <p className={styles.who}>
          <span data-glass="1">이민정 · UX/UI · Product Designer</span>
        </p>
        <p className={styles.scroll} aria-hidden="true">
          <span data-glass="1">Scroll ↓</span>
        </p>
      </section>

      <section id="intro" className={styles.intro} aria-label="소개">
        <p className={styles.statement}>
          {STATEMENT.map((line) => (
            <span key={line} className={styles.line}>
              <span data-glass="1" data-late="">
                {line}
              </span>{" "}
            </span>
          ))}
        </p>

        <div className={`grid12 ${styles.detail}`}>
          <Reveal drop={0} className={styles.side}>
            <ul className={styles.strengths}>
              {STRENGTHS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <Link className={`textLink textLinkOn ${styles.workLink}`} href="/#work">
              작업 보기 <span className="arrow">→</span>
            </Link>
          </Reveal>
          <Reveal drop={1} className={styles.body}>
            <p className={styles.text}>
              <Highlight text={DETAIL} />
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
