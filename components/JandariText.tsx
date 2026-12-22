import type { JandariPiece } from "./jandariPaths";

/**
 * HS잔다리체 글자 한 덩어리를 SVG로 그려요.
 * 크기는 부모의 font-size를 따라가요 (1em = 글자 크기).
 * 꾸밈용이라 화면 낭독기에는 숨기고, 실제 글자는 부르는 쪽에서 따로 넣어요.
 */
export default function JandariText({ piece, className }: { piece: JandariPiece; className?: string }) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${piece.width} ${piece.height}`}
      style={{ width: `${piece.width / 100}em`, height: `${piece.height / 100}em`, overflow: "visible" }}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d={piece.d} />
    </svg>
  );
}
