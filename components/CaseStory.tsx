import Image from "next/image";
import Link from "next/link";
import type { Shot, StoryBlock, StoryCase } from "@/content/story";
import { getCaseImage } from "@/lib/caseImage";
import CompareSlider from "./CompareSlider";
import Contact from "./Contact";
import Header from "./Header";
import Reveal from "./Reveal";
import StepViewer, { type Step } from "./StepViewer";
import styles from "./CaseStory.module.css";

/**
 * "화면이 주인공" 케이스 페이지 (ref/0_instructions.md).
 * 폭은 두 가지만: 그림 넓게(최대 1120) · 글 좁게(최대 680).
 * 제목 단계도 두 가지만: 섹션 제목(굵게 크게) · 본문.
 */
export default function CaseStory({ data }: { data: StoryCase }) {
  return (
    <>
      <Header />
      <main className={styles.main}>
        <article>
          <header className={styles.top}>
            {/* 화면 읽기 · 검색용 제목은 한글, 보이는 큰 글자는 영어 장식 */}
            <h1 className="srOnly">{data.title}</h1>
            <p
              className={styles.title}
              aria-hidden="true"
              style={{
                ["--chars" as string]: data.display.length,
                ["--word" as string]: Math.max(...data.display.split(" ").map((w) => w.length)),
              }}
            >
              {data.display}
            </p>
            <div className={styles.meta}>
              <Link href="/#work" className={styles.back}>
                ← Work
              </Link>
              <span className={styles.kind}>{data.kind}</span>
              <span className={styles.period}>{data.period}</span>
            </div>
            <p className={styles.role}>
              {data.role.map((item, i) => (
                <span key={item.label}>
                  {i > 0 ? <span className={styles.roleSep}> / </span> : null}
                  <span className={styles.roleLabel}>{item.label}</span> {item.value}
                </span>
              ))}
            </p>
          </header>

          {/* 대표 화면은 첫 화면에 바로 보이므로 올라오는 효과 없이 */}
          <Shots items={data.hero.items} caption={data.hero.caption} joined={data.hero.joined} eager />

          {data.blocks.map((block, i) => (
            <BlockView key={i} block={block} />
          ))}
        </article>

        {/* 다음 케이스: 썸네일 아랫부분이 잘려 보이게 → "더 있다"는 신호. 준비 중이면 누를 수 없음 */}
        <nav className={styles.next} aria-label="다음 작업">
          {data.next.slug ? (
            <Link href={`/work/${data.next.slug}`} className={styles.nextLink}>
              <span className={styles.nextName}>Next</span>
              <span className={styles.nextTitle}>{data.next.title} →</span>
              <NextThumb next={data.next} />
            </Link>
          ) : (
            <div className={styles.nextLink}>
              <span className={styles.nextName}>Next</span>
              <span className={styles.nextTitle}>{data.next.title}</span>
              <NextThumb next={data.next} />
            </div>
          )}
        </nav>

        <div className={styles.contact}>
          <Contact />
        </div>
      </main>
    </>
  );
}

