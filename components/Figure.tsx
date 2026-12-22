import Image from "next/image";
import { getCaseImage } from "@/lib/caseImage";
import type { Figure as FigureData, FigureRow as FigureRowData } from "@/content/types";
import styles from "./Figure.module.css";

type FigureProps = FigureData & {
  className?: string;
  /** 화면에 그려지는 대략의 가로 크기 */
  sizes?: string;
  /** 첫 화면에 보이는 그림이면 true (미루지 않고 바로 불러옴) */
  eager?: boolean;
  /** 그림 아래 설명을 숨길 때 (다음 케이스 미리 보기 등) */
  hideCaption?: boolean;
};

/**
 * 화면 캡처 한 장.
 * public/cases/<file>이 있으면 그 그림을, 아직 없으면 "어떤 화면이 들어갈지" 적힌 회색 자리를 보여 줘요.
 */
export default function Figure({ file, label, caption, className, sizes = "(min-width: 1200px) 1200px, 100vw", eager, hideCaption }: FigureProps) {
  const image = getCaseImage(file);
  return (
    <figure className={`${styles.figure} ${className ?? ""}`}>
      {image ? (
        <>
          <Image className={styles.image} src={image.src} width={image.width} height={image.height} alt={label} sizes={sizes} quality={90} loading={eager ? "eager" : "lazy"} />
          {hideCaption ? null : <figcaption className={styles.caption}>{caption ?? label}</figcaption>}
        </>
      ) : (
        <div className={styles.placeholder}>
          <span className={styles.placeholderNote}>화면 준비 중</span>
          <span className={styles.placeholderLabel}>{label}</span>
        </div>
      )}
    </figure>
  );
}

/** 화면에 그려지는 가로 크기 (그림을 필요한 만큼만 내려받게 함) */
function rowSizes(shape: FigureRowData["shape"], count: number) {
  if (shape === "photo") return "(min-width: 1200px) 600px, (min-width: 768px) 50vw, 100vw";
  if (count === 1) return "360px";
  if (count === 2) return "(min-width: 960px) 440px, 50vw";
  return "(min-width: 768px) 240px, 33vw";
}

/**
 * 화면 캡처 여러 장을 나란히 (수정 전 · 후 등). 가운데에 놓여요.
 * 휴대폰 화면(phone)은 휴대폰에서도 나란히, 가로 사진(photo)은 휴대폰에서 위아래로 쌓아요.
 */
export function FigureRow({ items, shape, caption, backdrop, className, eager }: FigureRowData & { className?: string; eager?: boolean }) {
  return (
    <figure className={`${styles.row} ${shape === "phone" ? styles.rowPhone : styles.rowPhoto} ${items.length === 1 ? styles.rowSingle : ""} ${className ?? ""}`}>
      {/* --cols: 한 줄에 놓는 그림 수 */}
      <div className={`${styles.rowItems} ${backdrop ? styles.rowPanel : ""}`} style={{ "--cols": items.length, background: backdrop } as React.CSSProperties}>
        {items.map((item) => (
          <Figure key={item.file} {...item} sizes={rowSizes(shape, items.length)} eager={eager} hideCaption={Boolean(caption)} />
        ))}
      </div>
      {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
    </figure>
  );
}
