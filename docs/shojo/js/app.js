import { $, ask, esc, load, pick, save, toast } from "../../common/kit.js?v=__V__";
import { MINCHO, columns, saveImage, vertical, wareki } from "../../common/paper.js?v=__V__";
import { fill, past } from "../../common/words.js?v=__V__";
import { AWARDS, ISSUER, SAMPLES } from "./awards.js?v=__V__";

const KEY = "shojo";
const data = load(KEY, { name: "", wall: [] });
const app = $("#app");
const W = 1200, H = 850;

/** 賞状を描く */
export function draw(canvas, award, scale = 1) {
  canvas.width = W * scale; canvas.height = H * scale;
  const c = canvas.getContext("2d");
  c.scale(scale, scale);
  const paper = c.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 760);
  paper.addColorStop(0, "#fffdf4"); paper.addColorStop(1, "#f3e6c4");
  c.fillStyle = paper; c.fillRect(0, 0, W, H);
  frame(c);
  const a = AWARDS[award.no];
  const top = 150, tall = 590;
  c.fillStyle = "#1c1712";
  let x = 1035;
  const n = [...a.title].length;
  vertical(c, a.title, x, top - 12 + (tall - n * 122) / 2 * 0.5, 88, { weight: 700, pitch: n > 4 ? 1.12 : 1.42 });
  x -= 98;
  vertical(c, a.prize, x, top + 10, 34, { weight: 600, max: tall - 20 });
  x -= 74;
  const name = `${award.name || "あなた"}　殿`;
  vertical(c, name, x, top + 120, 54, { weight: 700, pitch: 1.18, max: tall - 130 });
  x -= 80;
  // 本文。行の数に合わせて字の大きさを決める
  let size = 34, lines;
  for (; size > 20; size -= 1) {
    lines = columns(fill(a.body, { P: award.did }), Math.floor(tall / (size * 1.12)));
    if (lines.length * size * 1.62 <= x - 335) break;
  }
  for (const line of lines) { vertical(c, line, x, top, size, { weight: 500, max: tall + size }); x -= size * 1.62; }
  vertical(c, award.date, 268, top, 27, { weight: 500 });
  const len = vertical(c, ISSUER, 196, top + 20, 31, { weight: 600 });
  stamp(c, 196, top + 20 + len + 58);
}

function frame(c) {
  const gold = c.createLinearGradient(0, 0, W, H);
  ["#b8892b", "#f3dc8e", "#b8892b", "#f3dc8e", "#a87a22"].forEach((v, i) => gold.addColorStop(i / 4, v));
  c.strokeStyle = gold;
  c.lineWidth = 16; c.strokeRect(38, 38, W - 76, H - 76);
  c.lineWidth = 3; c.strokeRect(58, 58, W - 116, H - 116); c.strokeRect(66, 66, W - 132, H - 132);
  for (const [x, y, r] of [[66, 66, 0], [W - 66, 66, 1], [W - 66, H - 66, 2], [66, H - 66, 3]]) { // 四すみの唐草
    c.save(); c.translate(x, y); c.rotate((r * Math.PI) / 2); c.lineWidth = 4;
    for (const s of [1, 0.68, 0.4]) { c.beginPath(); c.moveTo(8, 92 * s); c.bezierCurveTo(10, 30 * s, 30 * s, 10, 92 * s, 8); c.stroke(); }
    for (const [px, py] of [[92, 12], [12, 92], [52, 30], [30, 52]]) { c.fillStyle = gold; c.beginPath(); c.arc(px, py, 6, 0, 7); c.fill(); }
    c.restore();
  }
  // 上のかざり：お茶わんと、のびる湯気（鳳凰のかわり）
  c.save(); c.translate(W / 2, 98); c.fillStyle = gold; c.lineWidth = 4;
  c.beginPath(); c.arc(0, 0, 30, 0, Math.PI); c.fill(); c.fillRect(-12, 28, 24, 7);
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 46, 14); c.bezierCurveTo(s * 100, -26, s * 130, 34, s * 190, 0); c.stroke(); c.beginPath(); c.moveTo(s * 50, 24); c.bezierCurveTo(s * 100, 0, s * 120, 40, s * 160, 20); c.stroke(); }
  c.restore();
}
/** はんこ。実在の印に見えないよう、「どうでもいい」と彫ってある */
function stamp(c, x, y) {
  c.save(); c.translate(x, y); c.rotate(-0.04); c.globalAlpha = 0.86;
  c.strokeStyle = c.fillStyle = "#c5281c"; c.lineWidth = 5;
  c.beginPath(); c.roundRect(-44, -44, 88, 88, 8); c.stroke();
  c.font = `700 25px ${MINCHO}`; c.textAlign = "center"; c.textBaseline = "middle";
  [["ど", "う", "で"], ["も", "い", "い"], ["之", "印", "。"]].forEach((col, i) => col.forEach((ch, k) => c.fillText(ch, 27 - i * 27, -26 + k * 26)));
  c.restore();
}

