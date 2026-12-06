// ステージ7／第4回（12/7）論文から、自分の問いを育てる（12/7 に題を変更。計画は第5回へ）
// 流れ：問いを出す（タイムアタック・学年順位・もう一度チャレンジ）→ AIで広げる（なくてもOK）
//       → 問いの7種類で分ける（選択式）→ 種類の順に並べ直して1つ選ぶ（合言葉で直す）
//       → 調べ方を選んで計画を書く → Geminiが指摘 → 提出
// 11/10 先生：はじめに班で Quest 3 の論文を紹介（共有のあとスライドで「師匠になる論文」の話）。
//       計画は 12/7〜1/18 の長めの計画：序の口（12/14まで・小さく）→ Quest 4 に記録 → 第5回で途中経過を見て対象を広げる（安全・倫理の点検）→ 冬休み
// data：qs（[{t:問い, k:種類, a:1＝AIで足した}]）・qftPhase（""/run/done）・qftEnd・rounds・rank・rankTotal・rankN
//       ・toi・toiWhy・yosou（予想）・sudeni・kakame・aite（問いへの3つの答え）・houhou・houhou2（あわせて使う）
//       ・nani・yotei（序の口：12/14まで）・yotei2（冬休み）・hitsuyou・kuraberu・anzen・geminiLink・hanMemo（班で出たこと）・seeded（Quest 3 の「確かめてみたいこと」を入れたか）
//       ・tutQs（練習の問い [{t}]）・tutPhase（""/run/done）・tutEnd・odai（お題の記録：「論文のメモ」など。12/6）
//       ・memoW・memoK（メモが少ない生徒が、本番の前に論文を読んで足した「分かったこと」「気になったこと」。12/6）
//       ・paperNew（Quest 3 で論文がなかった生徒が、当日見つけて読んだ論文のURL。12/6）
//       ・grown（育てた問い [{t}]。12/5）・qs の各問いの st（★。12/5）
//       ※ 12/5 から第4回は9画面。計画（houhou〜anzen）と Gemini の指摘は第5回へ移す（古い記録には残っている）
// 11/10 先生：焦点は「説＋論文で分かったこと」。Quest 3 で選んだ「確かめてみたいこと」（q1〜q3）は、はじめから問いのリストに入れる（s:1。順位の数には入れない）
import { quest, memoText, snapFirst } from "./common.js"; // memoText：Quest 3 のメモは論文ごと（11/9）
import { openPaper, paperOpenUrl } from "./reader.js";

const QFT_MIN = 3;   // 1回のチャレンジの時間（分）。1人なので班の5分より短く。もう一度チャレンジで足せる
const TOP = 20;      // 学年で何位までは順位を見せるか
const MIN_Q = 3;     // 次へ進むのに要る問いの数
// 練習（11/13 先生）：本番の前に、お題について20秒で問いを出す → 「こんな問いでも全然いい」を見せる。
// 練習の問いは tutQs に入れ、本番のリスト・順位には入れない。20秒たつと自動で次の画面へ
const TUT_SEC = 20;
const TUT_ODAI = "カレーは2日目のほうがおいしい";
// まじめな問いの例。種類の名前と、その種類の問いを作りやすいワード（例文の中で太字）（11/14・12/6 先生）
// 12/6：例文 → 種類 → ワードの順に読めるよう、別の列は作らず例文の中のワードを目立たせる。全部の種類を出さなくてよい
const TUT_EX2 = [["定義", "「おいしい」", "ってどういうこと？", ""], ["原因", "", "なぜ", "2日目のほうがおいしいの？"], ["信ぴょう性", "", "本当に", "2日目のほうがおいしい？"],
  ["比較", "シチュー", "でも同じ？", ""], ["先行研究", "これ", "を調べた人はいる？", ""], ["影響", "一晩置く", "と何が起こる？", ""], ["方法・関連性", "温度と味", "は関係ある？", ""]];
const TUT_EX = ["カレーって何？", "1日目に全部食べたらどうなる？", "3日目は？", "みんなは何日目派？", "カレーパンも一緒？", "冷凍したらどうなる？"];
// 結果のことば（学年20位まで・上から4割まで以外は、個数で決める：11/13 先生）
const GOOD_N = 8, OK_N = 5;
// QFTの4つのルール（スタート前と同じ文言）。本番中・練習中も、入力欄の上に目立つように出し、時間・入力欄と一緒に上にとめる（11/13 先生：1行の略した形では約束が伝わらない）
const RULES = ["できるだけたくさんの問いをつくる（量が大事。質はあとから）", "問いを評価したり、答えたりしない", "思いついたとおりに書く", "意見や主張は「？」で終わる形に直す（「？」がないと自動でつきます）"];
const RULES_BOX = `<div class="qft-rules"><b>QFTの4つのルール</b><ol>${RULES.map(r => `<li>${r}</li>`).join("")}</ol></div>`;
const RULES_MINI = `<div class="qft-rules mini"><ol>${RULES.map(r => `<li>${r.replace(/（.*?）/g, "")}</li>`).join("")}</ol></div>`;
const READY_MS = 3000; // スタートを押してから「3・2・1」。この間は時間が減らない（12/6 先生：読む間に時間が進む）
const tail = s => String(s || "").trim().replace(/[。．.、,，！!\s　]+$/u, "");

// 問いの7種類（課題研究メソッド p.44・1学期 第1回のスライド）
export const QTYPES = [
  { k: "定義", ex: "○○の意味は？", c: "#3366b8" },
  { k: "原因", ex: "なぜ○○が生じる？", c: "#d0532a" },
  { k: "信ぴょう性", ex: "本当に○○か？", c: "#8a46b5" },
  { k: "比較", ex: "他ではどうか？", c: "#14868f" },
  { k: "先行研究", ex: "これまでの取り組みは？", c: "#6f7f12" },
  { k: "影響", ex: "○○で何が起こる？", c: "#c2366e" },
  { k: "方法・関連性", ex: "○○と△△の関連は？", c: "#a8700a" }
];
const UNKNOWN = "わからない";
// 12/6 先生：分類がむずかしい → 箱に画面3と同じ「太字のことば」を書き、問いの言葉から「たぶんこれ？」を光らせる。
// AIは使わない。問いの文に決まった言葉が入っているかを見るだけ（いちばん前に出てくる言葉の種類）。決めるのは生徒
const KWORD = { "定義": "〜ってどういうこと？", "原因": "なぜ〜？", "信ぴょう性": "本当に〜？", "比較": "〜でも同じ？", "先行研究": "〜を調べた人はいる？", "影響": "〜と何が起こる？", "方法・関連性": "〜は関係ある？／どうすれば？" };
const KGUESS = [
  ["定義", /って何|ってなに|ってなん|とは|どういうこと|どういう意味|の意味|意味は/],
  ["原因", /なぜ|どうして|なんで|理由/],
  ["信ぴょう性", /本当|ほんとう|ホント|正しい/],
  ["比較", /比べ|くらべ|比較|違い|ちがい|違う|同じ|より/],
  ["先行研究", /調べた人|研究|これまで|今まで|先行/],
  ["影響", /どうなる|起こる|起きる|影響|変わる|変化/],
  ["方法・関連性", /関係|関連|つながり|どうすれば|どうやって|どのように|方法/]
];
function guessType(t) {
  let best = null, at = Infinity;
  KGUESS.forEach(([k, re]) => { const m = String(t || "").search(re); if (m >= 0 && m < at) { at = m; best = k; } });
  return best;
}
// 種類の色（わからない・まだ は灰色）
const kc = k => `--kc:${QTYPES.find(x => x.k === k)?.c || "#8a8f98"}`;
const TYPE_ORDER = [...QTYPES.map(x => x.k), UNKNOWN];

// 調べ方（中3付録 A-5 の5種）と、選ぶ目安
export const HOUHOU = [
  { name: "文献・データ", when: "「どのくらい」「いつから」— 国の統計や論文に、もう数字や記録があるとき" },
  { name: "アンケート", when: "たくさんの人が「どう思う・どうしている」かを、数で知りたいとき" },
  { name: "インタビュー", when: "少しの人に「なぜ」「どんな経験」を、深く聞きたいとき" },
  { name: "観察", when: "人や物が実際に「どう動くか・どうなっているか」を見たいとき" },
  { name: "実験・制作", when: "条件を変えると「どう変わるか」を確かめたい／作って試したいとき" }
];
// 計画の前に、自分の問いに3つ答える → 合う調べ方が光る（1学期 第2回「問いが調べ方を決める」）
const BUNSEKI = [
  { key: "sudeni", q: "答えは、もう誰かが調べていそう？", opts: ["はい", "わからない", "いいえ"] },
  { key: "kakame", q: "確かめたいのは、どれに近い？", opts: ["数・割合", "理由・経験", "様子・動き", "条件で変わるか"] },
  { key: "aite", q: "調べる相手は？", opts: ["人", "モノ・できごと"] }
];
// 答え（と選んだ問いの種類）から、合いそうな調べ方
function osusume(d, type) {
  const s = new Set(), hito = d.aite === "人";
  if (d.kakame === "数・割合") s.add(hito ? "アンケート" : "観察");
  if (d.kakame === "理由・経験") s.add(hito ? "インタビュー" : "文献・データ");
  if (d.kakame === "様子・動き") s.add("観察");
  if (d.kakame === "条件で変わるか") s.add("実験・制作");
  if (d.sudeni === "はい" || type === "定義" || type === "先行研究") s.add("文献・データ");
  return [...s];
}
const YOSOU_CHIPS = [{ label: "型：＿＿は、＿＿と思う。", text: "＿＿は、＿＿と思う。" }];
const AIKOTOBA = [
  ["①「？」にする", "テーマ→問いの形に"],
  ["② 既知の先を問う", "なぜ・差・例外へ"],
  ["③ いつ・どこ・誰で絞る", "あいまいな言葉を測れる言葉に"],
  ["④ 自分の手が届く形に", "調べる手段まで見える"]
];
const ANZEN_CHIPS = [
  { label: "名前や連絡先は集めない", text: "名前や連絡先は集めない。" },
  { label: "顔が写らないようにする", text: "写真は顔が写らないようにする。" },
  { label: "何に使うかを先に伝える", text: "聞く前に、何に使うかを伝える。" },
  { label: "家の人・先生に相談してから", text: "家の人・先生に相談してから始める。" }
];

