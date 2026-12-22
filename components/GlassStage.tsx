"use client";

import { useEffect, useRef } from "react";
import { COMPOSITE, ORB, VERTEX } from "./glassShaders";
import styles from "./GlassStage.module.css";

/**
 * 첫 화면 유리: 빛이 고인 유리 덩어리가 글 뒤에서 천천히 모양을 바꾸고,
 * 마우스를 움직이면 방울이 떨어져 나와 따라가고, 닿은 글자를 휘게 해요. (2026-12-22, 라이브러리 없이 WebGL2)
 *
 * - 진짜 글자는 그대로 있고 투명해질 뿐이라 낭독기 · 검색 · 링크가 모두 돼요. 화면에 보이는 글자는 캔버스가 같은 자리에 그려요.
 * - 유리가 휘게 할 글자: data-glass가 붙은 요소 (SVG 글자는 data-glass 안의 svg 전부)
 * - WebGL이 안 되면 유리 없이 원래 글자만 보여요. 움직임 줄이기를 켰거나 그래픽카드가 없으면 멈춘 유리만 보여요.
 */

// 유리 색. 색을 바꿀 때는 여기만 고치면 돼요. (빨강, 초록, 파랑 0–1)
const COLORS = [
  [0.75, 0.82, 1], // 몸통 왼쪽 위
  [0.89, 0.83, 0.99], // 몸통 오른쪽
  [0.68, 0.76, 1], // 맨 위
  [1, 0.73, 0.8], // 불빛 둘레
  [1, 0.87, 0.62], // 불빛 가운데
  [1, 0.8, 0.84], // 맨 아래
  [0.74, 0.8, 1], // 테두리 위
  [1, 0.76, 0.86], // 테두리 아래
  [0.925, 0.94, 1], // 바탕에 퍼지는 빛
  [1, 0.85, 0.86], // 바닥에 비친 빛
].flat();

const BEND = 1; // 글자가 휘는 세기
const SPEED = 1.5; // 모양이 바뀌는 빠르기
const INK = 0.54; // 색 진하기 (0 = 흰색)

const RISE = 1.1; // 큰 글씨 한 줄이 올라오는 시간 (초)
const GAP = 0.28; // 다음 줄이 따라 올라오기까지의 간격 (초)
const LINGER = 4.5; // 마우스가 멈추거나 나간 뒤에도 방울이 밖에 머무는 시간 (초). 글자는 먼저 반듯해짐

// 떨어져 나오는 방울: 반지름, 마우스를 따라오는 힘, 마우스 둘레에서 떨어진 거리. 첫째가 큰 방울이고 나머지는 거기서 갈라짐
const DROPS = [
  { size: 0.38, pull: 30, gap: 0 },
  { size: 0.17, pull: 15, gap: 0.66 },
  { size: 0.1, pull: 21, gap: 0.6 },
];

type GL = WebGL2RenderingContext;

function smooth(from: number, to: number, value: number) {
  const x = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return x * x * (3 - 2 * x);
}

function createProgram(gl: GL, fragment: string) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "p");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "셰이더 오류");
  return { program, at: (name: string) => gl.getUniformLocation(program, name) };
}

function createTexture(gl: GL) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

/** 화면의 글자를 같은 자리에 흰 글자 · 검은 바탕 한 장으로 그림 */
function paintText(stage: HTMLElement, width: number, height: number, ratio: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const origin = stage.getBoundingClientRect();
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#fff";

  for (const svg of stage.querySelectorAll<SVGSVGElement>("[data-glass] svg")) {
    const box = svg.getBoundingClientRect();
    const zoom = (box.width / svg.viewBox.baseVal.width) * ratio;
    ctx.setTransform(zoom, 0, 0, zoom, (box.left - origin.left) * ratio, (box.top - origin.top) * ratio);
    for (const path of svg.querySelectorAll("path")) ctx.fill(new Path2D(path.getAttribute("d")!));
  }

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  for (const el of stage.querySelectorAll<HTMLElement>("[data-glass]")) {
    const node = el.firstChild;
    if (!(node instanceof Text) || !el.getClientRects().length) continue;
    const css = getComputedStyle(el);
    const range = document.createRange();
    range.selectNodeContents(el);
    const box = range.getBoundingClientRect();
    ctx.letterSpacing = css.letterSpacing === "normal" ? "0px" : css.letterSpacing;
    ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    ctx.globalAlpha = Number(el.dataset.glass || 1);
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = ctx.measureText("가");
    const x = box.left - origin.left;
    const y = box.top - origin.top + (box.height - up - down) / 2 + up;
    ctx.fillText(node.data, x, y);
    if (el.tagName === "A") ctx.fillRect(x, y + 4, box.width, 1.2); // 링크 밑줄
  }
  return canvas;
}

