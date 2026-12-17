// 教員画面：「歩み」（12/17 先生と決めた見取りの値）
// 生徒ごとの評価ではなく、生徒の様子を見取る窓。観点は校訓の下に5つ
//   真理を求める：A 問いの豊かさ（はじめの自分の問いと比べて：解像度・広がり）／E 科学的に探究する力
//   価値を創造する：B（数えない。A・E を読むときの印＝1→大・マイナス→プラス）
//   土台：C 熱中（頼まれていないのに出た「？」）／D 粘り強さ（冬休み）
// 値の選び方（12/17）：AIの文（説・キーワード・計画案）、型どおりに入る文（打ち返し）、意味があいまいな値
//   （問いの数・遅れて提出・上限まで書いた）は使わない。必須の欄が空＝「そこまで来ていない」、任意の欄が空＝読まない
import { escapeHtml as esc, quest } from "./common.js";
import { maru, fmtDate } from "./l05.js";
import { r5Steps, r5AllDone } from "./r05.js";

const br = t => esc(String(t || "").trim()).replace(/\n/g, "<br>");
const txt = v => String(v || "").trim();
const lines = v => txt(v).split("\n").map(s => s.trim()).filter(Boolean);
// 「？」や空白の違いだけなら同じとみなす（第4回→第5回で直したか）
const norm = v => txt(v).replace(/[\s　]/g, "").replace(/[？?。．.]+$/, "");

// 進み具合の帯（どこまで来たか）
const STAGES = [["L01", "第1回"], ["R01", quest(1)], ["L02", "第2回"], ["R02", quest(2)], ["L03", "第3回"], ["R03", quest(3)],
  ["L04", "第4回"], ["R04", quest(4)], ["L05", "第5回"], ["R05", "冬休み"], ["L06", "第6回"]];
const stOf = n => !n ? "none" : n.submitted ? "done" : "work";
const note = (r, id) => r[id.toLowerCase()] || null;
const dat = (r, id) => note(r, id)?.data || {};

function strip(r) {
  return `<div class="ay-strip">${STAGES.map(([id, label]) => {
    if (id === "L06") return `<span class="ay-st future" title="1/18 にRQを書く">${label}<i>1/18</i></span>`;
    const s = stOf(note(r, id));
    return `<span class="ay-st ${s}">${esc(label)}<i>${s === "done" ? "✓" : s === "work" ? "途中" : "—"}</i></span>`;
  }).join("")}</div>`;
}

// 1つの節目。v が空なら、必須の欄なので「まだここまで来ていない」と出す
function node(r, id, when, body, { opt = false, workMsg = "途中（まだ書いていない）" } = {}) {
  const s = stOf(note(r, id));
  const empty = !body;
  const state = empty ? (opt ? "" : s === "none" ? `<span class="ay-not">まだここまで来ていない</span>` : `<span class="ay-not">${workMsg}</span>`) : "";
  if (empty && opt) return "";
  return `<li class="ay-node ${empty ? "empty" : ""}"><div class="ay-when">${when}</div><div class="ay-body">${body || state}</div></li>`;
}
const bChip = t => `<span class="ay-b">B ${t}</span>`;
const sameChip = (a, b) => !txt(b) ? "" : norm(a) === norm(b) ? `<span class="ay-same">第4回のまま</span>` : `<span class="ay-chg">第4回から直した</span>`;
const sec = (key, title, look, inner) => `
  <section class="ay-sec">
    <h4><em>${key}</em>${title}</h4>
    <p class="ay-look">${look}</p>
    ${inner}
  </section>`;

// 出発点（参照：説はAIの文から選んだもの）
function start(r) {
  const d = dat(r, "L01");
  if (!note(r, "L01")) return `<div class="recap ay-start"><div class="tc-row"><span>出発点</span><b>まだ第1回を開いていない</b></div></div>`;
  const entry = d.route === "B" ? `<div class="tc-row"><span>入口：テーマの例から選んだ</span><b>${br(d.theme) || "—"}</b></div>`
    : d.route === "C" ? `<div class="tc-row"><span>入口：やりたいことから</span><b>${br(d.yaritai) || "—"}</b></div>`
    : `<div class="tc-row"><span>3つの質問（時間が溶ける／語りだすと止まらない／モヤっとした）</span><b>${[d.odai1, d.odai2, d.odai3].map(txt).filter(Boolean).map(esc).join("／") || "—"}</b></div>`;
  return `<div class="recap ay-start">${entry}
    <div class="tc-row"><span>選んだ説（AIの文から選んだもの。出発点のテーマとして参照）</span><b>${br(d.setsu) || "—"}</b></div></div>`;
}