function home(first) {
  const did = first?.did ?? "";
  app.innerHTML = `<div class="card"><label>したこと<input type="text" id="did" maxlength="26" placeholder="二度寝をがまんした" value="${esc(did)}"></label>
      <div class="wrap">${SAMPLES.map((s) => `<button class="chip">${s}</button>`).join("")}</div>
      <label>受け取る人<input type="text" id="name" maxlength="12" placeholder="名前" value="${esc(first?.name ?? data.name)}"></label></div>
    <button class="primary wide" id="go">賞状を授与する</button>
    <p class="muted center">入力した内容は、どこにも送りません。</p>
    <h2 class="sub">かべ（${data.wall.length}枚）</h2><div class="wall">${data.wall.length ? "" : '<p class="muted">もらった賞状を、ここに飾れます。</p>'}</div>`;
  app.querySelectorAll(".chip").forEach((b) => { b.onclick = () => { $("#did").value = b.textContent; }; });
  $("#go").onclick = () => {
    const text = past($("#did").value);
    if (!text) { toast("したことを入れてください"); $("#did").focus(); return; }
    data.name = $("#name").value.trim(); save(KEY, data);
    give({ no: Math.floor(Math.random() * AWARDS.length), did: text, name: data.name, date: wareki() });
  };
  data.wall.forEach((award, i) => {
    const el = document.createElement("canvas");
    draw(el, award, 0.28);
    el.title = award.did;
    el.onclick = () => give(award, i);
    $(".wall").append(el);
  });
}

function give(award, hung = -1) {
  app.innerHTML = `<canvas id="paper" role="img" aria-label="賞状"></canvas>
    <div class="row"><button class="primary" id="save">画像で保存・送る</button><button id="hang">${hung < 0 ? "かべに飾る" : "かべから外す"}</button></div>
    <div class="row"><button id="other">別の文面にする</button><button id="back">もどる</button></div>`;
  draw($("#paper"), award);
  $("#save").onclick = () => saveImage($("#paper"), "どうでもいい賞状", "賞状をいただきました");
  $("#hang").onclick = () => { if (hung < 0) data.wall = [award, ...data.wall].slice(0, 30); else data.wall.splice(hung, 1); save(KEY, data); home(); };
  $("#other").onclick = () => give({ ...award, no: pick([...AWARDS.keys()].filter((k) => k !== award.no)) }, hung < 0 ? -1 : hung);
  $("#back").onclick = () => home();
  scrollTo(0, 0);
}

// 「人生の実況中継」から来たときは、したことを受け取る（# のうしろなので、サーバーには送られない）
const from = new URLSearchParams(location.hash.slice(1));
home(from.get("did") ? { did: from.get("did").slice(0, 26), name: (from.get("name") || data.name).slice(0, 12) } : undefined);
if (location.hash) history.replaceState(null, "", location.pathname);
