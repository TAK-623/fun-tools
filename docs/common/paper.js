// 紙（canvas）に書く部品：縦書き、はんこ、保存と共有
import { toast } from "./ui.js?v=__V__";

export const MINCHO = '"Yu Mincho", YuMincho, "Hiragino Mincho ProN", "Noto Serif JP", "Noto Serif CJK JP", "MS PMincho", serif';
export const GOTHIC = '"Hiragino Sans", "Yu Gothic UI", "Yu Gothic", Meiryo, "Noto Sans CJK JP", sans-serif';

const TURN = "ー―−-〜～…‥「」『』（）()【】［］：＝→";
const SMALL = "ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ";

/** 縦に1行書く。(x, y) は1文字目のまん中の上。書いた長さを返す */
export function vertical(c, text, x, y, size, { font = MINCHO, weight = 600, pitch = 1.12, max = Infinity } = {}) {
  const chars = [...text];
  let step = size * pitch;
  let px = size;
  if (chars.length * step > max) { const k = max / (chars.length * step); step *= k; px *= Math.max(k, 0.55); }
  c.save();
  c.font = `${weight} ${px}px ${font}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  chars.forEach((ch, i) => {
    const cy = y + i * step + step / 2;
    if ("、。，．".includes(ch)) c.fillText(ch, x + px * 0.62, cy - px * 0.62);
    else if (SMALL.includes(ch)) c.fillText(ch, x + px * 0.1, cy - px * 0.1);
    else if (TURN.includes(ch) || /[A-Za-z]/.test(ch)) { c.save(); c.translate(x, cy); c.rotate(Math.PI / 2); c.fillText(ch, 0, 0); c.restore(); } else c.fillText(ch, x, cy);
  });
  c.restore();
  return chars.length * step;
}

/** 縦書きの文を、長さに合わせて行に分ける。なるべく言葉の切れ目（全角の空き）で折り、短すぎる行を残さない */
export function columns(text, count) {
  const out = [];
  for (const part of text.split("\n")) {
    let line = "";
    for (const phrase of part.split("　")) {
      const joined = line ? `${line}　${phrase}` : phrase;
      if ([...joined].length <= count) { line = joined; continue; }
      if (line) out.push(line);
      line = "";
      for (const ch of phrase) {
        if ([...line].length >= count && !"、。」』）ーぁぃぅぇぉっゃゅょァィゥェォッャュョ".includes(ch)) { out.push(line); line = ""; }
        line += ch;
      }
    }
    if ([...line].length < 4 && out.length && [...out.at(-1)].length > 8) { const p = [...out.pop()]; out.push(p.slice(0, -4).join("")); line = p.slice(-4).join("") + line; }
    out.push(line);
  }
  return out;
}

/** 横書きの文を、幅に合わせて行に分ける */
export function wrap(c, text, width) {
  const out = [];
  for (const part of text.split("\n")) {
    let line = "";
    for (const ch of part) {
      if (c.measureText(line + ch).width > width && !"、。」』）ー".includes(ch)) { out.push(line); line = ""; }
      line += ch;
    }
    out.push(line);
  }
  return out;
}

const D = "〇一二三四五六七八九";
export const kanji = (n) => (n < 10 ? D[n] : n < 20 ? `十${n % 10 ? D[n % 10] : ""}` : `${D[Math.floor(n / 10)]}十${n % 10 ? D[n % 10] : ""}`);
export const wareki = (d = new Date()) => `令和${d.getFullYear() === 2019 ? "元" : kanji(d.getFullYear() - 2018)}年${kanji(d.getMonth() + 1)}月${kanji(d.getDate())}日`;

/** 画像を保存する。スマホは共有の画面（「画像を保存」が選べる）、PC はファイルに保存 */
export async function saveImage(canvas, name, text = "") {
  const blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
  const file = new File([blob], `${name}.png`, { type: "image/png" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text }); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  toast("画像を保存しました");
}
