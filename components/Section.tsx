import styles from "./Section.module.css";

type SectionProps = {
  /** 헤더 메뉴가 가리키는 이름 (work · playground · about · contact) */
  id: string;
  /** 구역 순서. 라벨에 (01)처럼 붙음. 케이스 페이지처럼 순서가 없으면 생략 */
  no?: number;
  /** 섹션 이름은 영어 (CLAUDE.md 4번) */
  title: string;
  /** 화면 폭 꽉 찬 어두운 칸 (Contact) */
  dark?: boolean;
  children: React.ReactNode;
};

/** 메인 페이지의 구역 하나: 선 → 작은 라벨 (01) Work → 내용. 모든 구역이 같은 틀과 같은 12칸을 써요. */
export default function Section({ id, no, title, dark, children }: SectionProps) {
  return (
    <section id={id} className={`${styles.section} ${dark ? styles.dark : ""}`} aria-labelledby={`${id}-title`}>
      <div className={styles.inner}>
        <h2 id={`${id}-title`} className={styles.label}>
          {no ? <span aria-hidden="true">({String(no).padStart(2, "0")}) </span> : null}
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}
