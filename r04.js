// ステージ8：Quest 4（第4回 12/7 → 第5回 12/14）2人に聞いてみる
// 12/7 先生：計画を立てる前に「小さくやってみる」は難しい → 選んだ問いを2人（学校の先生と、友だちか家族）に話して、
// 予想と「どうやったら分かりそう？」を聞いてくる。予想が分かれると確かめたくなり、確かめ方のヒントを第5回の計画に持ってこられる
// 先生は担任・教科の先生・部活の顧問など、だれでもよい。自分の予想は聞き終わるまでナイショ（相手が合わせないように）
// 基本は2人。1人分でも提出できるが、画面では「1人でも大丈夫」とは言わない（12/7 先生）。未来の回の話は出さない
// 記録の右の欄は「気になったこと」（1行に1つ。第6回の RQ の材料）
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
  { who: "sensei", yosou: "sYosou", how: "sHow", head: "学校の先生",
    whoPh: "例：国語の〇〇先生", yosouPh: "例：「好きにはなると思う。ただ、読むのは漫画が多くなるかも」。家にある本の量も大事だと言っていた",
    howPh: "例：図書委員の人に、小さいころ何を見ていたか聞いてみたら？" },
  { who: "tomo", yosou: "tYosou", how: "tHow", head: "友だち・家族",
    whoPh: "例：母", yosouPh: "例：「嫌いにはならないと思う」。自分は字幕でアニメを見ていたけど、本はあまり読まないらしい",
    howPh: "例：いとこたちに聞いてみたら？" }
];

const v = (c, k) => String(c.v(k) || "").trim();
const heard = (c, p) => !!(v(c, p.who) && v(c, p.yosou));

function recapL04(c) {
  const L4 = c.prev("L04"), esc = c.esc;
  return `
    <div class="recap">
      <div class="tc-row"><span>選んだ問い（第4回）</span><b>${esc(L4.toi || "—")}</b></div>
      <div class="tc-row"><span>自分の予想（相手にはまだナイショ）</span><b>${esc(L4.yosou || "—")}</b></div>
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
  steps: [{ title: "2人に聞いた記録", mins: 0 }],
  geminiKey: "",

  render(i, c) {
    const { field } = c;
    const card = p => `
      <div class="askcard">
        <h3>${p.head}</h3>
        ${field(p.who, "だれに聞いた？", { type: "line", placeholder: p.whoPh })}
        ${field(p.yosou, "その人の予想と、そう思った理由", { rows: 4, placeholder: p.yosouPh })}
        ${field(p.how, "「どうやったら分かりそう？」", { rows: 2, placeholder: p.howPh })}
      </div>`;
    return `
      ${recapL04(c)}
      <p><b>選んだ問いを2人に話して、「どうなってると思う？」と聞いてみよう。</b>そのあと「それって、どうやったら分かりそう？」とも聞いてみよう。</p>
      <ul class="hint">
        <li>自分の予想は、聞き終わるまでナイショ。</li>
        <li>先生は、担任・教科の先生・部活の顧問など、だれでもOK。話しかけ方の例：「GCISの探究で〇〇について考えているんですが、先生はどうなってると思いますか？」</li>
      </ul>
      <div class="ask2">${PEOPLE.map(card).join("")}</div>
      ${field("kini", "聞いてみて気になったこと（1行に1つ）", { rows: 4, hint: "2人の予想は、同じだった？ちがった？", placeholder: "えっ？と思ったこと・新しく出てきた疑問", chips: KINI_CHIPS })}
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
