// ステージ8：Quest 4（第4回 12/7 → 第5回 12/14）2人に聞いてみる
// 12/7 先生：計画を立てる前に「小さくやってみる」は難しい → 選んだ問いを2人（学校の先生と、友だちか家族）に話して、
// 予想と「どうやったら分かりそう？」を聞いてくる。予想が分かれると確かめたくなり、確かめ方のヒントを第5回の計画に持ってこられる
// 先生は担任・教科の先生・部活の顧問など、だれでもよい。自分の予想は聞き終わるまでナイショ（相手が合わせないように）
// 基本は2人。1人分でも提出できるが、画面では「1人でも大丈夫」とは言わない（12/7 先生）。未来の回の話は出さない
// 記録の右の欄は「気になったこと」（1行に1つ。第6回の RQ の材料）
// 画面（12/7 先生と相談）：やること（①話す→②どうなってると思う？→③〇〇ならどうやって確かめる？）→ 聞いたら書こう（先生｜友だち・家族）→ 気になったこと
// 予想と確かめ方の欄に例文は出さない（問いが生徒ごとにちがうため）。確かめ方は4つの方法に分けない（第5回で整える）
// data：sensei・sYosou・sHow（先生）／tomo・tYosou・tHow（友だち・家族）／kini
// 12/7 の前の版（序の口）の data：did・yatta・wakatta・zure・hirogeru・yarunara（書いた人には下に表示だけする）
import { quest } from "./common.js";
const MISSION = quest(4);

const KINI_CHIPS = [
  { label: "2人の予想がちがったのは", text: "2人の予想がちがったのは、|" },
  { label: "なぜ〜なんだろう？", text: "なぜ|なんだろう？" },
  { label: "〜の場合はどうなる？", text: "|の場合はどうなる？" }
];

const PEOPLE = [
  { who: "sensei", yosou: "sYosou", how: "sHow", head: "学校の先生", cls: "t",
    whoPh: "例：国語の〇〇先生", yosouPh: "言われたことを、そのまま",
    howPh: "" },
  { who: "tomo", yosou: "tYosou", how: "tHow", head: "友だち・家族", cls: "f",
    whoPh: "例：母", yosouPh: "言われたことを、そのまま",
    howPh: "" }
];

const v = (c, k) => String(c.v(k) || "").trim();
const heard = (c, p) => !!(v(c, p.who) && v(c, p.yosou));

function recapL04(c) {
  const L4 = c.prev("L04"), esc = c.esc;
  return `
    <div class="q4-toi">
      <span class="q4-cap">選んだ問い（第4回）</span>
      <p class="q4-q">${esc(L4.toi || "—")}</p>
      <div class="q4-mine"><span class="q4-lock">相手にはナイショ</span>自分の予想：${esc(L4.yosou || "—")}</div>
    </div>`;
}

// 前の版（序の口）で書いた記録。消さずに見えるようにだけしておく
function oldRecord(c) {
  const d = k => v(c, k), esc = c.esc;
  if (!d("yatta") && !d("wakatta") && !d("yarunara")) return "";
  const row = (k, label) => d(k) ? `<div class="tc-row"><span>${label}</span><b>${esc(d(k)).replace(/\n/g, "<br>")}</b></div>` : "";
  return `
    <details class="memo-fold">
      <summary>前の画面で書いた記録</summary>
      <div class="recap">${row("yatta", "やったこと")}${row("wakatta", "分かったこと")}${row("zure", "予想とのズレ")}${row("hirogeru", "次は、どう広げたい？")}${row("yarunara", "やるとしたら")}</div>
    </details>`;
}

export const R04 = {
  id: "R04",
  quest: 4,
  title: "2人に聞いてみよう",
  sub: "12/14（月）までに。選んだ問いを、学校の先生と、友だちか家族に話してみよう",
  mapAt: 4,
  after: "L04",
  uses: ["L04"],
  steps: [{ title: "2人に聞いてみよう", mins: 0 }],
  geminiKey: "",

  render(i, c) {
    const { field } = c;
    const n = x => `<span class="q4-n">${x}</span>`;
    const card = p => `
      <div class="askcard ${p.cls}">
        <div class="ask-head"><span class="ask-tag">${p.head}</span>${field(p.who, "だれに？", { type: "line", placeholder: p.whoPh })}</div>
        ${field(p.yosou, `${n(2)}予想と、そう思った理由`, { rows: 3, placeholder: p.yosouPh })}
        ${field(p.how, `${n(3)}確かめ方`, { rows: 2, placeholder: p.howPh })}
      </div>`;
    return `
      ${recapL04(c)}
      <h3 class="q4-h">やること<small>学校の先生と、友だちか家族の2人に</small></h3>
      <ol class="q4-flow">
        <li>${n(1)}<b>問いを話す</b><small>自分の予想は言わない</small></li>
        <li>${n(2)}<b>「どうなってると思う？」</b><small>予想と、そのわけを聞く</small></li>
        <li>${n(3)}<b>「〇〇なら、どうやって確かめる？」</b><small>「調べる」と言われたら「それ以外だと？」も</small></li>
      </ol>
      <div class="q4-say"><span class="q4-cap">先生への話しかけ方（例）</span>「GCISの探究で〇〇について考えているんですが、先生はどうなってると思いますか？」<br>「先生なら、どうやってこの問いを確かめますか？」<small>担任・教科の先生・部活の顧問など、だれでもOK</small></div>
      <h3 class="q4-h">聞いたら、書こう</h3>
      <div class="ask2">${PEOPLE.map(card).join("")}</div>
      <h3 class="q4-h">聞いてみて気になったこと<small>2人の予想は、同じだった？ちがった？（1行に1つ）</small></h3>
      ${field("kini", "", { rows: 4, placeholder: "えっ？と思ったこと・新しく出てきた疑問", chips: KINI_CHIPS })}
      ${oldRecord(c)}
      ${c.submitted ? `<p class="okmsg">提出済み ✓　あとから直しても自動で保存されます。</p>` : ""}`;
  },

  canNext(i, c) {
    return PEOPLE.some(p => heard(c, p)); // 1人分でも出せる（画面では言わない：12/7 先生）
  },
  need() {
    return ["聞いた人と、その人の予想"];
  }
};

export { MISSION };