// 結果のことば：学年20位まで→順位、上から4割まで→「たくさん」、それ以外は個数で（絶対評価：11/13 先生）
// 順位が出せないとき（通信）も個数で決める
function verdict(rank, total, n) {
  const ranked = rank > 0 && n >= MIN_Q;
  if (ranked && rank <= TOP) return { big: `学年 ${rank}位！`, sub: "すごい。問いを出す力がある" };
  if (ranked && total && rank / total <= 0.4) return { big: "たくさん出せたね！", sub: "" };
  if (n >= GOOD_N) return { big: "けっこう出せたね！", sub: "" };
  if (n >= OK_N) return { big: "頑張って出せたね！", sub: "" };
  return { big: "もう少し出せるはず！", sub: "もう一度チャレンジしてみよう" };
}

// ---------- プロンプト（試作・未試行） ----------
const listText = qs => qs.map(q => `・${q.t}`).join("\n") || "・（まだありません）";
function promptAdd(c) {
  const L1 = c.prev("L01"), R3 = c.prev("R03"), odai = tail(c.d.odai);
  // お題があるとき（11/14 先生）：お題について広げてもらう。説と分かったことは背景として短く
  if (odai) return `私は高校1年生です。「${odai}」というお題について、問いを出しました。\n` +
    `（背景：「${tail(L1.setsu) || "（説）"}」という説から探究を始め、論文を読みました。分かったこと：${tail(memoText(R3, "wakatta", "／")).slice(0, 200) || "（なし）"}）\n` +
    `私の問い：\n${listText(qsOf(c))}\n` +
    "このお題について、私の問いとは違う角度から、問いを10個出してください。私の問いの言い換えは入れないでください。答えやヒントは書かないでください。" +
    "「問い｜どんな角度か（10文字以内）」の表にしてください。表のあとには何も書かないでください。";
  return `私は高校1年生です。「${tail(L1.setsu) || "（説）"}」という説から探究を始め、論文を読みました。` +
    `分かったこと：${tail(memoText(R3, "wakatta", "／")) || "（なし）"}。読みながら気になったこと：${tail(memoText(R3, "mada", "／")) || "（なし）"}。\n` +
    `私は次の問いを出しました。\n${listText(qsOf(c))}\n` +
    "これとは違う角度から、問いを10個出してください。私の問いの言い換えは入れないでください。答えやヒントは書かないでください。" +
    "「問い｜どんな角度か（10文字以内）」の表にしてください。表のあとには何も書かないでください。";
}
function promptPlan(c) {
  const v = c.v;
  return "私は高校1年生です。次の問いを確かめる計画を立てました。\n" +
    `問い：${v("toi") || "（未記入）"}\n予想：${v("yosou") || "（未記入）"}\n調べ方：${v("houhou") || "（未記入）"}${v("houhou2") ? `（あわせて${v("houhou2")}）` : ""}\nこの調べ方で確かめること：${v("nani") || "（未記入）"}\n` +
    `序の口（12/14までに小さくやること）：${v("yotei") || "（未記入）"}\n冬休みにやること：${v("yotei2") || "（未記入）"}\n必要なもの・人：${v("hitsuyou") || "（未記入）"}\n` +
    `比べるもの：${v("kuraberu") || "（未記入）"}\n気をつけること：${v("anzen") || "（未記入）"}\n` +
    "この計画を書き直さずに、良くするための指摘を3つまでください。" +
    "見てほしいのは、①序の口は1週間で小さく試せる量か、冬休みに対象を広げてしっかり確かめる計画になっているか、②この調べ方と比べ方で、予想が合っているかを確かめられるか、③必要なものや協力してくれる人がそろうか、④人を傷つけたり、個人情報を集めたりしないか、です。" +
    "指摘は質問の形にして、1つ40文字以内にしてください。最後にまとめは書かないでください。";
}

// ---------- 計画：問いに3つ答える → 調べ方を選ぶ ----------
function typeOfToi(c) { return qsOf(c).find(q => tail(q.t) === tail(c.d.toi))?.k || ""; }
function planHtml(c) {
  const d = c.d, rec = osusume(d, typeOfToi(c)), done = BUNSEKI.every(b => d[b.key]);
  const ask = BUNSEKI.map((b, j) => `
    <div class="bq"><span>${j + 1}. ${b.q}</span><div class="bq-o">${b.opts.map(o =>
      `<button type="button" class="bopt ${d[b.key] === o ? "on" : ""}" data-bun="${b.key}" data-v="${o}">${o}</button>`).join("")}</div></div>`).join("");
  const card = h => {
    const on = d.houhou === h.name, sub = d.houhou2 === h.name, r = done && rec.includes(h.name);
    return `<button type="button" class="hh ${on ? "on" : ""} ${r ? "rec" : ""}" data-houhou="${h.name}">${r ? `<em class="rec-tag">合いそう</em>` : ""}<b>${h.name}</b><span>${h.when}</span>${sub ? `<em class="sub-tag">あわせて使う</em>` : ""}</button>`;
  };
  return `
    <div class="bunseki"><b>② 自分の問いに答えよう</b>${ask}</div>
    <p><b>③ どうやって確かめる？</b> ${done ? (rec.length ? `答えから見て<b>「合いそう」</b>が光りました。主に使う調べ方を1つ選ぼう（光っていないものでもOK）。` : "主に使う調べ方を1つ選ぼう。") : `<span class="hint">②に答えると、合いそうな調べ方が光ります。</span>`}</p>
    ${d.sudeni === "はい" && done ? `<p class="hint">もう調べた人がいそうなら、まず<b>文献・データ</b>で確かめて、足りないところを自分で調べよう。</p>` : ""}
    <div class="houhou">${HOUHOU.map(card).join("")}</div>
    ${d.houhou ? `<p class="h2-row"><span>あわせて使う調べ方（なくてもOK）</span>${HOUHOU.filter(h => h.name !== d.houhou).map(h =>
      `<button type="button" class="bopt small ${d.houhou2 === h.name ? "on" : ""}" data-houhou2="${h.name}">${h.name}</button>`).join("")}</p>` : ""}`;
}
function refreshPlan(c) {
  const box = c.app.querySelector("[data-plan]");
  if (box) box.innerHTML = planHtml(c);
  refreshNav(c, canNextMain(4, c));
}

// ---------- 問いのリスト ----------
const qsOf = c => Array.isArray(c.d.qs) ? c.d.qs : [];
const ownN = qs => qs.filter(q => !q.s).length; // 順位に入る数（Quest 3 から入れた問いは数えない）
// Quest 3 で選んだ「確かめてみたいこと」を、はじめて開いたときに1回だけ問いのリストへ（消したら入れ直さない）
function seedFromR03(c) {
  if (c.d.seeded) return;
  const R3 = c.prev("R03"), have = new Set(qsOf(c).map(q => tail(q.t)));
  const add = ["q1", "q2", "q3"].map(k => String(R3[k] || "").trim()).filter(t => t && !have.has(tail(t)))
    .map(t => ({ t: /[？?]$/.test(t) ? t : t + "？", k: "", s: 1 }));
  c.set("seeded", 1);
  if (add.length) c.set("qs", [...add, ...qsOf(c)]);
}
function listHtml(qs, esc, { del = true, rev = false } = {}) {
  if (!qs.length) return `<p class="hint">まだありません</p>`;
  const xs = qs.map((q, i) => [q, i]);
  if (rev) xs.reverse(); // タイムアタック中は新しい順（消すときの番号はもとの順のまま）
  return `<ol class="qlist">${xs.map(([q, i]) =>
    `<li><span>${esc(q.t)}</span>${q.s ? `<em class="tagq3">${quest(3)}</em>` : ""}${q.a ? `<em class="tagai">AI</em>` : ""}${del ? `<button type="button" class="qdel" data-qdel="${i}" aria-label="消す">×</button>` : ""}</li>`).join("")}</ol>`;
}
const addBox = (label = "追加", ph = "思いついた問いを入れて Enter") => `
  <div class="qadd"><input type="text" data-qadd-input placeholder="${ph}" autocomplete="off"><button type="button" class="btn primary" data-qadd>${label}</button></div>`;

// タイムアタック中の上の帯：ルール → 残り時間 → 入力欄・個数（11/13 先生）。追加ボタンはなく Enter で入れる
// form にして、スマホのキーボードの「完了」でも入るようにする（変換中の Enter では送られない）
// 12/6 先生：ルールが上で大きいと、読んでいるうちに時間が進み、何をするか分からないまま終わる。
// → 上にとめるのは「お題」と「時間・入力欄・個数」だけ。ルールは入力欄の下に小さく（説明は始める前の画面でしている）
function runSticky(c, { tut, n, ph, odai, below = "" }) {
  const sec = tut ? TUT_SEC : QFT_MIN * 60;
  return `
    <div class="qft-sticky">
      <div class="odai run-odai"><span>お題</span><b>${c.esc(odai)}</b></div>
      <div class="qft-bar">
        <div class="timer" data-timer="${tut ? "tut" : "qft"}">${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}</div>
        <form class="qadd" data-qadd-form><input type="text" data-qadd-input placeholder="${ph}" autocomplete="off" enterkeyhint="done"></form>
        <div class="qcount"><b data-qcount>${n}</b><span>個</span></div>
      </div>
    </div>
    ${below}
    ${RULES_MINI}`;
}
if (typeof document !== "undefined") {
  document.addEventListener("submit", e => {
    if (!e.target.matches?.("[data-qadd-form]")) return;
    e.preventDefault();
    const input = e.target.querySelector("[data-qadd-input]");
    if (input && ctxRef) addQuestion(ctxRef, input);
  });
}