// A 問いの豊かさ
function secA(r) {
  const l2 = dat(r, "L02"), q3 = dat(r, "R03"), l4 = dat(r, "L04"), l5 = dat(r, "L05");
  const q3s = ["q1", "q2", "q3"].map(k => txt(q3[k])).filter(Boolean);
  const qs = Array.isArray(l4.qs) ? l4.qs : [];
  const stars = qs.filter(q => q.st);
  const grown = Array.isArray(l4.grown) ? l4.grown.map(g => txt(g.t)).filter(Boolean) : [];
  const kind = qs.find(q => norm(q.t) === norm(l4.toi))?.k;
  const l4body = txt(l4.toi) ? `<b class="ay-q">${esc(l4.toi)}</b>${kind ? ` <span class="mchip">${esc(kind)}</span>` : ""}
    ${stars.length || grown.length ? `<div class="ay-grow">
      ${stars.length ? `<div><small>★をつけた問い</small>${stars.map(q => `<p>★ ${esc(q.t)}${q.a ? ` <span class="hint">AI</span>` : ""}</p>`).join("")}</div>` : ""}
      ${grown.length ? `<div><small>育てた問い ${bChip("1→大")}</small>${grown.map(t => `<p>${esc(t)}</p>`).join("")}</div>` : ""}
    </div>` : ""}` : "";
  const old = txt(l4.sudeni) || txt(l4.yotei) || txt(l4.anzen)
    ? `<p class="hint">※ 第4回は旧版（計画つき）で提出。問いを育てる画面を通っていない可能性あり</p>` : "";
  return sec("A", "問いの移り変わり（真理を求める）",
    "見るところ：はじめの問いと比べて、<b>解像度</b>（だれ・どこ・いつ・どれくらい・専門の言葉・「なに」→「なぜ・しくみ」）と、<b>広がり</b>（問いに出てくる人が 自分→身近な人→社会）",
    `<ol class="ay-line">
      ${node(r, "L02", `第2回<small>友だち・記事のあと／最初に自分で書いた問い</small>`, txt(l2.q1) ? `<b class="ay-q">${esc(l2.q1)}</b>` : "")}
      ${node(r, "R03", `${quest(3)}<small>論文を読んだあと</small>`, q3s.length ? q3s.map((q, i) => `<b class="ay-q ${i ? "sub" : ""}">${esc(q)}</b>`).join("") : "")}
      ${node(r, "L04", `第4回<small>問いを出し、育てたあと（AIとの壁打ちを含む）</small>`, l4body + old)}
      ${node(r, "L05", `第5回<small>計画を立てたあと</small>`, txt(l5.toi) ? `<b class="ay-q">${esc(l5.toi)}</b> ${sameChip(l4.toi, l5.toi)}` : "")}
      <li class="ay-node future"><div class="ay-when">第6回<small>1/18</small></div><div class="ay-body"><span class="ay-not">RQ 第1版はこれから</span></div></li>
    </ol>`);
}

// E 予想と確かめ方
function secE(r) {
  const l1 = dat(r, "L01"), q1 = dat(r, "R01"), l4 = dat(r, "L04"), l5 = dat(r, "L05"), w = dat(r, "R05");
  const ippo = note(r, "R01")
    ? (q1.did === "まだ" ? `<span class="ay-not">一歩はまだ</span>` : txt(q1.kanji) ? `<span class="ay-lab">一歩をやって感じたこと ${bChip("マイナス→プラス")}</span>${br(q1.kanji)}` : "")
    : "";
  const winter = txt(w.hikaku) || txt(w.zure)
    ? `${txt(w.hikaku) ? `<span class="ay-lab">予想と比べると ${bChip("マイナス→プラス")}</span><b>${esc(w.hikaku)}</b>` : ""}${txt(w.zure) ? `<span class="ay-lab">なぜそう言える？</span>${br(w.zure)}` : ""}`
    : "";
  return sec("E", "予想と確かめ方（真理を求める）",
    "見るところ：予想が<b>確かめられる形</b>になったか／<b>結果から考えた</b>か／途中で<b>考えを改めた</b>か",
    `<ol class="ay-line">
      ${node(r, "L01", `第1回<small>はじめの予想</small>`, txt(l1.yosou) ? br(l1.yosou) : "")}
      ${node(r, "R01", `${quest(1)}<small>一歩をやったあと</small>`, ippo)}
      ${node(r, "L04", `第4回<small>選んだ問いの予想・仮説</small>`, txt(l4.yosou) ? br(l4.yosou) : "")}
      ${node(r, "L05", `第5回<small>計画</small>`, txt(l5.kuraberu) || txt(l5.yosou)
        ? `${txt(l5.yosou) ? `<span class="ay-lab">予想・仮説 ${sameChip(l4.yosou, l5.yosou)}</span>${br(l5.yosou)}` : ""}${txt(l5.kuraberu) ? `<span class="ay-lab">どうなれば当たり${l5.houhou ? `（${esc(l5.houhou === "その他" ? l5.houhouEtc || "その他" : l5.houhou)}）` : ""}</span>${br(l5.kuraberu)}` : ""}`
        : "")}
      ${node(r, "R05", `冬休み<small>やってみたあと</small>`, winter, { workMsg: "やってみている途中（まとめはまだ）" })}
    </ol>`);
}

