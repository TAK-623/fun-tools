import { $, esc, load, save } from "../../common/kit.js?v=__V__";
import { GOTHIC, saveImage, wrap } from "../../common/paper.js?v=__V__";
import { QUESTIONS } from "./data.js?v=__V__";

const KEY = "torisetsu";
const data = load(KEY, { name: "", answers: {} });
const app = $("#app");
const W = 1000;

function home() {
  const done = QUESTIONS.every((q) => data.answers[q.id] !== undefined);
  app.innerHTML = `<div class="card"><h2>あなたの説明書、なくしていませんか</h2><p>10の質問に答えると、家電についてくるような説明書ができます。家族や友だちに渡せば、取り扱いのまちがいがへるかもしれません。</p>
      <label>自分の呼び名<input type="text" id="name" maxlength="12" placeholder="名前" value="${esc(data.name)}"></label></div>
    <button class="primary wide" id="go">${done ? "答えなおす" : "はじめる"}</button>${done ? '<button class="wide" id="see">前に作った説明書を見る</button>' : ""}
    <p class="muted center">自分のことを答えるための道具です。答えは、どこにも送りません。</p>`;
  const keep = () => { data.name = $("#name").value.trim(); save(KEY, data); };
  $("#go").onclick = () => { keep(); data.answers = {}; ask(0); };
  if (done) $("#see").onclick = () => { keep(); show(); };
}
function ask(i) {
  const q = QUESTIONS[i];
  app.innerHTML = `<div class="progress"><i style="width:${(i / QUESTIONS.length) * 100}%"></i></div><p class="muted">${i + 1} / ${QUESTIONS.length}</p><h2 class="q">${q.q}</h2>
    <div class="options">${q.options.map((o, k) => `<button data-k="${k}">${o.t}</button>`).join("")}</div><button id="prev">← ${i ? "前の質問" : "最初の画面"}</button>`;
  app.querySelectorAll("[data-k]").forEach((b) => { b.onclick = () => { data.answers[q.id] = +b.dataset.k; save(KEY, data); i + 1 < QUESTIONS.length ? ask(i + 1) : show(); }; });
  $("#prev").onclick = () => (i ? ask(i - 1) : home());
  scrollTo(0, 0);
}
function show() {
  app.innerHTML = `<canvas id="paper" role="img" aria-label="取扱説明書"></canvas><div class="row"><button class="primary" id="save">画像で保存・送る</button><button id="back">答えなおす</button></div>`;
  draw($("#paper"), data);
  $("#save").onclick = () => saveImage($("#paper"), "自分の取扱説明書", "取扱説明書をお読みください");
  $("#back").onclick = home;
  scrollTo(0, 0);
}

/** 説明書を描く。中身の長さに合わせて、紙の高さが決まる */
export function draw(canvas, { name, answers }) {
  const a = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.options[answers[q.id]] ?? q.options[0]]));
  const who = name || "この人";
  let c = canvas.getContext("2d");
  const run = () => {
    let y = 0;
    const font = (px, w = 400) => { c.font = `${w} ${px}px ${GOTHIC}`; };
    const text = (s, x, px = 24, { w = 400, color = "#1d2329", width = W - 60 - x, lead = 1.55 } = {}) => { font(px, w); c.fillStyle = color; c.textAlign = "left"; c.textBaseline = "alphabetic"; for (const line of wrap(c, s, width)) { c.fillText(line, x, y + px); y += px * lead; } };
    const head = (no, s) => { y += 34; c.fillStyle = "#33475b"; c.fillRect(60, y, W - 120, 50); font(26, 700); c.fillStyle = "#fff"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(`${no}　${s}`, 80, y + 26); y += 68; };

    c.fillStyle = "#fdfdfb"; c.fillRect(0, 0, W, canvas.height);
    c.fillStyle = "#33475b"; c.fillRect(0, 0, W, 16);
    y = 54;
    text("取扱説明書", 60, 30, { w: 700, color: "#5b6b7a" });
    text(who, 60, 74, { w: 800, lead: 1.35 });
    const code = `型番　${"ABCDEFGH"[answers.boot ?? 0]}${"KLMNP"[answers.fuel ?? 0]}-${QUESTIONS.slice(2).map((q) => (answers[q.id] ?? 0) + 1).join("")}　／　保証書つき`;
    text(code, 60, 22, { color: "#5b6b7a" });
    y += 6; text(`このたびは${who}と知り合っていただき、まことにありがとうございます。ご使用の前に、この説明書をよくお読みのうえ、末永くお付き合いください。`, 60, 24);

    head(1, "安全上のご注意");
    for (const s of [a.focus.warn, a.place.warn2, "分解・改造はしないでください。無理に変えようとすると、かたくなります。"]) {
      const y0 = y;
      c.fillStyle = "#f5a623"; c.beginPath(); c.moveTo(92, y0 + 4); c.lineTo(116, y0 + 46); c.lineTo(68, y0 + 46); c.fill(); font(28, 800); c.fillStyle = "#1d2329"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("!", 92, y0 + 41);
      text(s, 140, 25); y = Math.max(y, y0 + 58) + 8;
    }

    head(2, "各部の名称");
    figure(c, y, a, font); y += 400;

    head(3, "基本の使い方");
    [["起動", a.boot.use], ["通信", a.net.use], ["特別機能", a.extra.use]].forEach(([k, s], i) => { const y0 = y; c.fillStyle = "#dfe7ee"; c.beginPath(); c.arc(84, y0 + 20, 22, 0, 7); c.fill(); font(24, 800); c.fillStyle = "#33475b"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(i + 1, 84, y0 + 21); text(k, 124, 25, { w: 700 }); text(s, 124, 24); y += 14; });

    head(4, "お手入れ");
    for (const s of [a.fuel.care, a.charge.care]) { text(`・${s}`, 70, 25); y += 6; }

    head(5, "故障かな？と思ったら");
    const table = (rows, split) => { for (const [k, v] of rows) { const y0 = y; if (k === "こんなとき") { c.fillStyle = "#dfe7ee"; c.fillRect(60, y0, W - 120, 54); } y += 10; const s = y; text(k, 78, 23, { w: 700, width: split - 30 }); const e1 = y; y = s; text(v, 78 + split, 23, { width: W - 160 - split }); y = Math.max(y, e1) + 8; c.strokeStyle = "#aab6c0"; c.lineWidth = 1.5; c.strokeRect(60, y0, W - 120, y - y0); c.beginPath(); c.moveTo(60 + split, y0); c.lineTo(60 + split, y); c.stroke(); } };
    table([["こんなとき", "お確かめください"], [a.hungry.sign, a.hungry.fix], [a.praise.sign, a.praise.fix], [a.angry.sign, a.angry.fix]], 270);

    head(6, "おもな仕様");
    table([["起動時間", a.boot.spec], ["使用燃料", a.fuel.spec], ["充電方法", a.charge.spec], ["使用環境", a.place.spec], ["通信方式", a.net.spec], ["特別機能", a.extra.spec], ["同じ製品", "世界に1つもありません"]], 270);

    head(7, "保証");
    text(`・保証期間は、出会った日から無期限です。\n・${who}は1点ものです。交換・返品はお受けできません。\n・動きが悪いときは、責めずに休ませてください。たいてい、翌朝には直っています。`, 70, 24);
    y += 26; text(`発行　自分　／　${new Date().getFullYear()}年${new Date().getMonth() + 1}月　第1版（予告なく変わることがあります）`, 60, 19, { color: "#5b6b7a" });
    return y + 46;
  };
  canvas.width = W; canvas.height = 3600;
  const height = Math.ceil(run());
  canvas.height = height; c = canvas.getContext("2d");
  run();
}

