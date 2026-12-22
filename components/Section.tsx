import styles from "./Section.module.css";

type SectionProps = {
  /** 헤더 메뉴가 가리키는 이름 (work · about · contact) */
  id: string;
  /** 섹션 이름은 영어 (CLAUDE.md 4번) */
  title: string;
  /** 제목 옆 작은 숫자 (예: 작업 개수) */
  count?: number;
  /** 넓은 화면에서 제목을 왼쪽에 붙여 두고 내용을 오른쪽에 놓음 */
  aside?: boolean;
  children: React.ReactNode;
};

/** 메인 페이지의 구역 하나: 제목 → 선 → 내용. 모든 구역이 같은 틀을 써요. */
export default function Section({ id, title, count, aside, children }: SectionProps) {
  return (
    <section id={id} className={`${styles.section} ${aside ? styles.aside : ""}`} aria-labelledby={`${id}-title`}>
      <div className={styles.head}>
        <h2 id={`${id}-title`} className={styles.title}>
          {title}
        </h2>
        {count != null ? (
          <span className={styles.count}>
            {count}
            <span className="srOnly">개</span>
          </span>
        ) : null}
      </div>
      {children}
    </section>
  );
}
