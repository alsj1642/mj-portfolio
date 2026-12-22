import Image from "next/image";
import Link from "next/link";
import type { Block, CaseStudy } from "@/content/types";
import Contact from "./Contact";
import Figure, { FigureRow } from "./Figure";
import Header from "./Header";
import styles from "./CasePage.module.css";

/**
 * 케이스 페이지의 틀. 스꾸 · VPP가 같은 틀을 써요.
 * 맨 위(제목 · 한 줄 · 한눈에 · 대표 화면) → 문제 → 내 역할 · 판단 → 과정 → 결과 → 배운 점 → 링크 → 다음 케이스 → 연락
 * 글은 화면 가운데의 720 폭 칸에, 화면 캡처는 그 칸과 같은 가운데 선에 맞춰 놓아요.
 */
export default function CasePage({ data }: { data: CaseStudy }) {
  return (
    <>
      <Header />
      <main className={styles.main}>
        <article className={styles.article}>
          <header className={styles.top}>
            <p className={styles.back}>
              <Link href="/#work">← Work</Link>
            </p>
            <h1 className={styles.title}>{data.title}</h1>
            <p className={styles.summary}>{data.summary}</p>
            <dl className={styles.facts}>
              {data.facts.map((fact) => (
                <div key={fact.label} className={styles.fact}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </header>

          {/* 감싸는 칸에 간격을 줌 (그림 쪽 스타일과 섞이지 않게) */}
          {data.hero ? <div className={styles.hero}>{"items" in data.hero ? <FigureRow {...data.hero} eager /> : <Figure {...data.hero} eager />}</div> : null}

          {data.sections.map((section) => (
            <section key={section.title} className={styles.section}>
              <h2 className={styles.heading}>{section.title}</h2>
              {groupBlocks(section.blocks).map((group, i) => {
                if (Array.isArray(group)) {
                  return (
                    <div key={i} className={styles.group}>
                      {group.map((block, j) => (
                        <BlockView key={j} block={block} />
                      ))}
                    </div>
                  );
                }
                switch (group.type) {
                  case "figure": // 화면 캡처는 글보다 넓게
                    return <Figure key={i} className={styles.wide} file={group.file} label={group.label} caption={group.caption} />;
                  case "figures": // 가로 사진 묶음은 넓게, 휴대폰 화면 묶음은 글 폭에 맞춰
                    return <FigureRow key={i} className={group.shape === "photo" ? styles.wide : styles.inText} items={group.items} shape={group.shape} caption={group.caption} backdrop={group.backdrop} />;
                  case "defs": // 그림이 딸린 설명 묶음: 그림 옆에 설명
                    return (
                      <ul key={i} className={`${styles.wide} ${styles.shots}`}>
                        {group.items.map((item) => (
                          <li key={item.term} className={styles.shot}>
                            {item.figure ? <Figure {...item.figure} sizes="(min-width: 1200px) 600px, (min-width: 768px) 50vw, 100vw" hideCaption /> : null}
                            <div>
                              <h4 className={styles.shotTerm}>{item.term}</h4>
                              <p className={styles.shotDesc}>{rich(item.desc)}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    );
                  default:
                    return null;
                }
              })}
            </section>
          ))}
        </article>

        {/* 다음 케이스가 아래에 살짝 잘려 보이게 */}
        <nav className={styles.next} aria-label="다음 작업">
          <Link href={`/work/${data.next.slug}`} className={styles.nextLink}>
            <span className={styles.nextLabel}>Next</span>
            <span className={styles.nextTitle}>{data.next.title}</span>
            <span className={styles.nextDesc}>{data.next.desc}</span>
            <span className={styles.nextPeek} aria-hidden="true">
              {typeof data.next.thumb === "string" ? (
                <Figure file={data.next.thumb} label={data.next.title} sizes="(min-width: 760px) 720px, 100vw" hideCaption />
              ) : (
                // 누끼 그림: 회색 바탕 가운데에 놓고 윗부분만 보이게
                <span className={styles.nextObject}>
                  <Image src={data.next.thumb.src} width={data.next.thumb.width} height={data.next.thumb.height} alt="" sizes="260px" />
                </span>
              )}
            </span>
          </Link>
        </nav>

        {/* 연락 칸도 글 칸과 같은 자리에 */}
        <div className={styles.contact}>
          <Contact />
        </div>
      </main>
    </>
  );
}

/** 글 묶음(Block[]) 또는 그림이 들어간 덩어리 하나 */
type Group = Block[] | Block;

/** 그림이 들어간 덩어리인지 (화면 캡처 · 나란히 놓은 캡처 · 그림이 딸린 설명 묶음) */
function hasPicture(block: Block) {
  return block.type === "figure" || block.type === "figures" || (block.type === "defs" && block.items.some((item) => item.figure));
}

/** 글 묶음과 화면 캡처를 나눠요. 글은 읽기 편한 폭으로, 캡처는 넓게 그리기 위해서예요. */
function groupBlocks(blocks: Block[]): Group[] {
  const groups: Group[] = [];
  for (const block of blocks) {
    if (hasPicture(block)) {
      groups.push(block);
      continue;
    }
    const last = groups[groups.length - 1];
    if (Array.isArray(last)) last.push(block);
    else groups.push([block]);
  }
  return groups;
}

/** 글 안의 **굵게** 표시를 굵은 글씨로 바꿔요. */
function rich(text: string) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : part));
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "lead":
      return <h3 className={styles.lead}>{rich(block.text)}</h3>;
    case "p":
      return <p className={styles.text}>{rich(block.text)}</p>;
    case "list":
      return (
        <ul className={styles.list}>
          {block.items.map((item) => (
            <li key={item}>{rich(item)}</li>
          ))}
        </ul>
      );
    case "defs":
      return (
        <dl className={styles.defs}>
          {block.items.map((item) => (
            <div key={item.term}>
              <dt>{item.term}</dt>
              <dd>{rich(item.desc)}</dd>
            </div>
          ))}
        </dl>
      );
    case "table":
      return (
        <table className={styles.table}>
          <thead>
            <tr>
              {block.head.map((cell) => (
                <th key={cell} scope="col">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  // data-label: 휴대폰에서는 표를 세로로 풀고 칸 이름을 칸마다 붙여요
                  <td key={j} data-label={block.head[j]}>
                    {rich(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    case "quotes":
      return (
        <div className={styles.quotes}>
          {block.items.map((quote) => (
            <blockquote key={quote}>&quot;{quote}&quot;</blockquote>
          ))}
          {block.note ? <p className={styles.note}>{block.note}</p> : null}
        </div>
      );
    case "links":
      return (
        <ul className={styles.links}>
          {block.items.map((item, i) => (
            <li key={i}>
              {item.label ? <span className={styles.linkLabel}>{item.label}</span> : null}
              {item.href ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  {item.href}
                </a>
              ) : (
                <span>{item.text}</span>
              )}
            </li>
          ))}
        </ul>
      );
    case "figure":
    case "figures":
      return null; // groupBlocks에서 따로 그림
  }
}
