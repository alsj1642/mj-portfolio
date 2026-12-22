import Link from "next/link";
import styles from "./Header.module.css";

// 메뉴는 평범하게: Work · About · Contact (각 구역은 다음 작업에서 만듦)
const MENU = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export default function Header() {
  return (
    <header className={styles.header}>
      <Link href="/" className={`textLink ${styles.logo}`}>
        LEE MINJUNG
      </Link>
      <nav aria-label="메뉴">
        <ul className={styles.menu}>
          {MENU.map((item) => (
            <li key={item.label}>
              <Link href={item.href} className={`textLink ${styles.menuLink}`}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
