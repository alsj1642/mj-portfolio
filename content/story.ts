/*
  "화면이 주인공" 케이스 페이지의 틀 (2026-12-18 · ref/0_instructions.md).
  글은 케이스_*.md의 문장을 빼기만 해서 씀. 새 문장 · 숫자를 만들지 않음.

  맨 위: 아주 큰 제목 → 작은 한 줄(종류 / 기간) → 대표 화면
  본문: 섹션(작은 이름 · 굵은 짧은 제목 · 짧은 글) 사이사이에 큰 그림
  끝: 다음 케이스가 아래에 살짝 잘려 보이게
*/

/** public/cases 안의 그림 한 장. label은 화면 낭독기용, caption은 그림 아래 글 */
export type Shot = { file: string; label: string; caption?: string };

export type StoryBlock =
  /** 섹션 시작: 작은 이름(문제 · 결과 …) + 왼쪽 굵은 제목 + 오른쪽 짧은 글 */
  | { type: "section"; name: string; title: string; text: string[]; credits?: string[]; link?: { label: string; href: string }; note?: string }
  /** 연회색 판 위의 큰 그림 (가로 화면 한 장 또는 휴대폰 화면 여러 장). band: 섹션 사이를 끊는 화면 폭 꽉 찬 그림 구간 */
  | { type: "shots"; items: Shot[]; caption?: string; band?: boolean }
  /** 직접 눌러 보기: 왼쪽 휴대폰 화면 + 오른쪽 단계 목록 */
  | { type: "steps"; items: { title: string; text: string[]; note?: string; shots: Shot[] }[] }
  /** AI가 한 것 → 내가 정한 것 카드. 세 번째 글은 왼쪽 칸 아래 작은 글 (용어 풀이 등) */
  | { type: "pairs"; head: [string, string]; rows: [string, string, string?][] }
  /** 큰 숫자 칸. tone: dark(어두운 바탕) · light(연회색 바탕). note: 칸 아래 작은 글. long: 아주 좁은 화면에서 한 줄을 통째로 씀 */
  | { type: "stats"; tone: "dark" | "light"; items: { value: string; label: string; long?: boolean }[]; note?: string }
  /** 직접 밀어 보기: 수정 전 · 후 그림을 겹쳐 놓고 손잡이로 비교 */
  | { type: "compare"; before: Shot; after: Shot; caption?: string }
  /** 그림 + 짧은 설명 여러 줄 (넓은 화면에서 그림 왼쪽 · 글 오른쪽) */
  | { type: "figs"; items: (Shot & { title: string; text: string })[]; caption?: string }
  /** 사용자 말 인용 */
  | { type: "quotes"; name: string; items: string[] }
  /** 맨 끝 링크 칸. href가 없으면 note만 보여 줌 (예: 준비 중) */
  | { type: "links"; items?: { label: string; href?: string; note?: string }[]; text?: string };

export type StoryCase = {
  slug: string;
  /** 탭 제목 · 화면 읽기용 제목 (한글) */
  title: string;
  /** 맨 위에 크게 보이는 장식 글자 (영어 한 단어). 화면 읽기 프로그램은 건너뜀 */
  display: string;
  /** 제목 아래 작은 한 줄: 가운데(무엇) · 오른쪽(기간) */
  kind: string;
  period: string;
  /** 그 아래 역할 정보 한 줄 */
  role: { label: string; value: string }[];
  /** 검색 · 공유용 설명 */
  summary: string;
  /** joined: 가로 화면 여러 장을 틈 없이 가로로 이어 붙임 (VPP 세 화면) */
  hero: { items: Shot[]; caption?: string; joined?: boolean };
  blocks: StoryBlock[];
  /** 다음 케이스. slug가 없으면 준비 중이라 누를 수 없음. file: public/cases 그림, sticker: public 안의 다른 그림(가운데에 작게) */
  next: { slug?: string; title: string; file?: string; sticker?: { src: string; width: number; height: number } };
};
