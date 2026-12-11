// ステージ10：冬休み（第5回 12/14 → 第6回 1/18）計画を実行して、記録する
// 12/9 先生と相談（L05.md）：
//   ・共通の中間提出はしない。一歩の日にカレンダーが知らせる → アプリを開くと「やれた？」
//   ・やった → 記録（やったこと／分かったこと｜気になったこと／予想と比べて）→ 次の一歩の日（任意）か「計画は全部やった」
//   ・まだ → 次にやる日を決める（必須・1/17まで）。壁に当たっているなら、小さくする相談の依頼文（AIへ誘導）
//   ・本当の締切は 1/18 のはじめの班（見せ合う）。延ばした回数は教員画面に出す（見るだけ）
// data：next（次の一歩の日。最初は第5回の一歩の日）・asked（「やれた？」に答えた日）・mode（""/yatta/mada）・delay（まだ の回数）・zenbu（計画は全部やった）
//       ・yatta・wakatta・kini・zure・kabe（困っていること）・chatUrl
//       ・at（いまのやること。1＝①。12/11：第5回の「やることの順番」に合わせて、「やれた？」を1つずつ聞く。やった で次へ）
import { WINTER_END, planCardHtml, fmtDate, todayStr, calendarUrl, calendarTitle, miruLabel, houhouText, tipsHtml, planSteps, maru } from "./l05.js";

const KABE = ["計画が大きすぎた", "相手がつかまらない・答えてくれない", "何から始めるか分からない", "やる気が出ない"];
const tail = s => String(s || "").trim().replace(/[。．.、,，！!\s　]+$/u, "");
const validNext = (s, min) => /^\d{4}-\d{2}-\d{2}$/.test(s) && s >= min && s <= WINTER_END;

function promptKabe(c) {
  const L5 = c.prev("L05");
  return "私は高校1年生です。冬休みに、探究の計画を進めていますが、壁に当たっています。\n" +
    `問い：${tail(L5.toi) || "（問い）"}\n予想・仮説：${tail(L5.yosou) || "（予想・仮説）"}\n` +
    `計画：調べ方「${houhouText(L5) || "未定"}」／だれに・何で「${tail(L5.dare) || "未定"}」／どうなれば当たり「${tail(L5.kuraberu) || "未定"}」\n` +
    (planSteps(L5).length ? `やることの順番：${planSteps(L5).map((x, i) => `${maru(i)}${x.t}`).join("／")}（いまは${maru((Number(c.d.at) || 1) - 1)}）\n` : "") +
    `困っていること：${c.v("kabe") || "（困っていること）"}\n` +
    "次の順で、1回に1つずつ進めてください。\n" +
    "1. 困っていることについて、1つだけ質問して、くわしく聞いてください。\n" +
    "2. 予想・仮説を確かめるという目的は変えずに、1日でできるくらいの小さな一歩を2つ出してください。\n" +
    "3. 私が選んだら、いつやるかを聞いてください（1月17日まで）。\n" +
    "決まり：返事は短く。計画を全部作り直さない。決めるのは私。危ないことや、人に迷惑をかけることは勧めない。";
}

function kabeHtml(c, open) {
  const k = c.v("kabe");
  return `
    <details class="fold" ${open ? "open" : ""}><summary>壁に当たっている？ AIに相談しよう</summary>
      <p class="hint">いちばん近いものを選ぶと、AIへの文ができます。</p>
      <p>${KABE.map(x => `<button type="button" class="bopt ${k === x ? "on" : ""}" data-kabe="${x}">${x}</button>`).join(" ")}</p>
      ${k ? c.promptBox(promptKabe(c), { first: true }) : ""}
    </details>`;
}