function BlockView({ block }: { block: StoryBlock }) {
  switch (block.type) {
    case "section":
      return (
        <section className={styles.section}>
          <p className={styles.name}>{block.name}</p>
          <div className={styles.sectionBody}>
            <div>
              <h2 className={styles.heading}>{block.title}</h2>
              {block.credits ? (
                <ul className={styles.credits}>
                  {block.credits.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              ) : null}
            </div>
            {block.text.length || block.link ? (
              <div className={styles.text}>
                {block.text.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                {block.note ? <p className={styles.sectionNote}>{block.note}</p> : null}
                {block.link ? (
                  <p>
                    <a className={styles.link} href={block.link.href} target="_blank" rel="noopener noreferrer">
                      {block.link.label} ↗
                    </a>
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </section>
      );
    case "links":
      return (
        <section className={`${styles.section} ${styles.links}`}>
          <h2 className={styles.name}>링크</h2>
          <div className={styles.text}>
            {block.text ? <p>{block.text}</p> : null}
            {block.items ? (
              <ul className={styles.linkList}>
                {block.items.map((item) => (
                  <li key={item.label}>
                    {item.href ? (
                      <a className={styles.link} href={item.href} target="_blank" rel="noopener noreferrer">
                        {item.label} ↗
                      </a>
                    ) : (
                      <span className={styles.linkNote}>
                        {item.label} · {item.note}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      );
    case "shots":
      return <Shots items={block.items} caption={block.caption} band={block.band} />;
    case "steps":
      return (
        <div className={styles.wide}>
          <StepViewer steps={block.items.map(resolveStep)} />
        </div>
      );
    case "pairs": // 카드마다 왼쪽 AI가 한 것 → 오른쪽 내가 정한 것
      return (
        <div className={styles.pairs}>
          {block.rows.map(([ai, me, aiNote]) => (
            <dl key={ai} className={styles.card}>
              <div className={styles.cardSide}>
                <dt className={styles.cardLabel}>{block.head[0]}</dt>
                <dd>{ai}</dd>
                {aiNote ? <dd className={styles.cardNote}>{aiNote}</dd> : null}
              </div>
              <span className={styles.cardArrow} aria-hidden="true">
                →
              </span>
              <div className={`${styles.cardSide} ${styles.cardMine}`}>
                <dt className={styles.cardLabel}>{block.head[1]}</dt>
                <dd>{me}</dd>
              </div>
            </dl>
          ))}
        </div>
      );
    case "stats":
      return (
        <Reveal className={`${styles.wide} ${styles.statsWrap}`}>
          <dl
            className={`${styles.stats} ${block.tone === "light" ? styles.statsLight : ""}`}
            style={{ ["--n" as string]: block.items.length }}
          >
            {block.items.map((item) => (
              <div key={item.label} className={`${styles.stat} ${item.long ? styles.statLong : ""}`}>
                <dt className={styles.statLabel}>{item.label}</dt>
                <dd className={styles.statValue}>{item.value}</dd>
              </div>
            ))}
          </dl>
          {block.note ? <p className={styles.statNote}>{block.note}</p> : null}
        </Reveal>
      );
    case "compare": {
      const before = getCaseImage(block.before.file);
      const after = getCaseImage(block.after.file);
      if (!before || !after) return null;
      return (
        <div className={styles.wide}>
          <figure className={styles.shots}>
            <CompareSlider before={{ ...before, label: block.before.label }} after={{ ...after, label: block.after.label }} />
            {block.caption ? <figcaption className={styles.caption}>{block.caption}</figcaption> : null}
          </figure>
        </div>
      );
    }
    case "figs":
      return (
        <Reveal className={styles.wide}>
          <figure className={`${styles.shots} ${styles.figs}`}>
            {block.items.map((item) => {
              const image = getCaseImage(item.file);
              return (
                <div key={item.file} className={styles.fig}>
                  <div className={styles.figPanel}>
                    {image ? (
                      <Image
                        className={styles.shotImage}
                        src={image.src}
                        width={image.width}
                        height={image.height}
                        alt={item.label}
                        sizes="(min-width: 960px) 640px, 100vw"
                        quality={90}
                      />
                    ) : null}
                  </div>
                  <div className={styles.figText}>
                    <h3 className={styles.figTitle}>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </div>
              );
            })}
            {block.caption ? <figcaption className={styles.caption}>{block.caption}</figcaption> : null}
          </figure>
        </Reveal>
      );
    case "quotes":
      return (
        <div className={`${styles.wide} ${styles.quotes}`}>
          <p className={styles.quotesName}>{block.name}</p>
          <div className={styles.quoteList}>
            {block.items.map((q) => (
              <blockquote key={q} className={styles.quote}>
                <p>“{q}”</p>
              </blockquote>
            ))}
          </div>
        </div>
      );
  }
}

/** 연회색 판 위의 큰 그림. 가로 화면 한 장이면 판을 꽉 채우고, 휴대폰 화면이면 나란히 */
function Shots({ items, caption, eager, band, joined }: { items: Shot[]; caption?: string; eager?: boolean; band?: boolean; joined?: boolean }) {
  const images = items.map((item) => ({ item, image: getCaseImage(item.file) })).filter((x) => x.image);
  if (!images.length) return null;
  const isPhone = images.every(({ image }) => image!.height > image!.width);
  const panel = (
    <figure className={`${styles.shots} ${isPhone ? styles.phones : styles.screenShot} ${band ? styles.band : ""} ${joined ? styles.joined : ""}`}>
      <div className={styles.panel}>
        {images.map(({ item, image }) => (
          <Image
            key={item.file}
            className={styles.shotImage}
            src={image!.src}
            width={image!.width}
            height={image!.height}
            alt={item.label}
            sizes={isPhone ? "(min-width: 960px) 360px, 45vw" : joined ? "(min-width: 1200px) 400px, (min-width: 768px) 34vw, 100vw" : "(min-width: 1200px) 1040px, 100vw"}
            quality={90}
            loading={eager ? "eager" : "lazy"}
          />
        ))}
      </div>
      {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
    </figure>
  );
  return eager ? <div className={styles.wide}>{panel}</div> : <Reveal className={styles.wide}>{panel}</Reveal>;
}

function NextThumb({ next }: { next: StoryCase["next"] }) {
  const image = next.file ? getCaseImage(next.file) : null;
  if (next.sticker) {
    // 준비 중인 케이스: 연회색 판 가운데에 로고 + "준비 중"
    return (
      <span className={`${styles.nextPeek} ${styles.nextPeekSticker}`} aria-hidden="true">
        <Image src={next.sticker.src} width={next.sticker.width} height={next.sticker.height} alt="" sizes="480px" />
        <span className={styles.nextNote}>준비 중</span>
      </span>
    );
  }
  return (
    <span className={styles.nextPeek} aria-hidden="true">
      {image ? <Image src={image.src} width={image.width} height={image.height} alt="" sizes="(min-width: 1200px) 1120px, 100vw" /> : null}
    </span>
  );
}

function resolveStep(step: { title: string; text: string[]; note?: string; shots: Shot[] }): Step {
  return {
    title: step.title,
    text: step.text,
    note: step.note,
    shots: step.shots.flatMap((shot) => {
      const image = getCaseImage(shot.file);
      return image ? [{ ...image, label: shot.label, caption: shot.caption }] : [];
    }),
  };
}