// D 粘り強さ（冬休み）
function secD(r) {
  const p = dat(r, "L05"), n = note(r, "R05"), d = n?.data || {};
  let body;
  if (!note(r, "L05")?.submitted) body = `<span class="ay-not">第5回（計画）がまだなので、冬休みはこれから</span>`;
  else if (!n) body = `<span class="ay-not">冬休みの記録はまだ開いていない</span>`;
  else {
    const st = r5Steps(p, d), at = Math.max(1, Number(d.at) || 1), all = r5AllDone(p, d), delay = Number(d.delay) || 0;
    const changed = st.filter(s => s.changed).length;
    const head = all ? `<b>全部やった</b>（全${st.length}）` : at === 1 ? `<b>①の前</b>（全${st.length}）` : `<b>${maru(at - 2)}までやった</b>・いま${maru(at - 1)}（全${st.length}）`;
    const tags = [
      delay ? `<span class="mchip zero">「まだ」${delay}回</span>` : "",
      delay && all ? `<span class="mchip">延ばしても最後までやった</span>` : "",
      changed ? `<span class="mchip">やることを${changed}つ直した ${bChip("マイナス→プラス")}</span>` : "",
      txt(d.kabe) ? `<span class="mchip zero">壁：${esc(d.kabe)}</span>` : ""
    ].filter(Boolean).join(" ");
    const list = st.map((s, i) => {
      const k = i + 1, done = k < at;
      return `<li class="${done ? "done" : k === at ? "now" : ""}"><div>${maru(i)} ${esc(s.t)}${s.changed ? `<small>第5回では：${esc(s.orig)}</small>` : ""}</div><span>${done ? `✓ ${esc(fmtDate(d[`t${k}`]) || "")}` : k === at && !all ? "いま" : ""}</span></li>`;
    }).join("");
    body = `<p class="ay-dhead">${head} ${tags}</p><ul class="ay-steps">${list}</ul>`;
  }
  return sec("D", "粘り強さ（土台）", "見るところ：止まったところ・延ばしたあとに立て直したか", `<div class="ay-box">${body}</div>`);
}

// C 頼まれていないのに出た「？」（任意の欄だけ。空でも「やらなかった」とは限らない）
function secC(r) {
  const l2 = dat(r, "L02"), q3 = dat(r, "R03"), q4 = dat(r, "R04"), w = dat(r, "R05");
  const rows = [
    ["第2回", "気になったこと②③", ["q2", "q3"].map(k => txt(l2[k])).filter(Boolean), note(r, "L02")],
    [quest(3), "論文②③を読みながら気になったこと", [...lines(q3.mada2), ...lines(q3.mada3)], note(r, "R03")],
    [quest(4), "人に聞いて気になったこと", lines(q4.kini), note(r, "R04")],
    ["冬休み", "やってみて気になったこと", lines(w.kini), note(r, "R05"), r5AllDone(dat(r, "L05"), w) ? "" : "まとめはまだ（やることを全部やると書ける）"]
  ];
  return sec("C", "頼まれていないのに出た「？」（熱中・土台）",
    "どれも任意の欄。回ごとの数の変化を見る（空でも「やらなかった」とは限らない）",
    `<table class="ay-c">${rows.map(([when, what, xs, n, notYet]) => { const ok = n && !(notYet && !xs.length); return `<tr>
      <th>${esc(when)}<small>${esc(what)}</small></th>
      <td class="n">${ok ? `<span class="mchip ${xs.length ? "" : "zero"}">${xs.length}</span>` : `<span class="hint">—</span>`}</td>
      <td>${xs.map(esc).join("<br>") || (ok ? "" : `<span class="hint">${n ? esc(notYet) : "まだここまで来ていない"}</span>`)}</td></tr>`; }).join("")}</table>`);
}

export function ayumiHtml(r) {
  return `<div class="ayumi">
    ${strip(r)}
    <p class="ay-legend">評価ではなく、様子を見取るための窓です。<span class="ay-b">B</span> は「価値を創造する」の読みどころ（1→大・マイナス→プラス）の目安。</p>
    ${start(r)}
    ${secA(r)}
    ${secE(r)}
    ${secD(r)}
    ${secC(r)}
  </div>`;
}
