import { $, esc, load, pick, save, shareText, toast } from "../../common/kit.js?v=__V__";
import { fill, object, past } from "../../common/words.js?v=__V__";
import { SAMPLES, SCRIPTS } from "./scripts.js?v=__V__";

const KEY = "jikkyo";
const data = load(KEY, { name: "", type: "baseball" });
const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
if (!SPEEDS.includes(data.speed)) data.speed = 1;
const app = $("#app");
let playing = 0, crowd;

export function script(type, did, name) {
  const v = { P: past(did), O: object(did) || "例の件", N: name || "この人" };
  return SCRIPTS[type].phases.map((list) => { const [who, text] = pick(list).split("|"); return { who, text: fill(text, v) }; });
}

/** 速さを選ぶボタン。実況の途中で変えると、次のせりふから効く */
const speedBar = () => `<div class="speeds" role="group" aria-label="実況の速さ"><span>速さ</span>${SPEEDS.map((v) => `<button data-v="${v}">${v}倍</button>`).join("")}</div>`;
function bindSpeed() {
  const buttons = app.querySelectorAll("[data-v]");
  const show = () => buttons.forEach((b) => { const on = Number(b.dataset.v) === data.speed; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  buttons.forEach((b) => { b.onclick = () => { data.speed = Number(b.dataset.v); save(KEY, data); show(); }; });
  show();
}

function home(did = "") {
  halt();
  app.innerHTML = `<div class="card"><label>したこと<input type="text" id="did" maxlength="30" placeholder="皿を洗った" value="${esc(did)}"></label>
      <div class="wrap">${SAMPLES.map((s) => `<button class="chip">${s}</button>`).join("")}</div>
      <label>やった人（なくてもよい）<input type="text" id="name" maxlength="12" placeholder="お父さん" value="${esc(data.name)}"></label></div>
    <div class="types">${Object.entries(SCRIPTS).map(([id, s]) => `<button data-t="${id}" class="${id === data.type ? "on" : ""}">${s.name}</button>`).join("")}</div>
    ${speedBar()}
    <button class="primary wide" id="go">実況スタート</button>
    <p class="muted center">入力した内容は、どこにも送りません。声は端末の読み上げ機能を使います。右上の🔊で音を消せます。</p>`;
  app.querySelectorAll(".chip").forEach((b) => { b.onclick = () => { $("#did").value = b.textContent; }; });
  app.querySelectorAll("[data-t]").forEach((b) => { b.onclick = () => { data.type = b.dataset.t; app.querySelectorAll("[data-t]").forEach((o) => o.classList.toggle("on", o === b)); }; });
  bindSpeed();
  $("#go").onclick = () => {
    const text = $("#did").value.trim();
    if (!text) { toast("したことを入れてください"); $("#did").focus(); return; }
    data.name = $("#name").value.trim();
    save(KEY, data);
    play(text);
  };
}

async function play(did) {
  halt();
  const id = playing;
  const s = SCRIPTS[data.type];
  const lines = script(data.type, did, data.name);
  app.innerHTML = `<div class="stage ${data.type}"><p class="place">● LIVE　${s.open}</p><div class="lights"></div><p id="did">${esc(past(did))}</p></div>${speedBar()}<div id="lines" aria-live="polite"></div>
    <div class="row after"><button class="primary" id="again">もう一度（別の実況）</button><button id="back">ほかのことを実況</button></div><div class="row after"><button id="share">文を共有</button><a class="button" id="award" href="../shojo/#${new URLSearchParams({ did, name: data.name })}">賞状をもらう</a></div>`;
  bindSpeed();
  $("#again").onclick = () => play(did);
  $("#back").onclick = () => home(did);
  $("#share").onclick = () => shareText(`【人生の実況中継】\n${lines.map((l) => `${s[l.who]}「${l.text}」`).join("\n")}\nhttps://tak-623.github.io/fun-tools/jikkyo/`);
  startCrowd();
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const el = document.createElement("div");
    const peak = i === (s === SCRIPTS.news || s === SCRIPTS.shogi ? 3 : s === SCRIPTS.baseball ? 3 : 4);
    el.className = `line ${l.who} ${peak ? "peak" : ""}`;
    el.innerHTML = `<b>${s[l.who]}</b><p>${esc(l.text)}</p>`;
    $("#lines").append(el);
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    cheer(peak ? 1 : i > 3 ? 0.45 : 0.18);
    await speak(l, peak, id);
    if (id !== playing) return;
  }
  cheer(0.05);
  setTimeout(() => { if (id === playing) stopCrowd(); }, 1500);
}

// ---- 声 ----
const soundOn = () => $("#sound").textContent !== "🔇";
const voices = () => (window.speechSynthesis?.getVoices() || []).filter((v) => v.lang.replace("_", "-").startsWith("ja"));
function speak(l, peak, id) {
  const { speed } = data;
  const wait = (900 + l.text.length * 105) / speed;
  return new Promise((resolve) => {
    const list = voices();
    let over = false;
    const end = () => { if (!over) { over = true; resolve(); } };
    if (!soundOn() || !list.length) { setTimeout(end, Math.min(wait, 5200 / speed)); return; }
    const u = new SpeechSynthesisUtterance(l.text.replaceAll("　", "、"));
    u.lang = "ja-JP";
    u.voice = list[l.who === "b" && list.length > 1 ? 1 : 0];
    const calm = data.type === "shogi" || data.type === "news";
    u.rate = (l.who === "b" ? 1 : peak ? 1.45 : calm ? 1.05 : 1.25) * speed;
    u.pitch = l.who === "b" ? 0.75 : peak ? 1.35 : 1.05;
    u.onend = u.onerror = () => setTimeout(end, 180 / speed);
    speechSynthesis.speak(u);
    // 読み上げが終わりを知らせない端末でも、先へ進めるようにする
    const guard = setInterval(() => { if (over || id !== playing) { clearInterval(guard); end(); } }, 200);
    setTimeout(end, wait * 2.2);
  });
}

// ---- 歓声（雑音から作る） ----
let ctx;
function startCrowd() {
  if (!soundOn()) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const d = buffer.getChannelData(0);
    let v = 0;
    for (let i = 0; i < d.length; i++) { v = v * 0.86 + (Math.random() * 2 - 1) * 0.14; d[i] = v * 2.4 * (0.75 + 0.25 * Math.sin(i / 2600)); }
    const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
    const band = ctx.createBiquadFilter(); band.type = "bandpass"; band.frequency.value = 900; band.Q.value = 0.6;
    const gain = ctx.createGain(); gain.gain.value = 0.0001;
    src.connect(band).connect(gain).connect(ctx.destination);
    src.start();
    crowd = { src, gain };
  } catch { crowd = null; }
}
function cheer(v) {
  if (!crowd) return;
  const quiet = data.type === "shogi" || data.type === "news" ? 0.12 : 1;
  crowd.gain.gain.linearRampToValueAtTime(Math.max(0.0001, v * 0.22 * quiet), ctx.currentTime + 0.5);
}
function stopCrowd() { try { crowd?.src.stop(); } catch { /* もう止まっている */ } crowd = null; }
function halt() { playing += 1; window.speechSynthesis?.cancel(); stopCrowd(); }
const old = $("#sound").onclick;
$("#sound").onclick = () => { old(); if (!soundOn()) { window.speechSynthesis?.cancel(); stopCrowd(); } };
addEventListener("pagehide", halt);
window.speechSynthesis?.getVoices(); // 声の一覧は、1回目の呼び出しのあとに読みこまれる
home();