export default function GlassStage({ children }: { children: React.ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = stageRef.current!;
    const canvas = canvasRef.current!;
    const options: WebGLContextAttributes = { alpha: false, antialias: false };
    const fast = canvas.getContext("webgl2", { ...options, failIfMajorPerformanceCaveat: true }) as GL | null;
    const gl = fast ?? (canvas.getContext("webgl2", options) as GL | null);
    if (!gl) return;
    const still = !fast || matchMedia("(prefers-reduced-motion: reduce)").matches;

    let orb: ReturnType<typeof createProgram>, mix: typeof orb;
    try {
      orb = createProgram(gl, ORB);
      mix = createProgram(gl, COMPOSITE);
    } catch (error) {
      console.error(error);
      return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const colorTex = createTexture(gl);
    const shapeTex = createTexture(gl);
    const textTex = createTexture(gl);
    const frame = gl.createFramebuffer();

    // 바뀌지 않는 값은 한 번만 넘김
    gl.useProgram(orb.program);
    gl.uniform3fv(orb.at("C"), COLORS);
    gl.uniform1f(orb.at("ink"), INK);
    gl.useProgram(mix.program);
    gl.uniform3fv(mix.at("C"), COLORS);
    gl.uniform1f(mix.at("tone"), 0.6);
    gl.uniform1f(mix.at("dep"), BEND);
    gl.uniform1i(mix.at("orb"), 0);
    gl.uniform1i(mix.at("txt"), 1);
    gl.uniform1i(mix.at("geo"), 2);
    const uOrb = { T: orb.at("T"), px: orb.at("px"), tilt: orb.at("tilt"), M: orb.at("M"), F: orb.at("F"), K: orb.at("K"), R: orb.at("R"), G: orb.at("G") };
    const uMix = { R: mix.at("R"), B: mix.at("B"), T: mix.at("T"), D: mix.at("D"), S: mix.at("S"), E: mix.at("E"), L: mix.at("L"), P: mix.at("P"), N: mix.at("N") };

    let width = 0;
    let height = 0;
    const plate = { w: 0, h: 0 }; // 유리를 그리는 판의 픽셀 수
    let quality = 1; // 느린 컴퓨터에서는 판을 줄여서 버벅이지 않게
    let pace = 1 / 60; // 최근 한 장을 그리는 데 걸린 시간 (초)
    let frames = 0;
    const page = { w: 1, h: 1, scroll: 0 }; // 첫 화면 칸의 크기와 지금 스크롤
    const glass = { x: 0, y: 0, r: 1 }; // 지금 유리 자리
    let home = { x: 0, y: 0, r: 1 }; // 첫 화면에서의 유리 자리
    let wide = true;
    let time = 6;
    let last = 0;
    let intro = 0;
    let lines: { top: number; bottom: number; sink: number; cells: number[][] }[] = [];
    const cellBox = new Float32Array(32 * 4);
    const cellMove = new Float32Array(32 * 2);
    let cells = 0;
    let risen = true; // 보이는 줄이 모두 올라왔는지
    const wave = { size: 0, flow: 0, from: 0 }; // 스크롤이 일으키는 물결
    const age: number[] = Array(12).fill(RISE); // 줄마다 올라오기 시작한 뒤 지난 시간 (초)
    let settled = true; // 보이는 글자가 모두 제자리에 멈춰 있는지
    let idle = 0;
    let want = 0; // 마우스가 있으면 1
    let alone = 99; // 마우스가 멈추거나 나간 뒤 지난 시간 (초)
    let linger = 0.6; // 처음 저절로 움직일 때는 짧게, 사람이 움직인 뒤에는 LINGER
    let power = 0; // 지금 휘는 세기 0–1
    let ready = false;
    let raf = 0;
    const mouse = { x: 0, y: 0 };
    const follow = { x: 0, y: 0 };
    const tilt = { x: 0, y: 0 };
    const drops = DROPS.map((drop) => ({ ...drop, x: 0, y: 0, vx: 0, vy: 0 }));
    const dropData = new Float32Array(DROPS.length * 4);

    /** 스크롤에 따라 유리가 갈 자리: 첫 화면 가운데 → 큰 문장 오른쪽에 크게 → Work 왼쪽 → About 오른쪽에 작게 */
    function pose() {
      if (still) return home;
      const box = (id: string) => document.getElementById(id)?.getBoundingClientRect();
      const intro = box("intro");
      const work = box("work");
      const about = box("about");
      if (!intro || !work || !about) return home;
      const at = page.scroll;
      const end = document.documentElement.scrollHeight - innerHeight;
      const big = { x: width * (wide ? 0.96 : 1), y: height * 0.5, r: home.r * (wide ? 1.55 : 1.3) };
      const left = { x: width * (wide ? 0.06 : 0), y: height * 0.56, r: home.r * 1.25 };
      const right = { x: width * (wide ? 0.85 : 0.95), y: height * 0.42, r: home.r * 0.85 };
      const stops = [
        { at: 0, ...home },
        { at: at + intro.top - height * 0.1, ...big },
        { at: at + intro.bottom - height * 0.75, ...big },
        { at: at + work.top - height * 0.1, ...left },
        { at: Math.min(at + about.top - height, end - height * 0.4), ...left },
        { at: Math.min(at + about.top - height * 0.4, end), ...right },
      ];
      const next = stops.findIndex((stop) => stop.at > at);
      if (next < 0) return right;
      const [from, to] = [stops[Math.max(0, next - 1)], stops[next]];
      const k = smooth(from.at, to.at, at);
      return { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, r: from.r + (to.r - from.r) * k };
    }

    /** 글자 줄마다 차지하는 칸 (css px). 첫 화면 큰 글씨(data-sink)는 한 자씩 나눔 */
    function measureLines() {
      const origin = stage.getBoundingClientRect();
      let order = 0;
      lines = [...stage.querySelectorAll<HTMLElement>("[data-glass]")].slice(0, age.length).map((el) => {
        const box = el.getBoundingClientRect();
        const line = { top: box.top - origin.top, bottom: box.bottom - origin.top, sink: -1, cells: [[box.left - origin.left - 4, box.right - origin.left + 4]] };
        const node = el.firstChild;
        if ("sink" in el.dataset && node instanceof Text) {
          line.sink = order++;
          const range = document.createRange();
          const edges = [...node.data].map((_, i) => {
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            return range.getBoundingClientRect().left - origin.left;
          });
          line.cells = edges.map((left, i) => [i ? left : left - 4, edges[i + 1] ?? box.right - origin.left + 8]);
        }
        return line;
      });
    }

    /** 화면에 들어온 줄을 앞줄부터 차례로 올리고, 스크롤하면 큰 글씨를 한 자씩 가라앉힘 */
    function moveLines(dt: number) {
      risen = true;
      settled = true;
      cells = 0;
      lines.forEach((line, i) => {
        const top = line.top - page.scroll;
        const bottom = line.bottom - page.scroll;
        if (bottom < 0) age[i] = RISE; // 이미 지나친 줄
        else if (age[i] > 0 || (top < height * (page.scroll < 8 ? 1 : 0.9) && (i === 0 || age[i - 1] >= GAP))) age[i] = Math.min(RISE, age[i] + dt);
        if (bottom < 0 || top > height * 1.2) return;
        if (age[i] < RISE) risen = settled = false;
        const low = Math.pow(1 - age[i] / RISE, 4);
        const start = height * (0.05 + line.sink * 0.11);
        if (line.sink >= 0 && page.scroll > start) settled = false;
        line.cells.forEach(([left, right], n) => {
          if (cells >= 32) return;
          // 글자마다 조금씩 다른 때에 가라앉게
          const late = ((n * 7 + line.sink * 3) % 5) * 0.035 * height;
          const sunk = line.sink < 0 ? 0 : smooth(start + late, start + late + height * 0.2, page.scroll);
          cellBox.set([left, line.top, right, line.bottom], cells * 4);
          cellMove.set([Math.min(1, low + sunk), 1 - sunk * 0.6], cells * 2);
          cells++;
        });
      });
    }

    /** 방울을 용수철처럼 움직임. 좌표는 유리 가운데가 0, 유리 반지름이 1 */
    function moveDrops(dt: number) {
      const mx = (mouse.x - glass.x) / glass.r;
      const my = (glass.y - mouse.y) / glass.r;
      alone = want > 0 ? 0 : alone + dt;
      const unit = Math.min(1, home.r / glass.r); // 유리가 커져도 방울은 첫 화면 크기를 지킴
      drops.forEach((drop, i) => {
        const turn = time * (0.35 + i * 0.09) + i * 2.4;
        const out = !still && alone < linger + i * linger * 0.12; // 하나씩 차례로 돌아가게
        // 부르지 않을 때는 유리 속에 숨어 있음
        let tx = 0;
        let ty = 0;
        if (out) {
          // 유리 곁에서는 한 덩어리로 모여 있고, 큰 방울이 멀어질수록 작은 방울이 갈라져 나옴
          const apart = smooth(1.35, 2.3, Math.hypot(drops[0].x, drops[0].y));
          tx = mx + Math.cos(turn) * drop.gap * unit * apart;
          ty = my + Math.sin(turn * 1.2) * drop.gap * unit * apart;
        }
        // 첫 화면 왼쪽 끝과 아래 끝에서 잘리지 않게
        tx = Math.max(tx, -glass.x / glass.r + drop.size * 0.8);
        ty = Math.max(ty, (glass.y - height) / glass.r + drop.size * 1.15 + 0.32);
        const pull = out ? drop.pull : 3.2; // 돌아갈 때는 천천히
        const damp = 1.15 * Math.sqrt(pull); // 조금 출렁이며 멈추게
        drop.vx += ((tx - drop.x) * pull - drop.vx * damp) * dt;
        drop.vy += ((ty - drop.y) * pull - drop.vy * damp) * dt;
        drop.x += drop.vx * dt;
        drop.y += drop.vy * dt;
        // 유리 속에서는 작게 숨고 밖으로 나오면서 커짐. 여럿이 한꺼번에 표면을 밀어 울룩불룩해지지 않게
        const away = Math.hypot(drop.x, drop.y);
        const size = drop.size * unit * (i === 0 ? 0.45 + 0.55 * smooth(0.6, 1.5, away) : smooth(1.3, 2, away));
        dropData.set([drop.x, drop.y, 0, size], i * 4);
      });
    }

    function draw(now: number) {
      raf = 0;
      if (!gl || !ready) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      page.scroll = still ? 0 : Math.max(0, scrollY);
      const goal = pose();
      const glide = still || frames === 0 ? 1 : 1 - Math.exp(-dt * 7); // 스크롤을 살짝 늦게 따라가 묵직하게
      glass.x += (goal.x - glass.x) * glide;
      glass.y += (goal.y - glass.y) * glide;
      glass.r += (goal.r - glass.r) * glide;
      if (!still) {
        pace += (dt - pace) * 0.05;
        if (++frames > 60 && pace > 0.024 && quality > 0.4) {
          quality *= 0.75;
          frames = 0;
          layout();
          return;
        }
        time += dt * SPEED;
        moveLines(dt);
        // 빠르게 스크롤할수록 크게 흔들리고, 멈추면 천천히 가라앉음
        const speed = dt > 0 ? (page.scroll - wave.from) / height / dt : 0;
        wave.from = page.scroll;
        const push = Math.min(1, Math.abs(speed) / 0.7);
        wave.size += (push - wave.size) * (1 - Math.exp(-dt * (push > wave.size ? 7 : 1.3)));
        wave.flow += (Math.max(-9, Math.min(9, speed * 5)) + Math.sign(speed || 1) * 2.5) * dt;
        if (!risen && page.scroll < height * 0.2) {
          // 글자가 나타나는 동안에는 유리가 글자를 건드리지 않음
        } else if (intro < 1) {
          // 처음 한 번, 보이지 않는 손이 유리를 스치듯 지나감 (마우스가 없는 사람도 보게)
          intro = Math.min(1, intro + dt / 3.6);
          const q = (intro - 0.15) / 0.85;
          if (q > 0) {
            mouse.x = glass.x + glass.r * (-1.1 + 1.9 * q);
            mouse.y = glass.y + Math.sin(q * 5) * glass.r * 0.45;
            if (power < 0.02) Object.assign(follow, mouse);
            want = q < 0.82 ? 1 : 0;
          }
        } else if ((idle += dt) > 2.2) want = 0; // 멈추면 글자를 다시 반듯하게
      }
      const far = Math.hypot(mouse.x - glass.x, mouse.y - glass.y) / glass.r;
      const target = want * Math.min(1, Math.max(0, (1.9 - far) / 0.6));
      power += (target - power) * (1 - Math.exp(-dt * (target > power ? 4.5 : 2.2)));
      const ease = 1 - Math.exp(-dt * 6);
      follow.x += (mouse.x - follow.x) * ease;
      follow.y += (mouse.y - follow.y) * ease;
      const slow = 1 - Math.exp(-dt * 2);
      tilt.x += ((mouse.x / width - 0.5) * want - tilt.x) * slow;
      tilt.y += ((0.5 - mouse.y / height) * want - tilt.y) * slow;

      moveDrops(dt);

      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.viewport(0, 0, plate.w, plate.h);
      gl.useProgram(orb.program);
      gl.uniform1f(uOrb.T, time);
      gl.uniform1f(uOrb.px, width / plate.w / glass.r);
      gl.uniform2f(uOrb.R, width, height);
      gl.uniform3f(uOrb.G, glass.x, glass.y, glass.r);
      gl.uniform2f(uOrb.tilt, tilt.x, tilt.y);
      gl.uniform3f(uOrb.M, (follow.x - glass.x) / glass.r, (glass.y - follow.y) / glass.r, power);
      gl.uniform2f(uOrb.F, wave.size, wave.flow);
      gl.uniform4fv(uOrb.K, dropData);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(mix.program);
      [colorTex, textTex, shapeTex].forEach((texture, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, texture);
      });
      gl.uniform2f(uMix.R, width, height);
      gl.uniform4f(uMix.B, glass.x, glass.y, glass.r, 0);
      gl.uniform4f(uMix.S, page.w, page.h, page.scroll, still ? 1 : 0);
      gl.uniform1f(uMix.E, settled ? 1 : 0);
      if (!settled) {
        gl.uniform1i(uMix.N, cells);
        gl.uniform4fv(uMix.L, cellBox);
        gl.uniform2fv(uMix.P, cellMove);
      }
      gl.uniform1f(uMix.T, time);
      gl.uniform3f(uMix.D, follow.x, follow.y, power);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still) play();
    }

    function play() {
      if (ready && !raf && !document.hidden) raf = requestAnimationFrame(draw);
    }

    function layout() {
      if (!gl || !ready) return;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      page.w = stage.clientWidth;
      page.h = stage.clientHeight;
      measureLines();
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);

      // 첫 화면의 유리 자리: 한가운데. 큰 글씨 세 줄이 둘레에 걸침
      wide = width >= 960;
      home = { x: width / 2, y: height * 0.49, r: (wide ? Math.min(width * 0.44, height * 0.72, 760) : Math.min(width * 0.84, height * 0.5)) / 2 };

      const scale = Math.min(ratio, Math.sqrt((wide ? 1500000 : 760000) / (width * height))) * quality;
      plate.w = Math.round(width * scale);
      plate.h = Math.round(height * scale);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.activeTexture(gl.TEXTURE0);
      [colorTex, shapeTex].forEach((texture, i) => {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, plate.w, plate.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, texture, 0);
      });
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      gl.bindTexture(gl.TEXTURE_2D, textTex);
      const text = paintText(stage, Math.round(page.w * ratio), Math.round(page.h * ratio), ratio);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, text);

      cancelAnimationFrame(raf);
      draw(performance.now()); // 크기가 바뀐 순간 빈 화면이 보이지 않게 바로 그림
    }

    const off = new AbortController();
    const listen = { passive: true, signal: off.signal };
    const resize = new ResizeObserver(layout);
    document.addEventListener("visibilitychange", play, listen);
    canvas.addEventListener("webglcontextlost", () => {
      ready = false;
      stage.classList.remove(styles.on); // 그림이 사라지면 원래 글자를 다시 보여 줌
    }, listen);

    if (!still) {
      const release = () => {
        want = 0;
      };
      window.addEventListener("pointermove", (event) => {
        mouse.x = event.clientX;
        mouse.y = event.clientY;
        if (power < 0.03) Object.assign(follow, mouse);
        want = 1;
        idle = 0;
        intro = 1;
        linger = LINGER;
      }, listen);
      document.documentElement.addEventListener("pointerleave", release, listen);
      window.addEventListener("pointercancel", release, listen);
      window.addEventListener("pointerup", (event) => event.pointerType !== "mouse" && release(), listen);
    }

    // 글꼴이 다 온 뒤에 글자를 그려야 모양이 맞음
    document.fonts.ready.then(() => {
      if (off.signal.aborted) return;
      ready = true;
      last = performance.now();
      stage.classList.toggle(styles.still, still);
      // 그림이 늦게 준비되어 글자가 이미 보이고 있으면 다시 숨기지 않음
      const seen = scrollY < innerHeight * 0.5 && Number(getComputedStyle(stage.querySelector("[data-glass]")!).opacity) > 0.05;
      if (!still && !seen) {
        age.fill(0);
        stage.classList.add(styles.enter);
      }
      layout();
      stage.classList.add(styles.on);
      resize.observe(stage);
      resize.observe(canvas);
    });

    return () => {
      off.abort();
      ready = false;
      stage.classList.remove(styles.still, styles.enter);
      cancelAnimationFrame(raf);
      resize.disconnect();
      stage.classList.remove(styles.on);
    };
  }, []);

  return (
    <div ref={stageRef} className={styles.stage}>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      {children}
    </div>
  );
}