/** 人の形に、部品の名前を引き出し線で付ける */
function figure(c, y, a, font) {
  c.save(); c.translate(W / 2, y);
  c.fillStyle = "#eef2f5"; c.beginPath(); c.roundRect(-440, 0, 880, 384, 14); c.fill();
  c.strokeStyle = "#33475b"; c.lineWidth = 5; c.fillStyle = "#fff"; c.lineJoin = "round";
  c.beginPath(); c.roundRect(-26, 140, 52, 40, 8); c.fill();
  c.beginPath(); c.moveTo(-70, 372); c.lineTo(-78, 232); c.quadraticCurveTo(-76, 176, -26, 172); c.lineTo(26, 172); c.quadraticCurveTo(76, 176, 78, 232); c.lineTo(70, 372); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-46, 250); c.lineTo(-46, 372); c.moveTo(46, 250); c.lineTo(46, 372); c.stroke();
  c.beginPath(); c.ellipse(0, 88, 58, 66, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#33475b"; c.beginPath(); c.moveTo(-60, 82); c.quadraticCurveTo(-62, 14, 0, 14); c.quadraticCurveTo(62, 14, 60, 82); c.quadraticCurveTo(38, 52, 0, 54); c.quadraticCurveTo(-38, 52, -60, 82); c.fill();
  for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 22, 92, 5, 0, 7); c.fill(); }
  c.lineWidth = 4; c.beginPath(); c.arc(0, 108, 14, 0.3, Math.PI - 0.3); c.stroke();
  c.strokeRect(-20, 270, 40, 24); c.fillStyle = "#5fb37a"; c.fillRect(-16, 274, 22, 16);
  const parts = [[-52, 44, -150, 40, "頭脳", a.focus.t], [-60, 92, -150, 148, "ほめ言葉の入口", a.praise.t], [-60, 240, -150, 256, "気持ちタンク", a.angry.t], [12, 122, 150, 60, "燃料の入れ口", a.fuel.spec], [20, 282, 150, 172, "電池の残量計", a.charge.t], [44, 330, 150, 290, "特別機能", a.extra.t]];
  for (const [x, py, tx, ty, name, note] of parts) {
    c.strokeStyle = "#e07b2c"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, py); c.lineTo(tx, ty); c.stroke(); c.fillStyle = "#e07b2c"; c.beginPath(); c.arc(x, py, 5, 0, 7); c.fill();
    c.textAlign = tx < 0 ? "right" : "left"; c.textBaseline = "alphabetic";
    const lx = tx + (tx < 0 ? -10 : 10);
    font(23, 700); c.fillStyle = "#1d2329"; c.fillText(name, lx, ty + 4);
    font(18); c.fillStyle = "#5b6b7a"; wrap(c, note, 266).forEach((line, i) => c.fillText(line, lx, ty + 30 + i * 24));
  }
  c.restore();
}
home();
