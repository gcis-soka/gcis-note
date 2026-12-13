// ステージ10：冬休み（第5回 12/14 → 第6回 1/18）計画を実行して、記録する
// 12/9 先生と相談（L05.md）：共通の中間提出はしない。一歩の日にカレンダーが知らせる → アプリを開く。本当の締切は 1/18 のはじめの班
// 12/12 先生と相談（作り直し）：
//   ・2枚に分ける。1枚目「やってみる」（冬休み中に何度も開く）／2枚目「まとめる」（全部やったら1回）。結果の入力と考察を同じ画面にしない
//   ・記録はやること1つごと：やった日（右上で選ぶ）＋結果のメモ1枠。やったことは「やることの名前」がそのまま記録になる
//   ・やってみて次のやることが変わってもよい：この先のやることは ✎ でその場で直せる（第5回の計画はそのまま。直した文は kae に）
//   ・やることが全部「やった」になったら2枚目へ（宿題として自然。日付で先へ進める形は、必要になったら作り直す）
//   ・コツは調べ方の札の横に。①が終わるまでは開いておく。AIへの相談は閉じずに1枚目の下に
// data：at（いまのやること。1＝①。数がやることの数を超えたら全部やった）・t1〜t10（やった日）・m1〜m10（結果のメモ）
//       ・next（いまのやることの予定を「まだ」で決め直した日。空なら第5回の目安）・mode（""／mada）・delay（まだ の回数）
//       ・kae（直したやることの文 { "3": "…" }）・kaeN・kaeText（直している途中）・kabe（壁：AIに相談）
//       ・hikaku（予想と比べると？）・zure（なぜそう言える？）・kini（気になったこと）
//       ・前の版の yatta・wakatta・zenbu・asked は使わない（残っていても動く）
import { WINTER_START, WINTER_END, fmtDate, todayStr, calendarUrl, calendarTitle, houhouText, TIPS, ATARI, planSteps, maru } from "./l05.js";

const KABE = ["計画が大きすぎた", "相手がつかまらない・答えてくれない", "何から始めるか分からない", "やる気が出ない"];
export const HIKAKU = ["当たり", "一部当たり", "外れ", "まだ分からない"];
const MEMO_PH = "結果のメモ：分かったこと・気づいたこと・次にやりたいこと・感想など\n（例）3人中2人が「試合の日はすぐ眠れた」と言った。意外だったのは…";
const tail = s => String(s || "").trim().replace(/[。．.、,，！!\s　]+$/u, "");
const validNext = (s, min) => /^\d{4}-\d{2}-\d{2}$/.test(s) && s >= min && s <= WINTER_END;
const md = s => fmtDate(s).replace(/（.）$/, ""); // 12/27
let memoErr = 0; // 「やった」をメモなしで押したやること（その場だけの表示）

// やることの順番（第5回）＋冬休みに直した文。やることがない古い計画は、1つだけの「計画をやってみる」
export function r5Steps(L5, d) {
  const base = planSteps(L5), steps = base.length ? base : [{ t: "計画をやってみる", d: String(L5?.ippo || "") }];
  const kae = (d && typeof d.kae === "object" && d.kae) || {};
  return steps.map((s, i) => {
    const k = String(kae[i + 1] ?? "").trim();
    return { ...s, t: k || s.t, orig: s.t, changed: !!k };
  });
}
const stepsOf = c => r5Steps(c.prev("L05"), c.d);
const atOf = c => Math.max(1, Number(c.d.at) || 1);
export const r5AllDone = (L5, d) => Math.max(1, Number(d?.at) || 1) > r5Steps(L5, d).length;
const allDone = c => r5AllDone(c.prev("L05"), c.d);
const br = (esc, t) => esc(String(t || "").trim()).replace(/\n/g, "<br>");

