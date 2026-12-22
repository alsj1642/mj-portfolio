import styles from "./Contact.module.css";

/*
  연락 = 페이지를 마무리하는 어두운 칸 (2026-12-22).
  화면 폭 꽉 찬 #161616 바탕에 이메일 (2026-12-22: 이메일 크기를 줄이고 스티커는 뺌, 민정 요청).
  연락처는 이메일과 GitHub (2026-12-22 민정 요청으로 GitHub 추가). 이력서는 파일이 준비되면 추가.
*/
const EMAIL = "aki_mj@naver.com";
const GITHUB = "https://github.com/alsj1642";

export default function Contact() {
  return (
    <section id="contact" className={styles.band} aria-labelledby="contact-title">
      <div className={styles.inner}>
        <h2 id="contact-title" className={styles.title}>
          Contact
        </h2>
        <div className={styles.links}>
          <a className={styles.email} href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <a className={styles.email} href={GITHUB} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
