import Image from "next/image";
import Link from "next/link";
import { getCaseImage } from "@/lib/caseImage";
import Reveal from "./Reveal";
import Section from "./Section";
import styles from "./Work.module.css";

/*
  작업 카드 3개. 넓은 화면에서는 같은 높이에 나란히, 카드마다 같은 순서:
  번호 → 그림 → 제목 → 한 줄 설명 → 역할 · 연도 → 결과 (2026-12-22 민정 지시, 띱은 결과가 아직 없음). 글은 피그마 시안의 카드 글 그대로예요 (역할 · 기간은 케이스 파일과 맞춰 봄).
  썸네일은 물체 말고 서비스 장면 하나 (2026-12-18):
  - 스꾸: 스노우볼이 보이는 메인 화면(크리스마스 테마) · VPP: 관제실 사진 · 띱: 로고 + "준비 중"
  - 셋 다 4:3 · 같은 모서리 · 같은 연회색 바탕. fit: cover(꽉 채움) · phone(휴대폰 화면을 세로로 크게) · logo(가운데 작게)
  2026-12-22: 첫 카드 크게 + 숫자 강조를 해 봤다가 민정 요청으로 되돌림 (셋 다 같은 크기, 숫자 없음)
*/
const PROJECTS = [
  {
    title: "스꾸: 스노우볼 꾸미기",
    desc: "3D 비주얼을 맡아 토스 미니앱으로 출시한 롤링페이퍼",
    meta: "3D 비주얼 · 2026",
    result: "토스 미니앱 출시 · 약 80명 사용",
    href: "/work/sku",
    thumb: { file: "sku-theme-christmas.png", fit: "phone" },
  },
  {
    title: "VPP 통합관제 상황판",
    desc: "관제실 대형 화면에 맞춰 상황판을 다시 설계했습니다",
    meta: "디자인 전담 · 2021",
    result: "2021.03 실제 관제실 적용",
    href: "/work/vpp",
    thumb: { file: "vpp-after.png", fit: "cover" }, // 케이스의 "2021.03 적용 후" 관제실 사진
  },
  {
    title: "띱 · 준비 중",
    desc: "찜한 옷이 싸지면 알려 주는 패션 관심 옷장",
    meta: "기획 · 디자인 · 구현 · 2027",
    result: null,
    href: null, // 준비 중: 상세 페이지 없음
    thumb: { src: "/stickers/ddip-logo-3d.png", width: 1838, height: 774, fit: "logo", note: "준비 중" },
  },
] as const;

const FIT = { cover: styles.fitCover, phone: styles.fitPhone, logo: styles.fitLogo };

export default function Work() {
  return (
    <Section id="work" no={1} title="Work">
      <ul className={`grid12 ${styles.grid}`}>
        {PROJECTS.map((project, i) => {
          const t = project.thumb;
          const image = "file" in t ? getCaseImage(t.file) : { src: t.src, width: t.width, height: t.height };
          const body = (
            <>
              <p className={styles.no} aria-hidden="true">
                0{i + 1}
              </p>
              <div className={styles.thumb} aria-hidden="true">
                {image ? (
                  <Image
                    className={`${styles.thumbImage} ${FIT[t.fit]}`}
                    src={image.src}
                    alt=""
                    width={image.width}
                    height={image.height}
                    sizes="(min-width: 768px) 28vw, 100vw"
                    quality={90}
                  />
                ) : (
                  <span className={styles.thumbNote}>화면 준비 중</span>
                )}
                {"note" in t ? <span className={styles.thumbNote}>{t.note}</span> : null}
              </div>
              <h3 className={styles.title}>{project.title}</h3>
              <p className={styles.desc}>{project.desc}</p>
              <p className={styles.meta}>{project.meta}</p>
              {project.result ? <p className={styles.result}>{project.result}</p> : null}
            </>
          );
          return (
            <li key={project.title}>
              {/* 카드가 화면에 들어올 때 살짝 올라옴 (케이스 페이지와 같은 효과) */}
              <Reveal>
                {project.href ? (
                  <Link href={project.href} className={`${styles.card} ${styles.cardLink}`}>
                    {body}
                  </Link>
                ) : (
                  <div className={styles.card}>{body}</div>
                )}
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