function promptKabe(c) {
  const L5 = c.prev("L05"), steps = stepsOf(c), at = atOf(c);
  const done = steps.slice(0, at - 1).map((s, i) => `${maru(i)}${s.t}${c.v(`m${i + 1}`) ? `（${tail(c.v(`m${i + 1}`)).replace(/\s+/g, " ").slice(0, 60)}）` : ""}`);
  return "私は高校1年生です。冬休みに、探究の計画を進めていますが、壁に当たっています。\n" +
    `問い：${tail(L5.toi) || "（問い）"}\n予想・仮説：${tail(L5.yosou) || "（予想・仮説）"}\n` +
    `計画：調べ方「${houhouText(L5) || "未定"}」／${ATARI}「${tail(L5.kuraberu) || "未定"}」\n` +
    `やることの順番：${steps.map((x, i) => `${maru(i)}${x.t}`).join("／")}（いまは${maru(Math.min(at, steps.length) - 1)}）\n` +
    (done.length ? `ここまでやったこと：${done.join("／")}\n` : "") +
    `困っていること：${c.v("kabe") || "（困っていること）"}\n` +
    "次の順で、1回に1つずつ進めてください。\n" +
    "1. 困っていることについて、1つだけ質問して、くわしく聞いてください。\n" +
    "2. 予想・仮説を確かめるという目的は変えずに、1日でできるくらいの小さな一歩を2つ出してください。\n" +
    "3. 私が選んだら、いつやるかを聞いてください（1月17日まで）。\n" +
    "決まり：返事は短く。計画を全部作り直さない。決めるのは私。危ないことや、人に迷惑をかけることは勧めない。";
}

// いちばん上：問い・予想・当たり（調べ方・だれには出さない。12/12 先生）。1枚目だけ、調べ方の札とコツ
function headHtml(c, { tips = false } = {}) {
  const { esc } = c, L5 = c.prev("L05"), h = houhouText(L5), t = TIPS[L5.houhou];
  const row = (label, v) => `<span class="r5-hl">${label}</span><span>${String(v || "").trim() ? esc(tail(v)) : "—"}</span>`;
  return `
    <div class="r5-head">
      <p class="r5-toi">${esc(String(L5.toi || "").trim() || "（確かめる問い）")}</p>
      <div class="r5-hg">${row("予想・仮説", L5.yosou)}${row(ATARI, L5.kuraberu)}</div>
      ${tips && h ? (t
        ? `<details class="r5-tips" ${atOf(c) === 1 ? "open" : ""}><summary><span class="r5-tag">${esc(h)}</span><span class="r5-tipsl">はじめての人へ：コツ</span></summary><ul>${t.map(x => `<li>${esc(x)}</li>`).join("")}</ul></details>`
        : `<p class="r5-meta"><span class="r5-tag">${esc(h)}</span></p>`) : ""}
    </div>`;
}

function calA(c, date, title) {
  const u = calendarUrl(date, calendarTitle(c.prev("L05"), title));
  return `<a class="r5-cal" data-cal target="_blank" rel="noopener" href="${c.esc(u)}" ${u ? "" : "hidden"}>カレンダーに入れる ↗</a>`;
}
const dateIn = (key, val, min, max, label) =>
  `<input type="date" class="r5-date" data-key="${key}" value="${val}" min="${min}" max="${max}" aria-label="${label}">`;

function doneRow(c, s, n, last) {
  const { esc } = c, memo = c.v(`m${n}`), first = memo.split("\n").find(x => x.trim()) || "";
  return `
    <li class="r5-st done">
      <span class="r5-dot" aria-hidden="true">✓</span>
      <details class="r5-body">
        <summary>
          <span class="r5-row"><span class="r5-t">${esc(s.t)}</span><span class="r5-d">${md(c.v(`t${n}`))}</span></span>
          <span class="r5-memo">${first ? esc(first) : "（メモなし）"}</span>
        </summary>
        <div class="r5-edit">
          <div class="r5-row"><span class="hint">書き足す・直す</span>${dateIn(`t${n}`, esc(c.v(`t${n}`)), WINTER_START, todayStr(), "やった日")}</div>
          <textarea data-key="m${n}" rows="3" placeholder="${esc(MEMO_PH)}">${esc(c.d[`m${n}`] || "")}</textarea>
          ${last ? `<button type="button" class="link small" data-undo="${n}">まだ終わっていなかった（もどす）</button>` : ""}
        </div>
      </details>
    </li>`;
}

