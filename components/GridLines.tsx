import styles from "./GridLines.module.css";

/** 배경의 아주 옅은 세로줄. 글과 카드가 쓰는 12칸과 같은 칸이라 왼쪽 시작점이 줄에 맞음 */
export default function GridLines() {
  return (
    <div className={styles.lines} aria-hidden="true">
      <div className={`grid12 ${styles.inner}`}>
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} />
        ))}
      </div>
    </div>
  );
}