function calLink(c, date, label = "📅 カレンダーに入れる ↗") {
  const L5 = c.prev("L05"), st = planSteps(L5)[(Number(c.d.at) || 1) - 1];
  const u = calendarUrl(date, calendarTitle(L5, st?.t));
  return `<a class="btn ghost small" data-cal target="_blank" rel="noopener" href="${c.esc(u)}" ${u ? "" : "hidden"}>${label}</a>`;
}
const dateInput = (val, min) => `<input type="date" class="date" data-key="next" value="${val}" min="${min}" max="${WINTER_END}">`;

export const R05 = {
  id: "R05",
  quest: 5,
  title: "冬休み：計画をやってみよう",
  sub: "一歩の日にやってみて、ここに記録しよう。1/18（月）のはじめに、班で見せ合います",
  mapAt: 5, // 着手
  after: "L05",
  uses: ["L05"],
  steps: [{ title: "冬休み：計画をやってみよう", mins: 0 }],
  geminiKey: "gcis_gemini_R05",

  render(i, c) {
    const { field, d, esc } = c, L5 = c.prev("L05");
    if (d.next === undefined && L5.ippo) c.set("next", L5.ippo); // 最初は第5回で決めた一歩の日
    const next = c.v("next"), today = todayStr(), mode = d.mode || "";
    const due = !!next && today >= next && d.asked !== next && !d.zenbu && !mode;
    const steps = planSteps(L5), at = Number(d.at) || 1, cur = steps[at - 1], prev = steps[at - 2];
    const lab = (i, st) => `${maru(i)}「${esc(st.t)}」`;

    let top = "";
    if (due) top = `
      <div class="w-ask">
        <h3>${cur ? `${lab(at - 1, cur)}（${fmtDate(next)}）、やれた？` : `一歩の日（${fmtDate(next)}）、やれた？`}</h3>
        <div class="btns"><button type="button" class="btn primary" data-did="yatta">やった</button><button type="button" class="btn ghost" data-did="mada">まだ</button></div>
      </div>`;
    else if (mode === "yatta") top = `
      <div class="w-panel">
        <p><b>おつかれさま！</b>${prev ? `${lab(at - 2, prev)}で、` : ""}やったことと、分かったこと｜気になったことを、下に書こう。</p>
        ${steps.length && !cur ? `<p><b>やることは、全部終わった！</b>「計画は全部やった」を押そう（まだ続けるなら、次の日を決めてOK）。</p>` : ""}
        <label class="field"><span class="label">${cur ? `次にやる ${lab(at - 1, cur)} の日` : "次の一歩の日"}（なくてもOK）</span>${dateInput(esc(next === d.asked ? "" : next), today)}</label>
        <p class="w-next">${calLink(c, next === d.asked ? "" : next)}<button type="button" class="bopt" data-zenbu>計画は全部やった</button><button type="button" class="link small" data-mode-close>閉じる</button></p>
      </div>`;
    else if (mode === "mada") top = `
      <div class="w-panel">
        <p><b>${cur ? `${lab(at - 1, cur)}は、` : "次は、"}いつやる？</b>（1/17まで）</p>
        ${dateInput(esc(next), today)}
        <p class="w-next">${calLink(c, validNext(next, today) ? next : "")}<button type="button" class="btn primary small" data-mode-close data-need-date ${validNext(next, today) ? "" : "disabled"}>決めた</button></p>
        ${kabeHtml(c, d.delay >= 2)}
      </div>`;
    else if (d.zenbu) top = `<p class="okmsg">計画は全部やった ✓　<button type="button" class="link small" data-zenbu-undo>まだ続ける</button></p>`;
    else if (next) top = `
      <div class="w-next"><span>${cur ? `次にやること：<b>${lab(at - 1, cur)}</b> ` : "次の一歩の日："}<b>${fmtDate(next)}</b></span>${calLink(c, next)}</div>
      <details class="memo-fold"><summary>日を変える</summary>${dateInput(esc(next), today)}</details>`;
    else top = `
      <div class="w-panel"><p><b>一歩の日を決めよう</b>（1/17まで）</p>${dateInput("", today)}<p class="w-next">${calLink(c, "")}</p></div>`;

    return `
      ${top}
      ${steps.length ? planCardHtml(L5, esc, { done: Math.min(at - 1, steps.length) }) : planCardHtml({ ...L5, ippo: next || L5.ippo }, esc)}
      <p class="hint">計画を直すときは、ホームから第5回を開こう。</p>
      ${tipsHtml(L5.houhou, esc, { open: !(d.yatta || d.wakatta) })}
      <h3 class="q4-h">記録<small>やるたびに書き足そう</small></h3>
      ${field("yatta", "やったこと（日付も）", { rows: 3, placeholder: "例：12/26 家族5人にアンケート" })}
      <div class="w-cols">
        ${field("wakatta", "分かったこと", { rows: 5 })}
        ${field("kini", "気になったこと（1行に1つ）", { rows: 5 })}
      </div>
      ${field("zure", "予想と比べて、どうだった？", { rows: 2 })}
      ${mode === "mada" ? "" : kabeHtml(c, false)}
      ${c.submitted ? `<p class="okmsg">提出済み ✓　あとから書き足しても自動で保存されます。</p>` : `<p class="hint">記録が書けたら提出できます。提出したあとも書き足せます。</p>`}`;
  },

  canNext(i, c) { return !!(c.v("yatta") || c.v("wakatta")); },
  need() { return ["やったことか、分かったこと"]; },

  onInput(el, c) {
    if (el.dataset.key !== "next") return;
    const v = c.v("next"), ok = validNext(v, todayStr()), u = ok ? calendarUrl(v, calendarTitle(c.prev("L05"))) : "";
    c.app.querySelectorAll("[data-cal]").forEach(a => { a.hidden = !u; if (u) a.href = u; });
    const b = c.app.querySelector("[data-need-date]");
    if (b) b.disabled = !ok;
  },
  onClick(t, c) {
    const did = t.closest("[data-did]");
    if (did) {
      const next = c.v("next");
      c.set("asked", next);
      if (did.dataset.did === "yatta") {
        c.set("mode", "yatta");
        // やることの順番があれば、次のやることへ。次の日は第5回で決めた目安（今日より後なら）を入れておく
        const steps = planSteps(c.prev("L05")), at = Number(c.d.at) || 1, done = steps[at - 1];
        if (steps.length) {
          c.set("at", at + 1);
          const nd = steps[at]?.d || "";
          c.set("next", nd && nd > todayStr() ? nd : next);
        }
        const stamp = fmtDate(todayStr()).replace(/（.）$/, "") + (done ? ` ${maru(at - 1)}` : "");
        const cur = String(c.d.yatta || "").replace(/\s+$/, "");
        if (!cur.split("\n").some(l => l.startsWith(stamp))) c.set("yatta", (cur ? cur + "\n" : "") + stamp + " ");
      } else {
        c.set("mode", "mada");
        c.set("delay", (Number(c.d.delay) || 0) + 1);
        c.set("next", "");
      }
      c.rerender();
      if (did.dataset.did === "yatta") { const ta = c.app.querySelector('[data-key="yatta"]'); if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } }
      return true;
    }
    if (t.closest("[data-mode-close]")) {
      if (c.d.mode === "mada" && !validNext(c.v("next"), todayStr())) return true;
      if (c.d.mode === "yatta" && !c.v("next")) c.set("next", c.d.asked || ""); // 次の日を決めなかった
      c.set("mode", ""); c.rerender(); return true;
    }
    if (t.closest("[data-zenbu]")) { c.set("zenbu", 1); c.set("mode", ""); if (!c.v("next")) c.set("next", c.d.asked || ""); c.rerender(); return true; }
    if (t.closest("[data-zenbu-undo]")) { c.set("zenbu", ""); c.rerender(); return true; }
    const kb = t.closest("[data-kabe]");
    if (kb) { c.set("kabe", c.d.kabe === kb.dataset.kabe ? "" : kb.dataset.kabe); c.rerender(); return true; }
    return false;
  }
};
