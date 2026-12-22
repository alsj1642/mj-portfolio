import About from "@/components/About";
import Contact from "@/components/Contact";
import GlassStage from "@/components/GlassStage";
import GridLines from "@/components/GridLines";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Playground from "@/components/Playground";
import Work from "@/components/Work";
import styles from "./page.module.css";

// 메인 순서는 평범하게: 첫 화면 → 작업 → 실험작 → 소개 → 연락 (CLAUDE.md 3번)
export default function Home() {
  return (
    <main className={styles.main}>
      <GlassStage>
        <Header />
        <Hero />
      </GlassStage>
      <GridLines />
      <Work />
      <Playground />
      <About />
      <Contact no={4} />
    </main>
  );
}
