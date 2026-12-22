/** Contact 대화에 쓰는 글과 주소. 글은 민정이 정한 그대로 (2026-12-22) */
export const EMAIL = "aki_mj@naver.com";
export const GITHUB = "https://github.com/alsj1642";

export const HELLO = "안녕하세요, UXUI 디자이너 이민정입니다 👋";
export const ASK = "어떤 이야기로 오셨어요?";
export const RESTART = "처음으로";

export type Reply = {
  /** 버튼 문장. 누르면 내 말풍선이 됨 */
  say: string;
  /** 0.6초 뒤에 나오는 답 */
  answer: string;
  /** 답 다음에 나오는 버튼. https로 시작하면 새 탭 */
  next?: { label: string; href: string }[];
  /** 입력칸을 보여 줄 때의 메일 제목 */
  subject?: string;
  /** 답할 때 눈을 한 번 깜빡 */
  blink?: boolean;
};

export const REPLIES: Reply[] = [
  {
    say: "채용 이야기하고 싶어요",
    answer: "반가워요! 어떤 포지션인지 한 줄 남겨 주시면 메일로 답할게요.",
    subject: "[채용]",
  },
  {
    say: "스꾸가 궁금해요",
    answer: "스꾸는 토스 앱에서 바로 열어 볼 수 있어요.",
    next: [
      { label: "스꾸 케이스 보기", href: "/work/sku" },
      { label: "토스 미니앱 열기", href: "https://tossminiapp.com/d/skku/launch?referrer=appsintoss.common_module_share" },
    ],
  },
  {
    say: "VPP가 궁금해요",
    answer: "수정 전/후를 직접 밀어서 비교해 보세요.",
    next: [{ label: "VPP 케이스 보기", href: "/work/vpp" }],
  },
  {
    say: "그냥 인사하러 왔어요",
    answer: "와 주셔서 고마워요! 요즘 만든 실험도 구경하고 가세요.",
    next: [{ label: "Playground 보기", href: "#playground" }],
    blink: true,
  },
];

/**
 * 케이스 페이지에서 넘어왔을 때: 주소의 ?talk=sku 를 보고 두 번째 말풍선을 바꿈.
 * 케이스를 이미 보고 질문하러 온 사람이라 입력칸을 처음부터 보여 줌
 */
export const TOPICS: Record<string, { ask: string; subject: string }> = {
  sku: { ask: "스꾸에 대해 어떤 게 궁금하세요?", subject: "[포트폴리오] 스꾸가 궁금해요" },
  vpp: { ask: "VPP에 대해 어떤 게 궁금하세요?", subject: "[포트폴리오] VPP가 궁금해요" },
};