// 画面の一部だけ書き換える（全体を描き直すと入力欄のカーソルとスクロールが戻るため）
function refreshList(c) {
  const box = c.app.querySelector("[data-qlist]");
  const tut = !!box?.closest("[data-tut]"), list = tut ? tutOf(c) : qsOf(c);
  if (box) box.innerHTML = listHtml(list, c.esc, { rev: !!box.closest(".qft-run"), del: !tut });
  const n = c.app.querySelector("[data-qcount]");
  if (n) n.textContent = String(tut ? list.length : ownN(list));
}
const tutOf = c => Array.isArray(c.d.tutQs) ? c.d.tutQs : [];
function refreshNav(c, ok) {
  const b = c.app.querySelector(".nav .primary");
  if (b) b.disabled = !ok;
}

let ctxRef = null, tickId = null, busy = false;

// ---------- 7種類に分ける：まん中のカードを、まわりの8つの箱へ送る ----------
// はじく（フリック）・ドラッグ・箱を押す、のどれでも送れる。方向は 8 つ＝7種類＋わからない
let sortAt = -1, sortTimer = null, sorting = false;
// 3×3 の並び（まん中はカード）。方向は時計の12時から右回りに 1〜7、9時が「わからない」
const COMPASS = ["定義", "原因", "信ぴょう性", UNKNOWN, null, "比較", "方法・関連性", "影響", "先行研究"];
// はじいた向き（右から反時計回りに45度ずつ）→ 種類
// 12/6 先生：円形に並べる。真上に「わからない」、右上から時計回りに 1 定義 … 7 方法・関連性
// はじいた向き（右から反時計回りに 0〜7）→ 種類
const DIR8 = ["原因", "定義", UNKNOWN, "方法・関連性", "影響", "先行研究", "比較", "信ぴょう性"];
const RING = { [UNKNOWN]: [50, 12.5], "定義": [76.5, 23.5], "原因": [87.5, 50], "信ぴょう性": [76.5, 76.5], "比較": [50, 87.5], "先行研究": [23.5, 76.5], "影響": [12.5, 50], "方法・関連性": [23.5, 23.5] };
// まん中の丸に問いそのものを出す（12/6 先生）。長さで字の大きさを変える
const puckSize = t => { const n = [...String(t || "")].length; return n <= 16 ? 18 : n <= 30 ? 15 : n <= 48 ? 13 : 12; };
// 7種類の見方（説明・ことば・例）。AIへの依頼文と、画面の下の表で使う
const KGUIDE = {
  "定義": ["言葉の意味・中身をはっきりさせる", "〜ってどういうこと？", "「おいしい」ってどういうこと？"],
  "原因": ["なぜそうなるのか、理由やしくみを探る", "なぜ〜？", "なぜ2日目のほうがおいしいの？"],
  "信ぴょう性": ["本当にそうなのか、確かめる", "本当に〜？", "本当に2日目のほうがおいしい？"],
  "比較": ["ほかと比べて、違いや同じところを探る", "〜でも同じ？", "シチューでも同じ？"],
  "先行研究": ["もう分かっていること・調べた人を探す", "〜を調べた人はいる？", "これを調べた人はいる？"],
  "影響": ["そうすると何が起きるか・どう変わるか", "〜と何が起こる？", "一晩置くと何が起こる？"],
  "方法・関連性": ["どうすればよいか、何と何が関係するか", "〜は関係ある？／どうすれば？", "温度と味は関係ある？"]
};
// AIに分析を手伝ってもらう（12/6 先生）：返事はアプリに貼らない。右半分で見ながら自分で分ける。自信がないときははっきり言わせる
function promptSort(c) {
  const qs = qsOf(c), L1 = c.prev("L01");
  // 12/7 先生：この回は1つのチャットで ①分類 → ②育てる → ③選んだ問いを見てもらう と続ける。最初の文で全体と背景を伝え、書き方の決まりは①だけのものと明記
  return "私は高校1年生です。探究の授業で、第1回に「" + (cleanSetsu(L1.setsu) || "（説）") + "」という説が気になり、論文を読みました。今日は、論文を読んで書いたメモをお題にして、問いをたくさん出しました。\n" +
    "このチャットでは、①問いを分ける ②問いを育てる ③選んだ問いを見てもらう、の順に進めます。①の書き方の決まりは、①だけのものです。\n" +
    "まず①です。私が出した問いを、次の7種類に分けたいです。\n" +
    QTYPES.map((t, j) => `${j + 1}. ${t.k}：${KGUIDE[t.k][0]}（例：${KGUIDE[t.k][2]}）`).join("\n") + "\n" +
    `私の問い：\n${qs.map((q, j) => `${j + 1}. ${tail(q.t)}`).join("\n")}\n` +
    // 12/6 先生：理由を読ませたいので、種類は目立たせず、コメントの最後に書かせる（先に答えが見えると、コメントを読まない生徒が出る）
    // 12/7：コメントが同じ形の繰り返し・種類の説明の言い直しになったので、「手がかりの言葉 → 何を知りたい問いか → 種類」にする
    "それぞれの問いについて、表にせず、次の形で書いてください。\n" +
    "1. （私の問いを、番号つきでそのまま写す。書き直したり、短くしたりしない）\n" +
    "→（コメント。40字くらいまで）\n" +
    "コメントは、問いの次の行に「→」で始めて書く（「コメント：」とは書かない）。書き方：\n" +
    "・問いの中で手がかりになる言葉を『』で1つ引用する（問いにある言葉だけ）\n" +
    "・その問いで何を知りたいのかを、自分の言葉で書く。種類の説明を言い直すだけにしない\n" +
    "・種類はコメントの最後に書く\n" +
    "・2通りに読めるときは、両方の読み方と種類を書く。むずかしくて自信がないときは「自信がない」とはっきり書く\n" +
    "・問いごとに書き方を変える。下の例の言い回しをまねしない。字数は書かない。です・ますは使わない\n" +
    "コメントの例（別の問いの例）：\n" +
    "「『2日目』と比べて、1日目との違いを知りたい。比較」\n" +
    "「『何分あれば』で、時間が「ある」の中身を聞いている。基準をはっきりさせたいなら定義、測り方なら方法・関連性」\n" +
    "最後の問いのあとには何も書かないでください。";
}
const numOf = k => { const j = QTYPES.findIndex(x => x.k === k); return j >= 0 ? `${j + 1} ` : ""; };
function sortHtml(c) {
  const qs = qsOf(c), esc = c.esc;
  if (!qs.length) return `<p class="hint">問いがありません。前の画面で問いを出そう。</p>`;
  const q = qs[sortAt] || qs[0], left = qs.filter(x => !x.k).length;
  const cnt = k => qs.filter(x => x.k === k).length;
  return `
    <p class="sort-pos2">問い <b>${sortAt + 1}</b> / ${qs.length}　<span>${left ? `あと ${left} 個` : "全部分けられた！ 次へ進もう"}</span></p>
    <div class="ring">
      ${Object.entries(RING).map(([k, [x, y]]) => {
        const t = QTYPES.find(z => z.k === k);
        return `<button type="button" class="kbox ring-c ${q.k === k ? "on" : ""} ${t ? "" : "unk"}" style="left:${x}%;top:${y}%;${kc(k)}" data-qtype="${sortAt}" data-k="${k}">
          ${t ? `<em>${QTYPES.indexOf(t) + 1}</em>` : ""}<b>${k === "方法・関連性" ? "方法・<br>関連性" : k === UNKNOWN ? "わから<br>ない" : k}</b>${t ? `<small>${({ "方法・関連性": "関係ある？", "先行研究": "調べた人は？" })[k] || KGUIDE[k][1].replace("〜って", "〜って<br>")}</small>` : ""}${cnt(k) ? `<i>${cnt(k)}</i>` : ""}</button>`;
      }).join("")}
      <div class="sort-card puck" data-sortcard><p class="puck-q" style="font-size:${puckSize(q.t)}px">${esc(q.t)}</p>${q.k ? `<em class="ktag" style="${kc(q.k)}">${esc(numOf(q.k) + q.k)}</em>` : `<small>はじく</small>`}</div>
    </div>
    <p class="hint sort-how">まん中の問いを、種類の方へ<b>はじく</b>（まわりの丸を押してもOK）。AIと違ってもOK。</p>
    <div class="sort-move">
      <button type="button" class="link" data-sortgo="prev" ${sortAt <= 0 ? "disabled" : ""}>← 前の問い</button>
      <button type="button" class="link" data-sortgo="next" ${sortAt >= qs.length - 1 ? "disabled" : ""}>次の問い →</button>
    </div>
    <ol class="sort-list">${qs.map((x, j) => `
      <li><button type="button" class="${j === sortAt ? "now" : ""}" data-sortgo="${j}"><b class="sort-no">${j + 1}</b><em class="ktag ${x.k ? "" : "none"}" style="${kc(x.k)}">${x.k ? esc(numOf(x.k) + x.k) : "まだ"}</em><span>${esc(x.t)}</span></button></li>`).join("")}
    </ol>`;
}
const guideTable = () => `
  <details class="kguide" open><summary>7種類の見方</summary>
    <table>${QTYPES.map((t, j) => `<tr><th style="${kc(t.k)}"><i></i>${j + 1} ${t.k}</th><td>${KGUIDE[t.k][0]}</td><td><b style="color:${t.c}">${KGUIDE[t.k][1]}</b><br><small>例：${KGUIDE[t.k][2]}</small></td></tr>`).join("")}</table>
  </details>`;
