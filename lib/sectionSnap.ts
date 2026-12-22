import type Lenis from "lenis";

/**
 * 메인에서 스크롤을 조금 움직이고 멈추면 다음(이전) 섹션 시작에 부드럽게 안착해요.
 *
 * - 움직이던 방향으로만 가요. 내리던 사람을 위로 되돌리지 않아요.
 * - 한 화면에 다 보이는 섹션은 조금만 움직여도 넘어가고, 긴 섹션은 끝까지 읽어 다음 섹션이 화면에 올라왔을 때만 넘어가요.
 * - 휠과 터치에만 반응해요. 키보드 · 메뉴 링크 · 글을 쓰는 중에는 가만히 있어요.
 */
const SECTIONS = ["intro", "work", "playground", "about", "contact"];
const MIN = 24; // 이보다 적게 움직이면 그대로 둠 (px)
const FITS = 1.15; // 섹션 길이가 화면의 이 배수 안이면 "한 화면에 다 보임"
const NEAR = 0.6; // 긴 섹션: 다음 섹션 시작이 화면 위에서 이만큼 안으로 들어오면 안착
const BACK = 0.35; // 긴 섹션을 올라갈 때: 시작까지 이만큼 남으면 안착
const PAUSE = 130; // 손을 멈췄다고 보는 시간 (ms)

export function addSectionSnap(lenis: Lenis) {
  let timer = 0;
  let from: number | null = null; // 이번에 움직이기 시작한 자리
  let touching = false;
  let touched = false; // 손가락으로 민 뒤 미끄러지는 중
  let gliding = false;

  const points = () => {
    const tops = SECTIONS.flatMap((id) => {
      const el = document.getElementById(id);
      if (!el) return [];
      const gap = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      return [Math.min(lenis.limit, Math.round(el.getBoundingClientRect().top + window.scrollY - gap))];
    });
    return [0, ...tops];
  };

  const settle = () => {
    const start = from;
    from = null;
    touched = false;
    if (start === null || touching || document.activeElement?.matches("input, textarea")) return;
    const at = lenis.targetScroll;
    const moved = at - start;
    if (Math.abs(moved) < MIN) return;

    const tops = points();
    const now = tops.findLastIndex((top) => top <= at + 1);
    const here = tops[now];
    const next = tops[now + 1];
    const view = window.innerHeight;
    const fits = next !== undefined && next - here <= view * FITS;
    let goal: number | undefined;
    if (moved > 0) {
      // 방금 이 섹션으로 넘어왔고 시작을 살짝 지나친 정도면 그대로 둠
      const arrived = start < here - 1;
      if (next !== undefined && (next - at < view * NEAR || (fits && !arrived))) goal = next;
    } else if (at > here && (fits || at - here < view * BACK)) goal = here;
    if (goal === undefined || Math.abs(goal - at) < 2) return;

    gliding = true;
    lenis.scrollTo(goal, {
      duration: 1.1,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      onComplete: () => {
        gliding = false;
      },
    });
  };

  const later = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(settle, PAUSE);
  };

  const off = new AbortController();
  const listen = { passive: true, signal: off.signal };
  const stopVirtual = lenis.on("virtual-scroll", ({ deltaY, event }) => {
    if (!event.type.includes("wheel") || event.ctrlKey || !deltaY) return;
    gliding = false;
    from ??= lenis.targetScroll;
    later();
  });
  window.addEventListener("touchstart", () => {
    window.clearTimeout(timer);
    if (gliding) lenis.scrollTo(window.scrollY, { immediate: true }); // 화면을 잡으면 바로 멈춤
    gliding = false;
    touching = touched = true;
    from ??= window.scrollY;
  }, listen);
  const lift = (event: TouchEvent) => {
    if (event.touches.length) return;
    touching = false;
    later();
  };
  window.addEventListener("touchend", lift, listen);
  window.addEventListener("touchcancel", lift, listen);
  window.addEventListener("scroll", () => {
    if (touched && !touching) later(); // 미끄러짐이 끝날 때까지 기다림
  }, listen);

  return () => {
    window.clearTimeout(timer);
    stopVirtual();
    off.abort();
  };
}
