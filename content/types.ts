/*
  케이스 글의 틀. 모든 케이스가 같은 순서를 써요 (CLAUDE.md 4번):
  문제 → 내 역할 · 판단 → 과정 → 결과 → 배운 점 → 링크

  글 안의 **굵게** 표시는 화면에서 굵은 글씨로 바뀌어요.
*/

/**
 * 화면 캡처 자리. public/cases/<file>이 있으면 그 그림이, 없으면 회색 자리가 보여요.
 * label: 그림을 설명하는 글 (화면 낭독기용 + 회색 자리에 적히는 글)
 * caption: 그림 아래에 보이는 글. 안 적으면 label이 그대로 보여요.
 */
export type Figure = { file: string; label: string; caption?: string };

/**
 * 그림 여러 장을 나란히. shape: "phone" = 세로로 긴 휴대폰 화면, "photo" = 가로로 긴 사진.
 * caption을 적으면 묶음 아래에 한 번만 보이고, 그림마다의 글은 숨겨요.
 * backdrop: 그림 모서리 바깥에 바탕색이 같이 찍혀 있을 때 그 색. 적으면 같은 색 판 위에 그림을 올려서 모서리가 튀지 않아요.
 */
export type FigureRow = { items: Figure[]; shape: "phone" | "photo"; caption?: string; backdrop?: string };

export type Block =
  | { type: "lead"; text: string } // 굵은 소제목
  | { type: "p"; text: string } // 설명 문장
  | { type: "list"; items: string[] }
  | { type: "defs"; items: { term: string; desc: string; figure?: Figure }[] } // 이름 + 설명 묶음 (figure를 적으면 그림이 옆에 놓임)
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "quotes"; items: string[]; note?: string }
  | { type: "links"; items: { label?: string; href?: string; text?: string }[] }
  | ({ type: "figure" } & Figure)
  | ({ type: "figures" } & FigureRow);

export type CaseSection = { title: string; blocks: Block[] };

export type CaseStudy = {
  slug: string;
  title: string;
  /** 케이스 파일의 "사이트 / 발표에서 쓸 한 줄" */
  summary: string;
  /** 케이스 파일의 "한눈에" */
  facts: { label: string; value: string }[];
  /** 맨 위 대표 화면. 보여 줄 그림이 본문과 겹치면 비워 둬요 */
  hero?: Figure | FigureRow;
  sections: CaseSection[];
  /** 맨 아래에 살짝 보여 줄 다음 케이스 */
  next: {
    slug: string;
    title: string;
    desc: string;
    /** public/cases 안의 파일 이름, 또는 누끼 그림(주소 · 크기)을 회색 바탕 위에 */
    thumb: string | { src: string; width: number; height: number };
  };
};
