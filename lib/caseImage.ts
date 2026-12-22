import fs from "node:fs";
import path from "node:path";

export type CaseImage = { src: string; width: number; height: number };

/**
 * public/cases 폴더에 PNG가 있으면 주소와 크기를 돌려주고, 없으면 null을 돌려줘요.
 * → 파일을 폴더에 넣기만 하면 회색 자리가 실제 화면으로 바뀌어요 (코드는 안 고쳐도 됨).
 * 서버에서만 실행돼요 (빌드할 때 한 번).
 */
export function getCaseImage(file: string): CaseImage | null {
  const fullPath = path.join(process.cwd(), "public", "cases", file);
  let fd: number;
  try {
    fd = fs.openSync(fullPath, "r");
  } catch {
    return null; // 파일이 아직 없음
  }
  try {
    // PNG 파일 머리말: 16–19번째 바이트가 가로, 20–23번째 바이트가 세로 픽셀
    const head = Buffer.alloc(24);
    const read = fs.readSync(fd, head, 0, 24, 0);
    const isPng = read === 24 && head.toString("latin1", 1, 4) === "PNG";
    if (isPng) return { src: `/cases/${file}`, width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
    // GIF 파일 머리말: 6–7번째 바이트가 가로, 8–9번째 바이트가 세로 (작은 쪽부터)
    const isGif = read >= 10 && head.toString("latin1", 0, 4) === "GIF8";
    if (isGif) return { src: `/cases/${file}`, width: head.readUInt16LE(6), height: head.readUInt16LE(8) };
    return null;
  } finally {
    fs.closeSync(fd);
  }
}