function curRow(c, s, n) {
  const { esc, d } = c, today = todayStr(), mada = d.mode === "mada";
  const plan = c.v("next") || s.d;
  const nextOk = validNext(c.v("next"), today);
  return `
    <li class="r5-st now">
      <span class="r5-dot" aria-hidden="true">${n}</span>
      <div class="r5-body r5-card">
        <div class="r5-row"><b class="r5-t">${esc(s.t)}</b>${dateIn(`t${n}`, esc(c.v(`t${n}`) || today), WINTER_START, today, "やった日")}</div>
        ${plan && !mada ? `<p class="r5-plan">予定 ${fmtDate(plan)}　${calA(c, plan, s.t)}</p>` : ""}
        <textarea data-key="m${n}" rows="3" placeholder="${esc(MEMO_PH)}">${esc(d[`m${n}`] || "")}</textarea>
        <p class="r5-err" data-memo-err ${memoErr === n ? "" : "hidden"}>結果のメモを書いてから「やった」を押そう（ひとことでもOK）</p>
        ${mada ? `
        <div class="r5-mada">
          <span><b>いつやる？</b>（1/17まで）</span>${dateIn("next", esc(c.v("next")), today, WINTER_END, "次にやる日")}
          ${calA(c, nextOk ? c.v("next") : "", s.t)}
          <button type="button" class="btn primary small" data-mode-close data-need-date ${nextOk ? "" : "disabled"}>決めた</button>
        </div>` : ""}
        <div class="r5-act">
          ${mada ? "" : `<button type="button" class="link small" data-did="mada">まだやれていない</button>`}
          <button type="button" class="btn primary small" data-did="yatta">やった ✓</button>
        </div>
      </div>
    </li>`;
}

function laterRow(c, s, n) {
  const { esc, d } = c;
  if (Number(d.kaeN) === n) return `
    <li class="r5-st later">
      <span class="r5-dot" aria-hidden="true">${n}</span>
      <div class="r5-body r5-kae">
        <textarea class="line" data-key="kaeText" rows="1" aria-label="${n}つ目のやること">${esc(d.kaeText ?? s.t)}</textarea>
        <div class="r5-row"><span class="hint">${s.changed ? `第5回の計画：${esc(s.orig)}` : "やってみて変わったら、直してOK"}</span>
          <span><button type="button" class="link small" data-kae-cancel>やめる</button><button type="button" class="btn primary small" data-kae-ok>OK</button></span></div>
      </div>
    </li>`;
  return `
    <li class="r5-st later">
      <span class="r5-dot" aria-hidden="true">${n}</span>
      <div class="r5-body r5-row">
        <span class="r5-t">${esc(s.t)}${s.changed ? `<small class="r5-chg">直した</small>` : ""}</span>
        <span class="r5-d">${s.d ? `${md(s.d)} 目安` : ""}</span>
        <button type="button" class="r5-pen" data-kae="${n}" aria-label="${n}つ目のやることを直す" title="直す">✎</button>
      </div>
    </li>`;
}

function doPage(c) {
  const steps = stepsOf(c), at = atOf(c), done = at > steps.length, k = c.v("kabe");
  return `
    ${headHtml(c, { tips: true })}
    <ol class="r5-tl">${steps.map((s, i) => {
      const n = i + 1;
      return n < at ? doneRow(c, s, n, n === at - 1) : n === at ? curRow(c, s, n) : laterRow(c, s, n);
    }).join("")}</ol>
    ${done ? `<p class="r5-alldone">やることは全部やった ✓　「次へ」で、まとめよう</p>` : `
    <div class="r5-kabe">
      <p class="r5-kabe-h"><b>壁に当たったら、AIに相談しよう</b><span class="hint">いちばん近いものを選ぶと、AIへの文ができます</span></p>
      <p class="r5-kabe-b">${KABE.map(x => `<button type="button" class="bopt small ${k === x ? "on" : ""}" data-kabe="${x}">${x}</button>`).join("")}</p>
      ${k ? c.promptBox(promptKabe(c), { first: true, noUrl: true }) : ""}
    </div>`}`;
}

function matomePage(c) {
  const { esc, field } = c, steps = stepsOf(c), h = c.v("hikaku");
  return `
    ${headHtml(c)}
    <div class="r5-sec"><span>やったこと</span><button type="button" class="link small" data-go="0">✎ 直す</button></div>
    <ol class="r5-rec">${steps.map((s, i) => `
      <li><span class="r5-d">${md(c.v(`t${i + 1}`))}</span><div><b>${maru(i)} ${esc(s.t)}</b><p>${br(esc, c.v(`m${i + 1}`)) || `<span class="hint">（メモなし）</span>`}</p></div></li>`).join("")}
    </ol>
    <div class="r5-sec"><span>予想と比べると？</span></div>
    <div class="r5-seg" role="group" aria-label="予想と比べると？">${HIKAKU.map(x => `<button type="button" class="${h === x ? "on" : ""}" data-hikaku="${x}">${x}</button>`).join("")}</div>
    ${field("zure", "なぜそう言える？", { rows: 3, placeholder: "結果のどこから、そう言える？" })}
    ${field("kini", "気になったこと（1行に1つ）", { rows: 3, placeholder: "次に調べてみたいこと・新しく出てきた問い" })}
    ${c.submitted ? `<p class="okmsg">提出済み ✓　あとから書き足しても自動で保存されます。</p>` : `<p class="hint">1/18（月）のはじめに、班でこの画面を見せ合います。</p>`}`;
}

