import Link from "next/link";
import { EMAIL, GITHUB } from "@/content/contact";
import ContactChat from "./ContactChat";
import CopyMail from "./CopyMail";
import Section from "./Section";
import styles from "./Contact.module.css";

/*
  연락 = 페이지의 마지막 구역. 다른 구역과 같은 흰 바탕이고 유리 방울이 여기서 멈춤 (2026-12-22).
  메인: 말풍선으로 고르고 한 줄 쓰면 메일 앱이 열림. 케이스 페이지: 메인의 대화로 이어지는 링크.
  연락처는 이메일과 GitHub만.
*/
/** 맨 아래 작은 줄의 날짜: 사이트를 새로 만들어 올린 날 (한국 시간). 손으로 고치지 않아도 됨 */
const UPDATED = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(new Date()).replaceAll("-", ".");

type ContactProps = {
  no?: number;
  /** 케이스 페이지에서: 메인 대화의 두 번째 말풍선이 이 프로젝트 이야기로 바뀜 */
  talk?: string;
};

export default function Contact({ no, talk }: ContactProps) {
  return (
    <Section id="contact" no={no} title="Contact">
        {talk ? (
          <Link className={`textLink textLinkOn ${styles.talk}`} href={`/?talk=${talk}#contact`}>
            이 프로젝트 이야기하기 <span className="arrow">→</span>
          </Link>
        ) : (
          <ContactChat />
        )}
        <div className={styles.links}>
          <span className={styles.mail}>
            <a className={`textLink ${styles.small}`} href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
            <CopyMail />
          </span>
          <a className={`textLink ${styles.small}`} href={GITHUB} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
        </div>
        <footer className={styles.foot}>
          <span>© 2026 이민정</span>
          <span>마지막 업데이트 {UPDATED}</span>
          <a className={`textLink ${styles.top}`} href="#top">
            맨 위로 ↑
          </a>
        </footer>
    </Section>
  );
}
