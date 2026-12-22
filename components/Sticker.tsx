import Image from "next/image";
import Peelable from "./Peelable";
import styles from "./Sticker.module.css";

/**
 * 다이컷 테두리 + 그림자를 그리는 SVG 필터. 페이지에 한 번만 넣어요.
 * 누끼 PNG의 모양을 따라 흰 테두리를 둥글게 두르고, 그 아래에 그림자를 깔아요.
 * - diecut: 넓은 화면용 (테두리 약 6px) · diecut-sm: 휴대폰용 (테두리 약 4px)
 * - 모서리가 들리는 스티커(Peelable)는 둘로 나눠 씀 (2026-12-22):
 *   -edge = 흰 테두리 + 그림만 (종이와 함께 들림) · -shadow = 그림자만 (바닥에 남음)
 */
export function DiecutFilters() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        {(["", "-edge", "-shadow"] as const).map((part) => (
          <g key={part}>
            <DiecutFilter id={`diecut${part}`} part={part} grow={3} soften={2.5} nearY={4} nearBlur={4} farY={16} farBlur={14} />
            <DiecutFilter id={`diecut${part}-sm`} part={part} grow={2} soften={1.6} nearY={2} nearBlur={3} farY={8} farBlur={8} />
          </g>
        ))}
      </defs>
    </svg>
  );
}

function DiecutFilter(props: { id: string; part: "" | "-edge" | "-shadow"; grow: number; soften: number; nearY: number; nearBlur: number; farY: number; farBlur: number }) {
  return (
    <filter id={props.id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
      {/* 1. 그림 모양을 바깥으로 넓히고 가장자리를 둥글게 다듬기 */}
      <feMorphology in="SourceAlpha" operator="dilate" radius={props.grow} result="fat" />
      <feGaussianBlur in="fat" stdDeviation={props.soften} result="soft" />
      <feComponentTransfer in="soft" result="edge">
        <feFuncA type="linear" slope="24" intercept="-2" />
      </feComponentTransfer>
      {/* 2. 넓힌 모양을 흰색으로 칠하기 = 다이컷 테두리 */}
      <feFlood floodColor="#ffffff" result="white" />
      <feComposite in="white" in2="edge" operator="in" result="border" />
      {/* 3. 그림자 두 겹 (가까운 것 + 먼 것) */}
      <feGaussianBlur in="edge" stdDeviation={props.nearBlur} result="nearBlur" />
      <feOffset in="nearBlur" dy={props.nearY} result="nearMoved" />
      <feComponentTransfer in="nearMoved" result="near">
        <feFuncA type="linear" slope="0.08" />
      </feComponentTransfer>
      <feGaussianBlur in="edge" stdDeviation={props.farBlur} result="farBlur" />
      <feOffset in="farBlur" dy={props.farY} result="farMoved" />
      <feComponentTransfer in="farMoved" result="far">
        <feFuncA type="linear" slope="0.12" />
      </feComponentTransfer>
      {/* 4. 아래부터 그림자 → 흰 테두리 → 원래 그림 */}
      <feMerge>
        {props.part !== "-edge" ? <feMergeNode in="far" /> : null}
        {props.part !== "-edge" ? <feMergeNode in="near" /> : null}
        {props.part !== "-shadow" ? <feMergeNode in="border" /> : null}
        {props.part !== "-shadow" ? <feMergeNode in="SourceGraphic" /> : null}
      </feMerge>
    </filter>
  );
}

type StickerProps = {
  src: string;
  /** 원본 PNG의 가로 · 세로 픽셀 (비율 계산용) */
  width: number;
  height: number;
  /** 화면에 그려지는 대략의 가로 크기 (알맞은 해상도를 고르기 위한 값) */
  sizes: string;
  /** 위치 · 크기 · 기울기(--tilt)는 부르는 쪽에서 정해요 */
  className?: string;
  /** 마우스를 올리면 들리는 모서리와 크기 (스티커 모양을 보고 그림이 있는 쪽으로) */
  corner?: "tl" | "tr" | "bl" | "br";
  amount?: number;
};

/**
 * 3D 오브젝트 스티커: 누끼 PNG + 흰 다이컷 테두리 + 그림자. 꾸밈용이라 화면 낭독기에는 숨겨요.
 * 마우스를 올리면 모서리가 종이처럼 살짝 들리고, 눌러서 옮겨 붙일 수 있어요 (Peelable).
 */
export default function Sticker({ src, width, height, sizes, className, corner, amount }: StickerProps) {
  return (
    <div aria-hidden="true">
      <Peelable
        className={`${styles.sticker} ${className ?? ""}`}
        corner={corner}
        amount={amount}
        filterClass={styles.edge}
        groundClass={styles.ground}
      >
        <Image className={styles.img} src={src} alt="" width={width} height={height} sizes={sizes} loading="eager" draggable={false} />
      </Peelable>
    </div>
  );
}