export const R05 = {
  id: "R05",
  quest: 5,
  title: "冬休み：計画をやってみよう",
  sub: "やることを1つずつやって、結果をメモしよう。全部やったら、まとめて提出。1/18（月）のはじめに、班で見せ合います",
  mapAt: 5, // 着手
  after: "L05",
  uses: ["L05"],
  steps: [{ title: "やってみる", mins: 0 }, { title: "まとめる", mins: 0 }],
  geminiKey: "gcis_gemini_R05",

  render(i, c) { return i === 0 ? doPage(c) : matomePage(c); },

  canNext(i, c) { return i === 0 ? allDone(c) : !!(c.v("hikaku") && c.v("zure")); },
  needMsg(i, c) { return i === 0 && !allDone(c) ? "やることが全部「やった」になったら、まとめへ進もう" : ""; },
  need(i, c) { return i === 1 ? [!c.v("hikaku") && "予想と比べてどうだったか", !c.v("zure") && "なぜそう言えるか"].filter(Boolean) : []; },

  onInput(el, c) {
    const k = el.dataset.key;
    if (k === `m${atOf(c)}` && c.v(k)) { memoErr = 0; c.app.querySelectorAll("[data-memo-err]").forEach(p => { p.hidden = true; }); }
    if (k !== "next") return;
    const v = c.v("next"), ok = validNext(v, todayStr()), s = stepsOf(c)[atOf(c) - 1];
    const u = ok ? calendarUrl(v, calendarTitle(c.prev("L05"), s?.t)) : "";
    c.app.querySelectorAll(".r5-mada [data-cal]").forEach(a => { a.hidden = !u; if (u) a.href = u; });
    const b = c.app.querySelector("[data-need-date]");
    if (b) b.disabled = !ok;
  },

  onClick(t, c) {
    const did = t.closest("[data-did]");
    if (did) {
      const at = atOf(c);
      if (did.dataset.did === "yatta") {
        if (!c.v(`m${at}`)) {
          memoErr = at; c.rerender();
          c.app.querySelector(`[data-key="m${at}"]`)?.focus();
          return true;
        }
        memoErr = 0;
        if (!c.v(`t${at}`)) c.set(`t${at}`, todayStr());
        c.set("at", at + 1); c.set("next", ""); c.set("mode", "");
      } else {
        c.set("mode", "mada"); c.set("delay", (Number(c.d.delay) || 0) + 1); c.set("next", "");
      }
      c.rerender();
      return true;
    }
    if (t.closest("[data-mode-close]")) {
      if (!validNext(c.v("next"), todayStr())) return true;
      c.set("mode", ""); c.rerender(); return true;
    }
    const un = t.closest("[data-undo]");
    if (un) { c.set("at", Number(un.dataset.undo)); c.set("mode", ""); c.rerender(); return true; }
    const pen = t.closest("[data-kae]");
    if (pen) {
      const n = Number(pen.dataset.kae), s = stepsOf(c)[n - 1];
      c.set("kaeN", n); c.set("kaeText", s?.t || ""); c.rerender();
      const ta = c.app.querySelector('[data-key="kaeText"]');
      if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
      return true;
    }
    if (t.closest("[data-kae-ok]")) {
      const n = Number(c.d.kaeN), s = stepsOf(c)[n - 1], txt = c.v("kaeText");
      if (s) {
        const kae = { ...((typeof c.d.kae === "object" && c.d.kae) || {}) };
        kae[n] = txt && txt !== s.orig ? txt : ""; // 空にしたら第5回の文にもどす
        c.set("kae", kae);
      }
      c.set("kaeN", ""); c.set("kaeText", ""); c.rerender(); return true;
    }
    if (t.closest("[data-kae-cancel]")) { c.set("kaeN", ""); c.set("kaeText", ""); c.rerender(); return true; }
    const kb = t.closest("[data-kabe]");
    if (kb) { c.set("kabe", c.d.kabe === kb.dataset.kabe ? "" : kb.dataset.kabe); c.rerender(); return true; }
    const hk = t.closest("[data-hikaku]");
    if (hk) { c.set("hikaku", c.d.hikaku === hk.dataset.hikaku ? "" : hk.dataset.hikaku); c.rerender(); return true; }
    return false;
  }
};