// 種類を決めて、カードを箱へ飛ばし、次のまだの問いへ
function sendTo(c, k) {
  if (sorting) return;
  const qs = qsOf(c).map(q => ({ ...q })), idx = sortAt;
  if (!qs[idx]) return;
  sorting = true;
  qs[idx].k = k;
  c.set("qs", qs);
  refreshNav(c, canNextMain(2, c));
  const card = c.app.querySelector("[data-sortcard]"), box = c.app.querySelector(`.kbox[data-k="${k}"]`);
  if (card && box) {
    const a = card.getBoundingClientRect(), b = box.getBoundingClientRect();
    card.style.transition = "transform .22s ease-in, opacity .22s ease-in";
    card.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.25)`;
    card.style.opacity = "0";
    box.classList.add("got");
  }
  const next = [...qs.keys()].slice(idx + 1).concat([...qs.keys()].slice(0, idx)).find(j => !qs[j].k);
  clearTimeout(sortTimer);
  sortTimer = setTimeout(() => { sorting = false; if (next !== undefined) sortAt = next; refreshSort(c); }, 240);
}
// はじく・ドラッグ（指でもマウスでも）
let drag = null;
if (typeof document !== "undefined") {
  document.addEventListener("pointerdown", e => {
    const card = e.target.closest?.("[data-sortcard]");
    if (!card || !ctxRef || sorting) return;
    drag = { card, x: e.clientX, y: e.clientY, t: Date.now(), id: e.pointerId };
    card.setPointerCapture?.(e.pointerId);
    card.style.transition = "transform .12s"; // 押したらすぐ小さく（周りの丸を隠さない）
    if (card.classList.contains("puck")) card.style.transform = "scale(.5)";
  });
  document.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.card.style.transform = `translate(${dx}px, ${dy}px) scale(${drag.card.classList.contains("puck") ? .5 : 1}) rotate(${dx / 30}deg)`;
    const k = Math.hypot(dx, dy) > 30 ? DIR8[(Math.round(Math.atan2(-dy, dx) / (Math.PI / 4)) + 8) % 8] : "";
    ctxRef.app.querySelectorAll(".kbox").forEach(b => b.classList.toggle("aim", b.dataset.k === k));
  });
  const end = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const { card, x, y } = drag; drag = null;
    const dx = e.clientX - x, dy = e.clientY - y;
    ctxRef?.app.querySelectorAll(".kbox.aim").forEach(b => b.classList.remove("aim"));
    if (Math.hypot(dx, dy) > 40 && ctxRef) { sendTo(ctxRef, DIR8[(Math.round(Math.atan2(-dy, dx) / (Math.PI / 4)) + 8) % 8]); return; }
    card.style.transition = "transform .15s"; card.style.transform = "";
  };
  document.addEventListener("pointerup", end);
  document.addEventListener("pointercancel", end);
}
function refreshSort(c) {
  const box = c.app.querySelector("[data-sort]");
  if (box) box.innerHTML = sortHtml(c);
}

function addQuestion(c, input, ai = false) {
  let t = String(input.value || "").trim();
  if (!t) return;
  if (!/[？?]$/.test(t)) t += "？"; // ルール4：「？」で終わる形に
  if (input.closest("[data-grow-add]")) { // 育てた問い（qs には入れない：7種類の画面の番号を変えないため）
    c.set("grown", [...grownOf(c), { t }]);
    input.value = "";
    c.rerender();
    setTimeout(() => c.app.querySelector("[data-grow-add] [data-qadd-input]")?.focus(), 30);
    return;
  }
  if (input.closest("[data-tut]")) { // 練習の問い（本番のリスト・順位には入れない）
    if (c.d.tutPhase !== "run") return;
    c.set("tutQs", [...tutOf(c), { t }]);
  } else {
    c.set("qs", [...qsOf(c), ai ? { t, k: "", a: 1 } : { t, k: "" }]);
  }
  input.value = ""; input.focus();
  refreshList(c);
}

function startRound(c) {
  c.set("qftPhase", "run");
  c.set("qftEnd", Date.now() + READY_MS + QFT_MIN * 60 * 1000);
  if (!String(c.d.odai || "").trim() || c.d.qftPhase === "run") c.set("odai", thinMemo(c) ? `論文のメモ＋${quest(1)}・${quest(2)}` : "論文のメモ");
  c.rerender(); window.scrollTo(0, 0); // スタートのボタンの位置のままだと、お題が上に隠れる
  setTimeout(() => c.app.querySelector("[data-qadd-input]")?.focus(), 50);
}

async function finishRound(c) {
  if (busy) return;
  busy = true;
  const n = ownN(qsOf(c));
  c.set("qftPhase", "done");
  c.set("rounds", (Number(c.d.rounds) || 0) + 1);
  c.set("rankN", n);
  c.set("rank", 0);
  c.rerender();
  try {
    const r = await c.scoreRank(n);
    c.set("rank", r.rank); c.set("rankTotal", r.total);
  } catch (e) {
    console.error(e);
    c.set("rank", -1);
  }
  busy = false;
  if (c.app.querySelector("[data-qresult]")) c.rerender();
}

// 上の帯（.top）の高さ。時間・入力の帯をその下にとめる
function fitTopH() {
  const h = document.querySelector(".top")?.offsetHeight;
  if (h) document.documentElement.style.setProperty("--top-h", `${h}px`);
}

// タイマー：画面に [data-timer] があるあいだ動く（data-timer="tut" は練習、"qft" は本番）
function ensureTick() {
  if (tickId) return;
  tickId = setInterval(() => {
    const el = document.querySelector("[data-timer]");
    if (!el || !ctxRef) { clearInterval(tickId); tickId = null; return; }
    const tut = el.dataset.timer === "tut";
    const total = (tut ? TUT_SEC : QFT_MIN * 60) * 1000;
    const left = Math.max(0, Number(ctxRef.d[tut ? "tutEnd" : "qftEnd"] || 0) - Date.now());
    const ready = left > total; // スタート直後の「3・2・1」
    const s = Math.ceil(Math.min(left, total) / 1000);
    el.textContent = ready ? String(Math.ceil((left - total) / 1000)) : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    el.classList.toggle("ready", ready);
    el.classList.toggle("hurry", !ready && s <= (tut ? 5 : 30));
    if (left <= 0) { clearInterval(tickId); tickId = null; tut ? finishTut(ctxRef) : finishRound(ctxRef); }
  }, 250);
}

// ---------- 練習（20秒）→ こんな問いでも全然いい（11/13 先生） ----------
function startTut(c) {
  c.set("tutPhase", "run");
  c.set("tutEnd", Date.now() + READY_MS + TUT_SEC * 1000);
  c.rerender(); window.scrollTo(0, 0); // スタートのボタンの位置のままだと、お題が上に隠れる
  setTimeout(() => c.app.querySelector("[data-qadd-input]")?.focus(), 50);
}
// 20秒たったら、本番と同じく自動で次の画面（こんな問いでも全然いい）へ
function finishTut(c) {
  if (c.d.tutPhase === "done") return;
  c.set("tutPhase", "done");
  c.go(2);
}
function tutStep(c) {
  const esc = c.esc, phase = c.d.tutPhase || "", qs = tutOf(c);
  const odai = `<div class="odai"><span>お題</span><b>${esc(TUT_ODAI)}</b></div>`;
  if (phase === "run") {
    if (Date.now() >= Number(c.d.tutEnd || 0)) { setTimeout(() => finishTut(c), 0); } // 途中で閉じた
    else ensureTick();
    setTimeout(fitTopH, 0);
    return `
      <div class="qft-run" data-tut>
        ${runSticky(c, { tut: true, n: qs.length, ph: "お題について、思いついた問いを入れて Enter", odai: TUT_ODAI })}
        <p class="qft-cap">出した問い（新しい順）</p><div data-qlist>${listHtml(qs, esc, { rev: true, del: false })}</div>
      </div>`;
  }
  if (phase === "done") return `
    <div data-tut>
      <p>練習はおわりました。次へ進もう。</p>
      ${odai}
      <p class="qft-cap">練習で出した問い</p><div data-qlist>${listHtml(qs, esc, { del: false })}</div>
    </div>`;
  // 12/6 先生：ゴールと流れ → QFTの見本（早送り）→「押すとお題が出て、20秒」→ 押すとお題が出て3・2・1。情報は本当に要ることだけ。
  // 順位・自動で進む・数に入らない などの種明かしは書かない（出てみて分かればよい）
  return `
    <div data-tut>
      <div class="share honban">
        <b>今日のゴール：冬休みに確かめる「自分の問い」を1つ見つける</b>
        <ol class="day-flow"><li>たくさん出す</li><li>分けて、育てる</li><li>1つ選ぶ</li></ol>
        <p>はじめから「いい問い」を1つ考えようとすると、手が止まります。まずは思いつくまま、<b>たくさん出す</b>。その中に、自分が本当に知りたいことが混ざっています。</p>
      </div>
      <p class="tut-lead"><b>QFT（1学期にやった問いづくり）</b>を思い出そう。</p>
      ${demoHtml()}
      <div class="share tut-how">
        <b>やってみよう</b>
        <p>ボタンを押すと、<b>お題が1つ</b>出ます。そのお題について、<b>${TUT_SEC}秒</b>で問いをできるだけたくさん出そう。<b>単純なものでも大丈夫。とにかく数が大事！</b></p>
      </div>
      <div class="qstart"><button type="button" class="btn primary big" data-tut-start>お題を出す（${TUT_SEC}秒）</button></div>
    </div>`;
}
// ---------- QFTの見本（12/6 先生）：QFTそのもののやり方を思い出すための例。動かさず、ひと目で読める形 ----------
// アプリの操作（打って Enter）は、次のカレーの20秒で体験しながら覚える。
// ルールの文章のかわりに、問いの例と「こうしない→こうする」を2つ（いちばん破られやすい②答えない・④？で終わる）
const DEMO_ODAI = "雨の日は、眠くなる";
const DEMO_QS = ["なぜ眠くなる？", "晴れの日は？", "気圧のせい？", "犬や猫も眠くなる？", "雨の音がいいの？", "眠くならない人もいる？", "授業中だけ？", "雪の日は？"];
// 12/6 先生：読み飛ばされないよう、緑の枠で「例えば…」→ お題 → 一言 → 番号つきの問い → ポイント（？で終わる文に・✕→○ 2行）
const demoHtml = () => `
  <div class="qft-demo">
    <p class="demo-label">例えば…</p>
    <p class="demo-odai">お題：<b>${DEMO_ODAI}</b></p>
    <p class="demo-lead">このお題に沿って、思いつく疑問をどんどん作っていこう。</p>
    <ol class="demo-qs">${DEMO_QS.map(q => `<li>${q}</li>`).join("")}</ol>
    <div class="demo-point">
      <p class="demo-point-h">ポイント：大事なのは、「？」で終わる文にすること！</p>
      <p><span class="ng">✕ それは気圧のせいだよ</span>→<span class="ok">○ 気圧のせい？</span><small>答えずに、問いにする</small></p>
      <p><span class="ng">✕ 雨の日は眠い気がする</span>→<span class="ok">○ 雨の日はみんな眠い？</span><small>思ったことも、問いの形に</small></p>
    </div>
  </div>`;

function tutExamples(c) {
  const esc = c.esc, mine = tutOf(c);
  return `
    <div class="tut-count"><p class="tc-n">${TUT_SEC}秒で <b>${mine.length}</b> 個</p>
      <p>${mine.length >= 3 ? "いいペース！ 本番もこの調子で。" : mine.length ? "出せたね。次は、もっと気軽にどんどん。" : "だいじょうぶ。下の例を見てみよう。"}</p></div>
    <div class="odai"><span>お題</span><b>${esc(TUT_ODAI)}</b></div>
    <div class="qft-cols">
      <div><p class="qft-cap">たとえば</p><ul class="qlist ex">${TUT_EX.map(t => `<li><span>${esc(t)}</span></li>`).join("")}</ul></div>
      <div class="tut-mine"><p class="qft-cap">あなたが練習で出した問い</p>${mine.length ? listHtml(mine, esc, { del: false }) : `<p class="hint">出せなくてもだいじょうぶ。</p>`}</div>
    </div>
    <p>短くても、ふざけているように見えても、答えが分かりそうでも、<b>問いは問い</b>。</p>
    <p class="qft-cap">もちろん、こんな問いもOK（問いには種類があります）</p>
    <p class="kinds-hint">困ったら、<b>太字のことば</b>を使ってみよう（全部の種類を出さなくてOK）</p>
    <ul class="qlist ex kinds">${TUT_EX2.map(([k, a, w, b]) => `<li><span>${esc(a)}<b class="kw" style="color:${QTYPES.find(x => x.k === k)?.c || "inherit"}">${esc(w)}</b>${esc(b)}</span><em class="ktag" style="${kc(k)}">${esc(k)}</em></li>`).join("")}</ul>
    <div class="share honban"><b>次は本番。お題は、あなたが論文を読んで書いたメモです。</b><p>この調子で、どんどん出そう。</p></div>`;
}

// Enter で追加（日本語の変換中の Enter は無視）
if (typeof document !== "undefined") {
  document.addEventListener("keydown", e => {
    const input = e.target.closest?.("[data-qadd-input]");
    if (!input || e.key !== "Enter" || e.isComposing || e.keyCode === 229 || !ctxRef) return;
    e.preventDefault();
    addQuestion(ctxRef, input, !!input.closest("[data-ai-add]"));
  });
}

function focusBox(c, compact = false) {
  const L1 = c.prev("L01"), R3 = c.prev("R03"), esc = c.esc;
  return `
    <div class="recap ${compact ? "compact" : ""}">
      <div class="tc-row"><span>説（第1回）</span><b>${esc(L1.setsu || "—")}</b></div>
      <div class="tc-row big"><span>論文で分かったこと</span><b>${esc(memoText(R3, "wakatta") || "—").replace(/\n/g, "<br>")}</b></div>
    </div>`;
}

// ---------- 本番のお題（12/6 先生）：あなたが論文を読んで書いたメモ（Quest 3 の「分かったこと」）そのもの ----------
// 1文に直す段・お題の AI はなくした（問いを出す前に一仕事させない。メモのほうが手がかりが多く問いが出やすい）
// メモが少ない生徒（読んでこなかった生徒も）は、本番の前に論文を開いて読み、「分かったこと」を1行以上足すと進める。
// その生徒には Quest 1・2 の記録もお題に足す。メモが十分な生徒は、練習からそのまま本番へ（何も出さない）
const cleanSetsu = v => { let t = String(v || "").trim(); if (t.includes("\t")) t = t.split("\t").pop().trim(); return t.replace(/\s+/g, " "); };
const MEMO_MIN = 60; // これより短いと「少ない」（Quest 3 の分かったこと・全部の論文の合計）
// 貼りつけで文の途中が切れた短いかけら（12字未満で、句点・かっこ・？で終わらない行）だけ、次の行とつなぐ。
// メモはふつう1行に1つなので、それ以外はつながない
const joinLines = t => String(t || "").split(/\n/).map(x => x.trim()).filter(Boolean)
  .reduce((a, x) => { const l = a[a.length - 1]; if (l && [...l].length < 12 && !/[。．.!！?？」』）)]$/.test(l)) a[a.length - 1] += x; else a.push(x); return a; }, []).join("\n");
const memoLenR3 = c => { const R3 = c.prev("R03"); return ["wakatta", "wakatta2", "wakatta3"].map(k => String(R3[k] || "").replace(/\s/g, "")).join("").length; };
const thinMemo = c => memoLenR3(c) < MEMO_MIN;
function papersOf(c) {
  const R3 = c.prev("R03"), L3 = c.prev("L03");
  return [["p1Url", "p1Doi", "①"], ["p2Url", "p2Doi", "②"], ["p3Url", "p3Doi", "③"]]
    .map(([u, d, no]) => ({ no, url: R3[u] || L3[u] || "", raw: R3[d] || L3[d] || "" })).filter(p => p.url || p.raw);
}
// 12/6 先生：論文がない（開けない）こと自体が問題なので、素通りさせない。探して読み、メモ（分かったこと・疑問のどちらか）を書き足せたら進める
const SEARCH = [["Google Scholar", q => `https://scholar.google.co.jp/scholar?hl=ja&q=${encodeURIComponent(q)}`], ["J-STAGE", q => `https://www.jstage.jst.go.jp/result/global/-char/ja?globalSearchKey=${encodeURIComponent(q)}`], ["CiNii", q => `https://cir.nii.ac.jp/all?q=${encodeURIComponent(q)}`]];
const added = c => !!(String(c.d.memoW || "").trim() || String(c.d.memoK || "").trim());
const needAdd = c => thinMemo(c) && !added(c);
const odaiReady = c => !needAdd(c);
// お題＝メモ。見出しは1回ずつ、文章のまま
function odaiContent(c) {
  const esc = c.esc, R3 = c.prev("R03"), R1 = c.prev("R01"), R2 = c.prev("R02"), thin = thinMemo(c);
  const ps = [["wakatta", "①"], ["wakatta2", "②"], ["wakatta3", "③"]].filter(([k]) => String(R3[k] || "").trim());
  const parts = ps.map(([k, no]) => [ps.length > 1 ? `論文${no}で分かったこと` : "論文で分かったこと", joinLines(R3[k])]);
  if (String(c.d.memoW || "").trim()) parts.push(["今日、論文を読んで分かったこと", c.d.memoW]);
  if (String(c.d.memoK || "").trim()) parts.push(["今日、読みながら気になったこと", c.d.memoK]);
  if (thin) {
    if (String(R1.kanji || "").trim()) parts.push([`${quest(1)}：一歩をやって感じたこと`, R1.kanji]);
    if (String(R2.kokoro || "").trim()) parts.push([`${quest(2)}：心に残った所`, R2.kokoro]);
  }
  if (!parts.length) parts.push(["説（第1回）", cleanSetsu(c.prev("L01").setsu) || "—"]);
  return `<div class="odai-memo">${parts.map(([h, t]) => `<div><small>${esc(h)}</small><p>${esc(String(t).trim()).replace(/\n+/g, "<br>")}</p></div>`).join("")}</div>`;
}
function addMemoBlock(c) {
  const ps = papersOf(c), q = String(c.prev("L03").kensaku || c.prev("R03").kensaku || "").trim();
  return `
    <div class="share add-memo">
      <b>まず、論文を読んでメモを足そう</b>
      ${ps.length
        ? `<p>論文を開いて、<b>要旨と図</b>を中心に読もう。分かったことや疑問など、<b>新しいことが書き足せたら、改めて本番に進もう</b>。</p>
      ${snapFirst("論文")}
      <div class="searchbtns">${ps.map((p, j) => `<button type="button" class="btn ghost" data-open-paper="${j}">論文${p.no}を右半分に開く ↗</button>`).join("")}</div>`
        : `<p><b>読む論文がまだ見つかっていません。</b>第3回と同じように探して、1本読んでみよう。見つからないときは、先生に声をかけよう。分かったことや疑問など、<b>新しいことが書き足せたら、改めて本番に進もう</b>。</p>
      ${snapFirst("論文")}
      <div class="searchbtns">${SEARCH.map(([n, u], j) => `<button type="button" class="btn ghost" data-search="${j}">${n}${q ? `で「${c.esc(q)}」を探す` : "を開く"} ↗</button>`).join("")}</div>
      ${c.field("paperNew", "読んだ論文のURL（見つかったら）", { type: "text", placeholder: "https://…" })}`}
      <div class="qft-cols">
        <div>${c.field("memoW", "分かったこと（1行に1つ）", { rows: 4 })}</div>
        <div>${c.field("memoK", "読みながら気になったこと・疑問", { rows: 4 })}</div>
      </div>
    </div>`;
}
function refreshStart(c) {
  const ok = odaiReady(c);
  const st = c.app.querySelector("[data-qft-start]"); if (st) st.disabled = !ok;
  const msg = c.app.querySelector("[data-odai-need]"); if (msg) msg.hidden = ok;
  const box = c.app.querySelector(".odai-box .odai-memo"); if (box) box.outerHTML = odaiContent(c); // 足したメモも、お題にすぐ入る
}

// ---------- 問いを育てる（12/5 先生）：QFTは出すだけでは粗い短文がふつう。磨く段は必須 ----------
// まだしぼらない（しぼるのは第5回の計画）。ワクワクする、自分が確かめたい問いに育てる
// ★は qs の各問いに st:1。育てた問いは grown（[{t}]）。7種類に分ける画面の番号を変えないよう qs には入れない
const STAR_MAX = 3;
const grownOf = c => Array.isArray(c.d.grown) ? c.d.grown : [];
const WAZA = [
  { k: "くっつける", how: "2つの問いを1つにする", ex: "「なぜ2日目がおいしい？」＋「シチューでも同じ？」→「シチューも、カレーと同じ理由で2日目がおいしくなる？」" },
  { k: "くらべる", how: "意外な相手と比べる", ex: "「2日目はおいしい？」→「2日目のおいしさは、カレーとみそ汁で違う？」" },
  { k: "ひらく", how: "はい・いいえで答える問いを、「なぜ」「どのように」の問いに", ex: "「2日目はおいしい？」→「寝かせると、カレーの中で何が起きている？」" }
];
function growStep(c) {
  const esc = c.esc, d = c.d, qs = qsOf(c), grown = grownOf(c), n = qs.filter(q => q.st).length;
  const groups = TYPE_ORDER.map(k => ({ k, items: qs.map((q, idx) => ({ ...q, idx })).filter(q => (q.k || UNKNOWN) === k) })).filter(g => g.items.length);
  return `
    <p>出した問いを、もっと<b>「知りたい！」と思える問い</b>に育てよう。</p>
    <p class="step-lead"><b>① 気になる問いに★をつけよう</b>（${STAR_MAX}つまで）</p>
    <div class="qgroups">${groups.map(g => {
      const t = QTYPES.find(x => x.k === g.k);
      return `<div class="qg" style="${kc(g.k)}"><div class="qg-h">${t ? `${QTYPES.indexOf(t) + 1} ${t.k}を問う` : g.k}<span>${g.items.length}</span></div>
        ${g.items.map(q => `<button type="button" class="qpick star ${q.st ? "on" : ""}" data-star="${q.idx}"><i>${q.st ? "★" : "☆"}</i>${esc(q.t)}</button>`).join("")}</div>`;
    }).join("")}</div>
    <p class="hint" data-star-max hidden>★は${STAR_MAX}つまで。ほかを外してからつけよう。</p>
    <p class="step-lead"><b>② 育て方の技</b></p>
    <div class="waza">${WAZA.map(w => `<div class="waza-card"><b>${w.k}</b><span>${w.how}</span><small>例：${esc(w.ex)}</small></div>`).join("")}</div>
    ${n ? `<div class="star-box"><small>★の問い</small>${qs.filter(q => q.st).map(q => `<p>★ ${esc(q.t)}</p>`).join("")}</div>` : ""}
    <p class="step-lead"><b>③ AIと壁打ちしよう</b>　AIは問いを作らず、質問してくれます。答えながら考えよう。</p>
    ${c.promptBox(promptGrow(c))}
    <p class="step-lead"><b>④ 育てた問いを書こう</b>（1つ以上）</p>
    <div data-grow-add>${addBox("育てた問いを足す", "技を使って育てた問いを入れて Enter")}</div>
    <p class="qft-cap">育てた問い</p>
    ${grown.length ? `<ol class="qlist grown">${grown.map((g, j) => `<li><span>${esc(g.t)}</span><em class="taggrow">育てた</em><button type="button" class="qdel" data-gdel="${j}" aria-label="消す">×</button></li>`).join("")}</ol>` : `<p class="hint">まだありません。</p>`}
    <p class="hint">答えを知りたくて、ワクワクする問いになった？</p>`;
}
// 12/7 先生：一人で育てるのはむずかしい → AIと壁打ちする（分類と同じチャットの続き）。
// 流れ：①お気に入りを番号で聞く（考えずに答えられる）→ ②どこが面白いのかを1つ推測して聞く（はい／いいえ）
// → ③技を1つ使った方向を1つだけ（問いの文は作らない）→ ④自分の言葉で書かせ、よいところ1つ・よくする点1つ。
// 分かれ道：わからない→2択／推測が2回はずれたら一言で聞く／生徒が自分から話したらついていく
function promptGrow(c) {
  const stars = qsOf(c).filter(q => q.st);
  return "続きです。ここからは②の、問いを育てる壁打ちです。①の書き方の決まりは使わず、ふつうの話し言葉で、やさしく答えてください。\n" +
    "さっきの問いのうち、気になるものに★をつけました。\n" +
    `★の問い：\n${stars.length ? stars.map((q, j) => `${j + 1}. ${tail(q.t)}`).join("\n") : "（★をつけると、ここに入ります）"}\n` +
    "これから、★の問いを「育てて」、自分がもっと知りたくなる新しい問いを作りたいです。育て方の技は3つです。\n" +
    WAZA.map(w => `・${w.k}：${w.how}`).join("\n") + "\n" +
    "あなたは私の壁打ち相手です。次の順で、1回に1つずつ進めてください。\n" +
    `1. まず、★の問いを番号つきでそのまま並べて見せてから、いちばん気に入っているのはどれか、番号で聞いてください。${stars.length === 1 ? "（★が1つだけなので、この手順はとばして2から始めてください）" : ""}\n` +
    "2. 私が答えたら、選んだ問いをそのまま書いてから、私がその問いのどこを面白いと感じていそうか、1つだけ推測して「〜のところが面白いのかな？」と聞いてください。\n" +
    "3. 私が「はい」なら、技を1つ使った育て方の方向を1つだけ提案してください（例：残りの問いの「〜」と掛け合わせる、意外な相手と比べる、「なぜ」「どのように」にする）。問いの文そのものは作らないでください。\n" +
    "4. 私が方向を気に入ったら、まず自分の言葉で問いを書くよう促してください。私が書いたら、よいところを1つ伝えてから、意味を変えずに自然でスッキリした形に整えた案を2〜3個、番号つきで出してください。それぞれ、どんなことを知りたい問いなのかを一言そえて、「選んでも、自分で直してもいいよ。これでよければアプリに書こう」と伝えてください。\n" +
    "決まり：\n" +
    "・1回の返事は2〜3文まで（問いを並べた部分は数えない）。やさしく、短く。\n" +
    "・最初から問いの文を作らない。私が一度自分で書いたあとなら、案を出してよい。\n" +
    "・私が「例えば？」と2回聞いたり、2回書けなかったりしたら、それまでの話をもとに問いの案を2〜3個出して、選ぶか自分で直すよう促す。\n" +
    "・私が「わからない」と言ったら、2択にして聞く。推測が2回はずれたら、どこが気になるか一言で聞く。\n" +
    "・私が自分から話したいことを話したら、順番にこだわらず、それについていく。\n" +
    `・★が1つだけのときは、「くっつける」のかわりに「くらべる」か「ひらく」の方向を出す。`;
}
function toggleStar(c, idx) {
  const qs = qsOf(c).map(q => ({ ...q })), q = qs[idx];
  if (!q) return;
  if (!q.st && qs.filter(x => x.st).length >= STAR_MAX) { const m = c.app.querySelector("[data-star-max]"); if (m) m.hidden = false; return; }
  if (q.st) delete q.st; else q.st = 1;
  c.set("qs", qs);
  c.rerender();
}

// ---------- AIに見てもらう（12/5 先生）：アプリが依頼文を作り、生徒が Gemini に送る。そのまま対話してよい ----------
// 書き直させない。条件は「小さな問い」＋「大きな問いに育ちそうか」。切り口は問いの形にしない（丸写しを防ぐ）
function promptEval(c) {
  const d = c.d;
  return "続きです。最後に③です。問いを育てたあと、冬休みに確かめる問いを1つ選び、予想を書きました。ここでは壁打ちの進め方は使わず、次の頼みに答えてください。\n" +
    `問い：「${tail(d.toi) || "（問い）"}」\n予想：「${tail(d.yosou) || "（予想）"}」\n` +
    "この問いを書き直さずに、次の2つをしてください。\n" +
    "1. 次の4つの観点で ◎・○・△ をつけ、理由を20字以内で書いてください。「観点｜評価｜理由」の表にしてください。" +
    "①冬休みに自分で少しでも確かめられそうか　②検索するだけで答えが出てしまわないか　③答えを知りたくなる、ワクワクする問いか　④もっと大きな問いに育ちそうか\n" +
    "2. この問いをもっと面白くする考え方の方向を、それぞれ違う切り口で5つ出してください。問いそのものは書かず、「切り口｜こう考えてみては（30字以内）」の表にしてください。\n" +
    "表のあとには「気になったことがあれば、このチャットで質問してください。」とだけ書いてください。";
}

// 画面0：班で論文を紹介（Quest 3 の共有。11/10 先生）
function shareStep(c) {
  const R3 = c.prev("R03"), esc = c.esc;
  const ps = [1, 2, 3].map(n => ({ no: "①②③"[n - 1], url: String(R3[`p${n}Url`] || "").trim() })).filter(p => p.url);
  const host = u => { try { return new URL(u).hostname; } catch { return u; } };
  const qs3 = ["q1", "q2", "q3"].map(k => String(R3[k] || "").trim()).filter(Boolean);
  return `
    <p>${quest(3)}で読んだ論文を、班で紹介し合おう。</p>
    <div class="recap">
      <div class="tc-row"><span>読んだ論文</span><b>${ps.length ? ps.map(p => `論文${p.no}　${esc(host(p.url))}`).join("<br>") : "—"}</b></div>
      <div class="tc-row"><span>分かったこと</span><b>${esc(memoText(R3, "wakatta") || "—").replace(/\n/g, "<br>")}</b></div>
      <div class="tc-row"><span>確かめてみたいこと</span><b>${qs3.length ? qs3.map(esc).join("<br>") : "—"}</b></div>
    </div>
    <div class="share">
      <b>話す人（1分くらい）</b>
      <ol class="todo">
        <li>どんな論文？（誰に・何を・どうやって調べた研究か）</li>
        <li>何が分かった？</li>
        <li>読みながら「えっ？」と思ったこと・確かめてみたいこと</li>
      </ol>
      <p class="hint">全部読めていなくてもOK。読めたところまでを話そう。話し終わったら、話した人が「ありがとう！じゃあ次、〇〇さん」と次の人を指名します。</p>
    </div>
    ${c.field("hanMemo", "班で出たこと・友だちの論文で気になったこと（なくてもOK）", { rows: 2 })}`;
}

export const L04 = {
  id: "L04",
  no: 4,
  title: "論文から、自分の問いを育てる", // 12/7 先生：計画は第5回へ移したので題を変えた
  mapAt: 3, // 問い（提出すると「計画」へ）
  after: "R03", // Quest 3 を出すと開く（先に進みたい生徒は空白期間にもできる）
  uses: ["L01", "L03", "R03"],
  steps: [
    { title: "班で論文を紹介", mins: 6 },
    { title: "問いをたくさん出してみよう" }, // 20秒で自動で終わるので目安の分は出さない（12/6 先生）
    { title: "こんな問いでも、全然いい", mins: 1 },
    { title: "問いを出す（タイムアタック）", mins: 7 },
    { title: "問いを7種類に分ける", mins: 6 },
    { title: "問いを育てる", mins: 8 },
    { title: "問いを1つ選んで、予想する", mins: 5 },
    { title: "AIに見てもらう（なくてもOK）", mins: 6 },
    { title: "提出", mins: 2 }
  ],
  geminiKey: "gcis_gemini_L04",

  render(i, c) {
    ctxRef = c;
    seedFromR03(c);
    // 12/5：0 班で紹介／1 練習／2 例／3 問いを出す／4 7種類／5 育てる／6 1つ選ぶ＋予想／7 AIに見てもらう／8 提出
    // （計画と Gemini の指摘は第5回へ。「AIで広げる」は外した）
    return [shareStep, tutStep, tutExamples, c => renderMain(0, c), c => renderMain(2, c), growStep,
      c => renderMain(3, c), c => renderMain(5, c), c => renderMain(6, c)][i](c);
  },
  // 練習は20秒たつと自動で進む
  canNext(i, c) {
    if (i === 1) return c.d.tutPhase === "done";
    if (i === 3) return canNextMain(0, c);
    if (i === 4) return canNextMain(2, c);
    if (i === 5) return grownOf(c).length > 0;
    if (i === 6) return !!(c.v("toi") && c.v("yosou"));
    return true;
  },
  need(i, c) {
    if (i === 5) return ["育てた問い"];
    if (i === 6) return [!c.v("toi") && "選んだ問い", !c.v("yosou") && "予想"].filter(Boolean);
    return [];
  },
  onClick(t, c) {
    if (t.closest("[data-tut-start]")) { startTut(c); return true; }
    const op = t.closest("[data-open-paper]");
    if (op) { const p = papersOf(c)[Number(op.dataset.openPaper)]; if (p) openPaper(paperOpenUrl(p)); return true; }
    const sr = t.closest("[data-search]");
    if (sr) { const q = String(c.prev("L03").kensaku || c.prev("R03").kensaku || "").trim(); const [, u] = SEARCH[Number(sr.dataset.search)]; openPaper(q ? u(q) : u("").replace(/[?&][^=]*=$/, "")); return true; }
    const st = t.closest("[data-star]");
    if (st) { toggleStar(c, Number(st.dataset.star)); return true; }
    const gd = t.closest("[data-gdel]");
    if (gd) { c.set("grown", grownOf(c).filter((_, j) => j !== Number(gd.dataset.gdel))); c.rerender(); return true; }
    const gp = t.closest("[data-gpick]");
    if (gp) {
      const g = grownOf(c)[Number(gp.dataset.gpick)];
      if (g) { c.set("toi", g.t); const inp = c.app.querySelector('[data-key="toi"]'); if (inp) inp.value = g.t; }
      c.app.querySelectorAll(".qpick").forEach(b => b.classList.toggle("on", b === gp));
      refreshNav(c, !!(c.v("toi") && c.v("yosou")));
      return true;
    }
    return onClickMain(t, c);
  },
  onInput(el, c) { if (el.dataset.key === "memoW" || el.dataset.key === "memoK") refreshStart(c); },
  onReset() { sortAt = -1; }, // 先生用のやり直し（student.js）
  // 本番の8画面のころの記録（0 班／1 問い／2 AIで広げる／3 7種類／4 1つ選ぶ／5 計画／6 指摘／7 提出）を、今の9画面に合わせる。
  // 練習は済んだことにする。1つ選んだあとの人も「育てる」（必須）からやり直す。提出済みは提出のまま
  // 新しい記録は練習を始めると tutPhase があり、始める前は画面0〜1（どちらの並びでも同じ番号）なので動かない
  // （開発版で10画面のときに試した先生の記録は、「先生用：…やり直す」で消す）
  migrate(n) {
    if (!n || n.data?.tutPhase) return;
    const st = n.step || 0;
    if (st === 0 || (st === 1 && !n.data?.qftPhase)) return;
    n.data.tutPhase = "done";
    n.step = n.submitted ? 8 : st === 1 ? 3 : st <= 3 ? 4 : 5;
  }
};

// 第4回の本体（画面4〜10。番号は班の紹介・練習を足す前のまま 0〜6）
const L04Main = {
  render(i, c) {
    const { field, promptBox, chips, esc, d } = c;
    const qs = qsOf(c);

    if (i === 0) {
      const phase = d.qftPhase || "";
      if (phase === "run" && Date.now() >= Number(d.qftEnd || 0)) setTimeout(() => finishRound(c), 0); // 途中で閉じた
      const rules = `
        <div class="share">
          <b>QFTの4つのルール</b>
          <ol class="todo">
            <li>できるだけたくさんの問いをつくる（量が大事。質はあとから）</li>
            <li>問いを評価したり、答えたりしない</li>
            <li>思いついたとおりに書く</li>
            <li>意見や主張は「？」で終わる形に直す（「？」がないと自動でつきます）</li>
          </ol>
        </div>`;
      if (phase === "run") {
        ensureTick();
        // 11/11 先生：説・論文のメモが長いと、時間と入力欄が画面の外に出て問いが打てなかった。
        // 時間・入力・個数を上にとめ、説と論文は高さを決めた箱の中でスクロール。出した問いは新しい順
        setTimeout(fitTopH, 0);
        return `
          <div class="qft-run">
            ${runSticky(c, { tut: false, n: ownN(qs), ph: "メモを見て、思いついた問いを入れて Enter", odai: "あなたのメモ（すぐ下）", below: odaiContent(c) })}
            <p class="qft-cap">出した問い（新しい順）</p><div data-qlist>${listHtml(qs, esc, { rev: true })}</div>
          </div>`;
      }
      if (phase === "done") {
        const r = Number(d.rank) || 0, n = Number(d.rankN) || ownN(qs), v = verdict(r, Number(d.rankTotal) || 0, n);
        return `
                <div class="qresult" data-qresult>
            <p class="eyebrow">${d.rounds > 1 ? `${d.rounds}回目の` : ""}結果</p>
            <div class="qr-n"><b>${n}</b>個</div>
            <div class="qr-big">${r === 0 ? "集計中…" : v.big}</div>
            ${r !== 0 && v.sub ? `<p>${v.sub}</p>` : ""}
            ${r < 0 ? `<p class="hint">順位を出せませんでした（通信）。問いはちゃんと残っています。</p>` : ""}
            <button type="button" class="btn" data-qft-retry>もう一度チャレンジ（${QFT_MIN}分）</button>
          </div>
          <div data-qlist>${listHtml(qs, esc)}</div>`;
      }
      return `
        <p class="okay-big">いよいよ本番</p>
        <p>さっきの「<b>${TUT_ODAI}</b>」にあたる<b>お題</b>は、今度は<b>あなたが論文を読んで書いたメモ</b>です。メモの中の言葉や文から、どんどん問いにしよう。</p>
        ${thinMemo(c) ? addMemoBlock(c) : ""}
        <div class="odai-box"><p class="odai-box-h">お題：あなたのメモ</p>${odaiContent(c)}</div>
        <div class="qstart"><button type="button" class="btn primary big" data-qft-start ${odaiReady(c) ? "" : "disabled"}>スタート（${QFT_MIN}分）</button>
          <p class="hint" data-odai-need ${odaiReady(c) ? "hidden" : ""}>メモを書き足すと、スタートできます。</p></div>`;
    }

    if (i === 1) return `
      ${d.odai ? `<div class="odai small"><span>お題</span><b>${esc(d.odai)}</b></div>` : ""}
      <p>自分の問いを出したら、<b>AIに別の角度の問いを足してもらおう</b>。足さなくてもOK。</p>
      ${promptBox(promptAdd(c), { first: true })}
      <p>気に入った問いがあったら、<b>自分の言葉に直して</b>足そう（順位には入りません）。</p>
      <div data-ai-add>${addBox("足す")}</div>
      <div data-qlist>${listHtml(qs, esc)}</div>`;

    if (i === 2) {
      if (sortAt < 0 || sortAt >= qs.length) { const f = qs.findIndex(q => !q.k); sortAt = f >= 0 ? f : 0; }
      return `
        <p class="step-lead"><b>① AIに分析を手伝ってもらおう</b>　あなたの問いが7種類のどれに近いか、理由つきで返ってきます。</p>
        ${promptBox(promptSort(c), { first: true })}
        <p class="step-lead"><b>② 自分で分けよう</b>　AIの返事を右に見ながら、1つずつ。迷ったら「${UNKNOWN}」でOK。</p>
        <div data-sort>${sortHtml(c)}</div>
        ${guideTable()}`;
    }

    if (i === 3) {
      const groups = TYPE_ORDER.map(k => ({ k, items: qs.map((q, idx) => ({ ...q, idx })).filter(q => (q.k || UNKNOWN) === k) })).filter(g => g.items.length);
      return `
        <p><b>いちばん答えを知りたい問いを1つ</b>選ぼう（押すと下に入ります）。育てた問いでも、もとの問いでもOK。</p>
        ${grownOf(c).length ? `<div class="qg grown-g"><div class="qg-h">育てた問い<span>${grownOf(c).length}</span></div>
          ${grownOf(c).map((g, j) => `<button type="button" class="qpick ${d.toi && tail(d.toi) === tail(g.t) ? "on" : ""}" data-gpick="${j}">${esc(g.t)}</button>`).join("")}</div>` : ""}
        <div class="qgroups">${groups.map(g => {
          const t = QTYPES.find(x => x.k === g.k);
          return `<div class="qg" style="${kc(g.k)}"><div class="qg-h">${t ? `${QTYPES.indexOf(t) + 1} ${t.k}を問う` : g.k}<span>${g.items.length}</span></div>
            ${g.items.map(q => `<button type="button" class="qpick ${d.toi && tail(d.toi) === tail(q.t) ? "on" : ""}" data-qpick="${q.idx}">${esc(q.t)}</button>`).join("")}</div>`;
        }).join("")}</div>
        ${field("toi", "選んだ問い（言葉を直してOK）", { type: "line", qmark: true, hint: "冬休みに、自分で少しでも確かめられそう？" })}
        ${field("yosou", "予想：【誰が・何が】は【どうなる】と思う？", { rows: 2, chips: YOSOU_CHIPS, placeholder: "例：高校生も、カフェくらいの音があると、無音のときより計算問題を速く解けると思う。" })}`;
    }

    if (i === 4) {
      const k = typeOfToi(c);
      return `
        <div class="recap"><div class="tc-row big"><span>選んだ問い${k && k !== UNKNOWN ? ` <em class="ktag" style="${kc(k)}">${esc(numOf(k) + k)}</em>` : ""}</span><b>${esc(d.toi || "—")}</b></div></div>
        ${field("yosou", "① 予想：【誰が・何が】は【どうなる】と思う？", { rows: 2, hint: "答えを予想してから調べ方を決めよう（1学期 第4回）", chips: YOSOU_CHIPS, placeholder: "例：高校生も、カフェくらいの音があると、無音のときより計算問題を速く解けると思う。" })}
        <div data-plan>${planHtml(c)}</div>
        ${field("nani", "④ この調べ方で、何を確かめる？", { rows: 2, placeholder: "例：雑音ありとなしで、同じ問題を解いた数を比べる" })}
        <div class="share"><b>⑤ 1月までの計画</b><p>まず<b>序の口</b>を小さくやってみて（12/14まで）、第5回で途中経過を見て、<b>対象を広げて冬休みに</b>しっかりやります。</p></div>
        ${field("yotei", "序の口：12/14までにやること（小さく・具体的に。いつ・どこで・だれと・どうやって）", { rows: 3, placeholder: "例：12/9に家で、無音と雑音で15分ずつ計算問題を2回。まず自分で試して、問題の量と時間を確かめる" })}
        ${field("yotei2", "冬休みにやること（対象を広げて。大まかでOK）", { rows: 3, placeholder: "例：クラスの友だち10人に同じことをやってもらい、無音と雑音で比べる" })}
        ${field("hitsuyou", "必要なもの・協力してくれる人", { rows: 2, placeholder: "例：計算問題（同じ難しさのもの）、タイマー、雑音の音源" })}
        ${field("kuraberu", "何と比べる？", { type: "line", placeholder: "例：無音のとき" })}
        ${field("anzen", "気をつけること（人に聞く・写真を撮るとき）", { rows: 2, hint: "書き出しを押すと入ります", chips: ANZEN_CHIPS })}
        <p class="hint">書けたら次へ。AIに見てもらいます。</p>`;
    }

    if (i === 5) return `
      <div class="recap"><div class="tc-row big"><span>選んだ問い</span><b>${esc(d.toi || "—")}</b></div><div class="tc-row"><span>予想</span><b>${esc(d.yosou || "—")}</b></div></div>
      <p>選んだ問いを、<b>AIに見てもらおう</b>（なくてもOK）。</p>
      ${promptBox(promptEval(c))}
      <div class="share"><b>AIと話してみよう</b><p>返事を見て、気になったことは<b>同じチャットで質問してOK</b>。決めるのは自分です。</p></div>
      ${field("toi", "問いを直したくなったら（そのままでもOK）", { type: "line", qmark: true })}
      ${field("yosou", "予想", { rows: 2 })}`;

    // i === 6：提出
    const picked = qs.find(q => tail(q.t) === tail(d.toi));
    return `
      <div class="themecard">
        <div class="tc-row"><span>出した問い</span><b>${qs.length}個</b></div>
        <div class="tc-row"><span>育てた問い</span><b>${grownOf(c).length ? grownOf(c).map(g => esc(g.t)).join("<br>") : "—"}</b></div>
        <div class="tc-row big"><span>選んだ問い${picked?.k && picked.k !== UNKNOWN ? `（${esc(picked.k)}）` : ""}</span><b>${esc(d.toi || "—")}</b></div>
        <div class="tc-row"><span>予想</span><b>${esc(d.yosou || "—")}</b></div>
      </div>
      <div class="share"><b>次は ${quest(4)}：2人に聞いてみよう（12/14まで）</b><p>選んだ問いを、<b>学校の先生</b>と、<b>友だちか家族</b>に話して、予想を聞いてみよう。聞いたら、その日のうちに${quest(4)}に書こう。</p></div>
      ${c.submitted ? `<p class="okmsg">提出済み ✓　あとから直しても自動で保存されます。</p>` : ""}`;
  },

  canNext(i, c) {
    const qs = qsOf(c);
    if (i === 0) return c.d.qftPhase === "done" && qs.length >= MIN_Q;
    if (i === 1) return qs.length >= MIN_Q;
    if (i === 2) return qs.length >= MIN_Q && qs.every(q => q.k);
    if (i === 3) return !!c.v("toi");
    if (i === 4) return !!(c.v("yosou") && BUNSEKI.every(b => c.d[b.key]) && c.v("houhou") && c.v("nani") && c.v("yotei") && c.v("yotei2"));
    if (i === 5) return !!(c.v("yosou") && c.v("houhou") && c.v("nani") && c.v("yotei") && c.v("yotei2"));
    return true;
  },

  onClick(t, c) {
    if (t.closest("[data-qft-start]") || t.closest("[data-qft-retry]")) { startRound(c); return true; }
    const add = t.closest("[data-qadd]");
    if (add) {
      const input = add.parentElement.querySelector("[data-qadd-input]");
      addQuestion(c, input, !!add.closest("[data-ai-add]")); // 育てる画面の「足す」も同じ（入れ先は addQuestion が決める）
      return true;
    }
    const del = t.closest("[data-qdel]");
    if (del) {
      const qs = qsOf(c).filter((_, j) => j !== Number(del.dataset.qdel));
      c.set("qs", qs);
      refreshList(c);
      return true;
    }
    const ty = t.closest("[data-qtype]");
    if (ty) { sendTo(c, ty.dataset.k); return true; }
    const go = t.closest("[data-sortgo]");
    if (go) {
      const n = qsOf(c).length, v = go.dataset.sortgo;
      sortAt = v === "prev" ? Math.max(0, sortAt - 1) : v === "next" ? Math.min(n - 1, sortAt + 1) : Number(v);
      clearTimeout(sortTimer);
      refreshSort(c);
      return true;
    }
    const pk = t.closest("[data-qpick]");
    if (pk) {
      const q = qsOf(c)[Number(pk.dataset.qpick)];
      if (!q) return true;
      c.set("toi", q.t);
      const inp = c.app.querySelector('[data-key="toi"]'); if (inp) inp.value = q.t;
      c.app.querySelectorAll(".qpick").forEach(b => b.classList.toggle("on", b === pk));
      refreshNav(c, !!(c.v("toi") && c.v("yosou")));
      return true;
    }
    const bn = t.closest("[data-bun]");
    if (bn) { c.set(bn.dataset.bun, bn.dataset.v); refreshPlan(c); return true; }
    const b = t.closest("[data-houhou]");
    if (b) { c.set("houhou", b.dataset.houhou); if (c.d.houhou2 === b.dataset.houhou) c.set("houhou2", ""); refreshPlan(c); return true; }
    const b2 = t.closest("[data-houhou2]");
    if (b2) { c.set("houhou2", c.d.houhou2 === b2.dataset.houhou2 ? "" : b2.dataset.houhou2); refreshPlan(c); return true; }
    return false;
  }
};
const renderMain = (i, c) => L04Main.render(i, c);
const canNextMain = (i, c) => L04Main.canNext(i, c);
const onClickMain = (t, c) => L04Main.onClick(t, c);
