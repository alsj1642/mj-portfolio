import Highlight from "./Highlight";
import Reveal from "./Reveal";
import Section from "./Section";
import styles from "./About.module.css";

// 글은 2026-12-22 지시서 4번 그대로. 숫자와 사실을 바꾸지 않기. [[ ]]는 형광펜을 긋는 곳
// \u2060: 괄호 뒤에서 조사만 다음 줄로 떨어지지 않게 하는 보이지 않는 글자
const WITH_AI = [
  {
    title: "규칙을 먼저 정한다",
    text: "Claude Code에 프로젝트 규칙(CLAUDE.md)\u2060과 디자인 기준(DESIGN.md)을 파일로 줘서, [[매번 같은 기준으로 결과가 나오게]] 합니다.",
  },
  {
    title: "프롬프트도 버전으로 관리한다",
    text: "프롬프트를 v1, v2처럼 파일로 나눠 두고 같은 테스트 문장으로 비교합니다. 클라이언트 피드백 번역 AI를 만들 때는 [[과잉 차단 6건을 0건으로]], 질문 길이를 72자에서 43자로 줄였습니다.",
  },
  {
    title: "AI가 틀린 곳을 직접 찾는다",
    text: "[[모든 결과와 캡처를 직접 열어 확인]]합니다. AI가 예시 문장의 길이를 그대로 따라 하거나 규칙을 반대로 읽은 경우를 찾아 고쳤습니다.",
  },
  {
    title: "옮기는 일은 AI에게, 판단은 직접",
    text: "Figma · 노션을 AI와 연결해 옮기고 정리하는 일은 맡기고, [[무엇을 보여 줄지와 어디를 고칠지는 직접]] 정합니다.",
  },
];

const HISTORY = [
  {
    name: "컴퍼니위 · UX/UI 디자이너",
    period: "2020.06 – 2023.07",
    note: "에너지 관리 솔루션 웹 · 앱 · 관제 화면, 디자인 시스템",
  },
  { name: "원티드 AI 네이티브 커리어 캠프 2기", period: "2026.10 – 2027.01, 수료 예정" },
  { name: "성신여자대학교 산업디자인과 시각디자인전공", period: "2014.03 – 2019.02" },
];

const TOOLS = [
  { kind: "Design", items: "Figma · Photoshop · Illustrator" },
  { kind: "AI", items: "Claude · Claude Code · Blender MCP · Figma · 노션 MCP" },
  { kind: "구현 · 배포", items: "Next.js · Supabase · Vercel" },
];

const MORE = [
  {
    title: "사람 구경이 제일 재밌습니다",
    text: "카페 키오스크를 여러 번 써도 카드결제 버튼을 매번 찾습니다. 그럴 때마다 [[뒤에 선 사람들은 어디를 먼저 누르는지]] 궁금해집니다.",
  },
  {
    title: "생각은 기록해야 제맛",
    text: "매일 책을 읽고 기록하는 [[100일 챌린지를 완주]]했습니다. 요즘은 만든 작업을 정리해 인스타그램 · 스레드 계정에 올리고 있습니다.",
  },
  {
    title: "손으로 하는 취미",
    text: "도자기 공방에서 거북이 화분을 만들었고, 컬러링북 칠하는 것도 좋아합니다. 요즘은 [[손으로 빚던 감각을 3D 웹 작업으로]] 옮겨 보고 있습니다.",
  },
];

/** 케이스 페이지처럼 왼쪽 제목 / 오른쪽 글 */
export default function About() {
  return (
    <Section id="about" no={3} title="About">
      <div className={styles.rows}>
        <div className={`grid12 ${styles.row}`}>
          <h3 className={styles.label}>How I work with AI</h3>
          <ol className={`cardGroup ${styles.cards}`}>
            {WITH_AI.map((card, i) => (
              <li key={card.title}>
                <Reveal>
                  <div data-card="" className={styles.card}>
                  <span className={styles.number} aria-hidden="true">
                    0{i + 1}
                  </span>
                  <h4 className={styles.cardTitle}>{card.title}</h4>
                  <p className={styles.cardText}>
                      <Highlight text={card.text} />
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        <Reveal className={`grid12 ${styles.row}`}>
          <h3 className={styles.label}>Experience · Education</h3>
          <ul className={styles.list}>
            {HISTORY.map((item) => (
              <li key={item.name} className={styles.item}>
                <span className={styles.name}>{item.name}</span>
                <span className={styles.period}>{item.period}</span>
                {item.note ? <span className={styles.note}>{item.note}</span> : null}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className={`grid12 ${styles.row}`}>
          <h3 className={styles.label}>Tools</h3>
          <dl className={styles.list}>
            {TOOLS.map((tool) => (
              <div key={tool.kind} className={styles.tool}>
                <dt className={styles.name}>{tool.kind}</dt>
                <dd className={styles.toolItems}>{tool.items}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        {/* 위 칸들보다 작고 가볍게 */}
        <Reveal className={styles.more}>
          <h3 className={styles.moreLabel}>More about me</h3>
          <ul className={`cardGroup ${styles.moreCards}`}>
            {MORE.map((card) => (
              <li key={card.title} data-card="" className={styles.moreCard}>
                <h4 className={styles.moreTitle}>{card.title}</h4>
                <p className={styles.moreText}>
                  <Highlight text={card.text} />
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}
