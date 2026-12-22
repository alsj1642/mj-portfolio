import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "페이지를 찾을 수 없습니다 · 이민정",
};

// 없는 주소로 들어왔을 때의 안내 페이지 (나중에 이스터에그 자리)
export default function NotFound() {
  return (
    <>
      <Header />
      <main className={styles.main}>
        <p className={styles.code}>404</p>
        <h1 className={styles.title}>페이지를 찾을 수 없습니다</h1>
        <p className={styles.text}>주소가 바뀌었거나 없는 페이지입니다.</p>
        <Link className={`textLink textLinkOn ${styles.link}`} href="/">
          첫 화면으로 <span className="arrow">→</span>
        </Link>
      </main>
    </>
  );
}
