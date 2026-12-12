// ステージ9／第5回（12/14）調べ方を選んで、冬休みの計画を立てる
// 12/9 先生と相談（L05.md）：
//   ・この回の中心は「どの調べ方なら、自分の予想・仮説を確かめられるか」を決めること
//   ・AIに提案させてよい。困るのは言いなりになること → AIに自分で指示を出して確かめさせる・直させる（ツッコミ）を必ず通す
//   ・流れ：ふりかえり → AIと計画（調べ方を2択 → インタビュー4択 → 計画案。お助けワードつき）
//           → 新しいチャットでツッコませる（アプリの前置き＋計画案を Gemini から Gemini へ貼る。アプリには貼り戻さない）
//           → 計画カードを1回だけ・自分の言葉で＋変えたこと → 班で見せ合う（宣言。理由は出さない）→ 冬休みの進め方・提出
//   ・12/9 先生：計画案があるのにカードを打たせてから直させるのは、写すだけ＋二度手間（R14）→ カードはツッコミのあとに1回だけ
//   ・12/9 先生が試した：同じチャットでツッコむと、計画を作った AI は自分の案をかばい、問題点でなく「コツ」を返した。
//     日付がないので「冬休み前（学校があるうち）に友だちに頼む」にも気づかない → チャットを分け、日付を入れ、冬休み前のことは別枠で1行聞く
//   ・12/10 先生：「何と比べる」は「予想と結果」と紛らわしい → 「何と何を比べる」（予想を確かめるための比べる相手）。予想と結果の比較は冬休みの記録で
//   ・12/11 先生：「比べる相手」は受け取り手に難しく、インタビューなどは2つに分けにくい → 欄は「どうなれば当たり」（当たり・外れの分かれ目）。
//     見出しは調べ方で変える：文献・アンケート・実験は「〇〇のときと△△のときで、結果がどうちがえば…」、インタビューは「どんな話（理由や体験）が出てくれば…」
//     （数で決めるならアンケート。インタビューは話で決める）、その他は「どのような結果が出れば…」。データの名前は kuraberu のまま
//   ・12/11 先生：「いつまでに」の欄はなくす（締切は 1/18 の班で決まっている）
//   ・12/11 先生：カードだけでは「設計」で「段取り」がない → 「やることの順番」。やること1つに枠1つ（打つと次の枠が出る・数は決めない・2つ以上）。
//     1つずつ自分で打つのは二度手間ではなく「自分がやることの確認」。①の日＝一歩の日（必須）、ほかの日は目安。
//     （チャット①で箇条書き → AIが整える、は作り直しでやめた。下）
//     data：y1〜y10（やること）・ippo（①の日）・d2〜d10（②からの日・目安）・kettei（ポップアップで「この計画でいく」。やることや日を直すと消える）
//   ・12/11 先生（作り直し）：足すだけでは大変になるだけ → 流れを組み替える。
//     チャット①は計画の骨（調べ方・だれに・何を見る・どうなれば当たり）まで → 計画カード（下書き：自分の言葉で、やることの順番まで）
//     → 新しいチャットのチェック役が「カード」を見て、やることを具体的に（直すところを番号で・準備の抜けも）→ 納得したところを足す →「全部入力できた」→ 図 → 班
//     12/9 の「カードを書いてからツッコませて直す」は採らなかったが、12/11 先生：カードに書き、ツッコまれて必要だと思ったところを足すのは二度手間ではない → 採る
//     カードから「何を見る」「用意するもの」を外す（何を見るはチャット①で考え計画案に残る／準備はやることに入れる）。指摘の数は制限しない。②ツッコミは任意
//   ・12/11 先生：「AIに1回は必ず返す」を残す → チャット①の計画案を貼る前に「1回打ち返そう」（型→コピー→同じチャットへ）。
//     かばわれてもよい（次の新しいチャットで見直す）。返ってきたものをそのまま貼らない体験が大事。貼る欄はコピーの15秒後に開く（tk2c＝コピーした時刻）
//     言葉は「ツッコミ」でなく「打ち返す」。画面4のツッコミの折りたたみはなし
//   ・12/11 先生：「用意するもの」を必須にした → 同じ日の作り直しでカードから外した（準備はやることに入れる）
//     「変えたこと」の欄はなくした（12/10 先生：AIの計画をそのまま使ったかは、貼った計画案とカードを見比べれば分かる）。「聞くこと」などは計画の骨子なので大きく
//   ・12/10 先生：計画カードは班の前に必須の欄（REQUIRED）をそろえる（計画案もツッコミも済んでいるので）（12/11 から「用意するもの」も必須）
//   ・文献だけの計画も可（「調べればわかる問い」かの点検は第6回の RQ で）。安全・倫理の欄は置かない（AIの依頼文で一言）
//   ・一歩の日はカレンダーに入れる（その日に通知 → アプリを開くと「やれた？」：r05.js）。共通の中間提出はしない
// data：seeded・toi・yosou（第4回から写して、直せる）・chatUrl・aian（AIがまとめた計画案。12/9 先生：貼れたら次へ＝チェックポイント。チェック役の依頼文に入る）・tk1（12/11 から：チェックを送った）・tk2（打ち返しの文・必須。12/11 から画面2）・tk2c（打ち返しの文をコピーした時刻）
//       ・houhou（4つか「その他」）・houhouEtc（その他の調べ方）・dare・miru・kuraberu・itsu（12/11 から使わない：締切は 1/18 の班）・youi・ippo（一歩の日 YYYY-MM-DD）・kaeta（12/10 から使わない）・seededOld
// 旧版の第4回で計画まで出した生徒（11/13〜12/7）：houhou・nani・kuraberu・hitsuyou を下書きに入れ、序の口・冬休みの文は折りたたみで見せる
import { quest, openGemini } from "./common.js";

export const WINTER_START = "2026-12-14";
// 冬休み 12/23〜1/7（1/8 始業式。12/9 先生）。12/22 までは学校で友だち・先生に会える
const DATES = "今日は12月14日（月）の授業中です。冬休みは12月23日から1月7日まで（1月8日が始業式）で、12月22日までは学校で友だちや先生に会えます。";
export const WINTER_END = "2027-01-17"; // 1/18 の第6回のはじめに班で見せ合う

// 4つの調べ方と、どんな予想を確かめるのに強いか（スライドと同じ）
export const HOUHOU = [
  { name: "文献・データ", when: "広い範囲・長い期間のことを、本・論文・ニュース・国の調査の数字で比べる" },
  { name: "アンケート", when: "たくさんの人の「どう思う・どうしている」を、数や割合で比べる" },
  { name: "インタビュー", when: "少しの人に、「なぜ」「どんな経験」を深く聞く" },
  { name: "実験・観察", when: "条件を変えて比べる／実際にどうなっているかを見て記録する" }
];
// 「何を見る」の欄の名前は、選んだ調べ方で変える
export const OTHER = "その他";
const MIRU = { "文献・データ": "比べる数字・資料", "アンケート": "質問（答えを見れば、予想が当たったか分かるように）", "インタビュー": "聞くこと", "実験・観察": "はかるもの・見るもの" };
export const miruLabel = h => MIRU[h] || "何を見る（質問・聞くこと・はかるもの）";
// 旧版（第4回の5種類）→ 4種類
const OLD_HOUHOU = { "文献・データ": "文献・データ", "アンケート": "アンケート", "インタビュー": "インタビュー", "観察": "実験・観察", "実験・制作": "実験・観察" };

// 「どうなれば当たり」の欄（kuraberu）。見出しと例を調べ方で変える（12/11 先生）
export const ATARI = "どうなれば当たり"; // カード・教員画面・依頼文での短い名前
const ATARI_HIKAKU = "〇〇のときと△△のときで、結果がどうちがえば、予想（仮説）が当たっていたと言える？";
const ATARI_Q = {
  "文献・データ": [ATARI_HIKAKU, "例：10年前の記事と最近の記事で、「〇〇」という言葉が最近のほうが多く出てくれば当たり（2つに分けられないときは、どうなれば当たりかを書こう）"],
  "アンケート": [ATARI_HIKAKU, "例：部活をしている人と、していない人で、「眠い」と答える人が、部活をしている人のほうが多ければ当たり"],
  "インタビュー": ["どんな話（理由や体験）が出てくれば、予想（仮説）が当たっていたと言える？", "例：続けている理由を聞いて、「〇〇がきっかけで楽しくなった」のような体験が出てくれば当たり。予想していなかった理由ばかりなら外れ"],
  "実験・観察": [ATARI_HIKAKU, "例：〇〇を変える前と後で、△△が後のほうが増えれば当たり"]
};
const ATARI_ETC = ["どのような結果が出れば、予想（仮説）が当たっていたと言える？", "だれが見ても、当たりか外れか分かるように書こう"];
export const atariQ = h => ATARI_Q[h] || ATARI_ETC;

// 12/11 作り直し：「何を見る」「用意するもの」はカードから外した（古い記録に入っていればカードには出す）
const REQUIRED = [["houhou", "調べ方"], ["dare", "だれに・何で"], ["kuraberu", ATARI], ["ippo", "やること①の日"]];

// やることの順番（12/11 先生）。y1〜y10＝やること、①の日は ippo（冬休みの画面・カレンダーと同じ）、②からは d2〜d10（目安）
export const STEP_MAX = 10;
const yk = n => `y${n}`, dk = n => n === 1 ? "ippo" : `d${n}`;
export const planSteps = d => {
  const out = [];
  for (let n = 1; n <= STEP_MAX; n++) { const t = String(d?.[yk(n)] ?? "").trim(); if (t) out.push({ t, d: String(d?.[dk(n)] ?? "").trim() }); }
  return out;
};
const MARU = "①②③④⑤⑥⑦⑧⑨⑩";
export const maru = i => MARU[i] || `(${i + 1})`;
// 縦の図（箱を ↓ でつなぐ）。done＝冬休みにやり終えた数（✓をつける）
export function flowHtml(steps, esc, { done = 0 } = {}) {
  return `<div class="flow">${steps.map((s, i) => `
    ${i ? `<div class="fl-arrow" aria-hidden="true">↓</div>` : ""}
    <div class="fl-box ${i < done ? "done" : ""}"><span class="fl-n">${i < done ? "✓" : i + 1}</span><span class="fl-t">${esc(s.t)}</span><span class="fl-d">${s.d ? fmtDate(s.d) : (i ? "日は未定" : "")}</span></div>`).join("")}
  </div>`;
}

// 用意するもの：12/11 作り直しでカードから外した（準備は「やることの順番」に入れる）

const KOKOROE = `<div class="kokoroe"><b>AIは、ほめがちで、まちがえやすい。<br>だから、流されずに、食い下がろう。</b><small>AIの答えがコロッと変わったときこそ要注意。なぜ変えたのか、理由を聞いてみよう</small></div>`;

// 注文の例（12/9 先生：AIに注文をつけられるように。使う場面を一言そえる）
const CHUUMON = [
  ["どれがいいか迷ったら", "どれが一番効果が高い？ 理由も教えて。"],
  ["長くて読む気にならないとき", "もっと短く、パッと見で分かるようにして。"],
  ["どの選択肢もピンとこないとき", "ほかの選択肢も出して。"],
  ["2つで決めきれないとき", "それぞれの良い点と弱い点は？"],
  ["言葉が難しいとき", "中学生にも分かる言葉で言いかえて。"]
];
// ② の型（12/10：①でAIが「直した計画＋変えたところ」まで返すので、満足している生徒にも使える型を足す。「確かめられる形に」は①の頼みに入ったので外す）
const TSUKKOMI2 = [
  { label: "理由を聞く", text: "＿＿は、なぜ変えたのですか？" },
  { label: "もっと簡単に", text: "＿＿くらいでできるように、計画を小さくしてください。" },
  { label: "やりたいことと違う", text: "本当は＿＿がやりたいです。それに合わせて計画を直してください。" },
  { label: "相手を変える", text: "＿＿に聞く形に、計画を変えてください。" },
  { label: "思いつかないとき", text: "この計画をもう一度客観的に見直して、より良くなりそうなところがあれば教えてください。" }
];

const tail = s => String(s || "").trim().replace(/[。．.、,，！!\s　]+$/u, "");
export const todayStr = () => new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD（端末の日付）
export function fmtDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ""))) return "";
  const d = new Date(s + "T00:00:00");
  return `${d.getMonth() + 1}/${d.getDate()}（${"日月火水木金土"[d.getDay()]}）`;
}
// Googleカレンダーに終日の予定を入れるリンク（学校のアカウントで開く）。予定の中にアプリのURLを入れる
export function calendarUrl(date, title) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || ""))) return "";
  const next = new Date(date + "T00:00:00"); next.setDate(next.getDate() + 1);
  const ymd = s => s.replace(/-/g, "");
  const app = `${location.origin}/`;
  return "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(title)}&dates=${ymd(date)}/${ymd(next.toLocaleDateString("sv-SE"))}` +
    `&details=${encodeURIComponent(`今日は探究の一歩の日。終わったら探究ノートを開いて「やれた？」に答えよう。\n${app}`)}`;
}
export const houhouText = d => d?.houhou === OTHER && String(d.houhouEtc || "").trim() ? tail(d.houhouEtc) : tail(d?.houhou);
export const calendarTitle = (d, t = d?.y1) => String(t || "").trim()
  ? `探究：${tail(t).slice(0, 30)}`
  : `探究の一歩${houhouText(d) ? `：${houhouText(d)}` : ""}${d.dare ? `（${tail(d.dare).slice(0, 20)}）` : ""}`;

// はじめての人へ：調べ方ごとの最低限のコツ（12/10 先生：はじめてでも困らないように）
//   出す場所：計画カードで調べ方を選んだすぐ下（質問の数・録音の準備などを計画に入れられる）と、冬休みの画面（やる直前）
// 教科書 pp.74〜92（TEXT_CH3）を、高1が冬休みに1人でやる大きさに絞ったもの。色は強く出さない
export const TIPS = {
  "インタビュー": [
    "はじめに「何のために・何分くらい・メモや録音をしてよいか」を伝えて、OKをもらう",
    "10分なら、質問は3〜5個。いちばん聞きたいことを最初に",
    "「はい・いいえ」で終わらない聞き方に（「どんなとき？」「それはなぜ？」）",
    "「〇〇ですよね？」と、答えを誘わない",
    "録音は必ず相手のOKをもらってから。メモも取り、その日のうちにまとめる。最後にお礼"
  ],
  "アンケート": [
    "質問は5〜8問、答えるのに2〜3分まで",
    "1つの質問で聞くのは1つだけ（「AとBはどう？」にしない）",
    "選択肢は4段階くらい（「とても」〜「まったく」）。必要なら「わからない」も",
    "はじめに「探究の授業で使うこと」「名前は集めないこと」を書く",
    "配る前に、友だち1〜2人に試しに答えてもらう。家族など学校の外の人に送るときは、答えられるか先に確かめる"
  ],
  "実験・観察": [
    "変えるのは1つだけ。ほかの条件はそろえる",
    "比べる相手（何もしないとき・変える前）を必ず作る",
    "1回だけでなく、できれば3回以上",
    "その場で記録する（日時・条件・数字・写真）",
    "予想と違う結果も、そのまま記録する。人に協力してもらうときは、先にOKをもらう"
  ],
  "文献・データ": [
    "答えが書いてある1つを探すのではなく、数字や書かれ方を比べる（年ごと・地域ごと など）",
    "国の調査（統計）は、e-Stat などの公式のページから",
    "自分でグラフにしてみると、気づくことが増える",
    "記事の見出しの言葉を数える、のような調べ方もある",
    "見たものは「だれが・いつ・どこで」をメモ。RefNavi に登録"
  ],
  "その他": [
    "その場で記録する（日時・条件・数字・写真）",
    "人に協力してもらうときは、先に目的を伝えてOKをもらう",
    "予想と違う結果も、そのまま記録する"
  ]
};
export function tipsHtml(houhou, esc, { open = false } = {}) {
  const t = TIPS[houhou];
  if (!t) return "";
  return `
    <details class="fold tips" ${open ? "open" : ""}><summary>はじめての人へ：${esc(houhou === OTHER ? "調べるとき" : houhou)}のコツ</summary>
      <ul>${t.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
    </details>`;
}

// 計画カード（第5回の画面4・5、冬休み、教員画面の詳細で使う）。空いた欄は赤い空白
export function planCardHtml(d, esc, { big = false, done = 0 } = {}) {
  const steps = planSteps(d);
  const val = k => String(d?.[k] ?? "").trim();
  const row = (k, label, cls = "", f = x => esc(x).replace(/\n/g, "<br>")) =>
    `<div class="tc-row ${cls}"><span>${label}</span>${val(k) ? `<b>${f(val(k))}</b>` : `<b class="blank" aria-label="まだ書いていない">　</b>`}</div>`;
  return `
    <div class="plancard ${big ? "big" : ""}">
      <p class="pc-head">冬休みに、これをやってくる</p>
      ${row("toi", "確かめる問い", "big")}
      ${row("yosou", "予想・仮説")}
      ${val("houhou") === OTHER && val("houhouEtc") ? row("houhouEtc", "調べ方", "", x => `その他：${esc(x)}`) : row("houhou", "調べ方")}
      ${row("dare", "だれに・何で")}
      ${val("miru") ? row("miru", miruLabel(val("houhou")).replace(/（.*）$/, "")) : ""}
      ${row("kuraberu", ATARI)}
      ${val("youi") ? row("youi", "用意するもの") : ""}
      ${steps.length ? `<div class="tc-row flow-row"><span>やることの順番</span>${flowHtml(steps, esc, { done })}</div>` : row("ippo", "一歩の日", "", fmtDate)}
    </div>`;
}

// ---------- AIへの依頼文 ----------
function promptPlan(c) {
  const d = c.d, R4 = c.prev("R04");
  const said = [["学校の先生", R4.sYosou, R4.sHow], ["友だち・家族", R4.tYosou, R4.tHow]]
    .filter(([, y]) => String(y || "").trim())
    .map(([w, y, h]) => `・${w}の予想：${tail(y)}${String(h || "").trim() ? `／確かめ方：${tail(h)}` : ""}`);
  return "私は高校1年生です。探究の授業で、次の問いと予想・仮説を立てました。冬休みに自分で確かめる計画を、あなたと一緒に立てたいです。\n" +
    `問い：${tail(d.toi) || "（問い）"}\n予想・仮説：${tail(d.yosou) || "（予想・仮説）"}\n` + DATES + "\n" +
    (said.length ? `ほかの人にも予想を聞きました（名前は書きません）。\n${said.join("\n")}\n` : "") +
    "調べ方の基本は、次の4つです。\n" + HOUHOU.map(h => `・${h.name}：${h.when}`).join("\n") + "\n" +
    "この4つ以外に、この予想・仮説にもっと合う調べ方があれば、それを候補に入れてもかまいません（そのときは、4つより合う理由を一言）。\n" +
    "次の順で、1回に1つずつ進めてください。\n" +
    "1. この予想・仮説を確かめるのに合いそうな調べ方を2つ選び、「A：〜」「B：〜」として出してください。それぞれ「予想が外れていたら分かるか」「高校1年生が冬休みに1人でできるか」「弱い点」を一言ずつそえてください。基本の4つのうち選ばなかったものは、外した理由を1行ずつ書いてください。最後に「AとB、どっちにする？ほかがよければそれも言ってね」と聞いてください。\n" +
    "2. 私が選んだら、インタビューのように1問ずつ聞いてください。質問は「だれに・何で調べる？」→「何を聞く・はかる・見る？」→「どんな結果が出れば、予想が当たっていたと言える？（〇〇のときと△△のときで、どうちがえば当たりか。インタビューなら、どんな話が出てくれば当たりか）」の順です（1月18日の授業で班に見せ合うので、締切は聞かなくてよいです）。毎回、私の問いと予想に合わせた選択肢を4つ（ア〜エ）と「オ：その他（自分で書く）」を出して、選んでもらってください。\n" +
    "3. 全部決まったら、計画案を短くまとめてください（調べ方・だれに何で・何を見る・どうなれば当たり）。やることの順番は、このあと私が自分で書くので、まとめなくてよいです。あとでコピーしやすいように、計画案は1つのかたまりにしてください。\n" +
    "決まり：\n" +
    "・1回の返事は短く。ほめすぎない。\n" +
    "・返事の最後に、ここまで決まったことを【ここまで】として1行で書く。\n" +
    "・私が自分の考えを言ったら、それを大事にして進める。決めるのは私です。\n" +
    "・冬休みに高校1年生が1人でできる大きさにする。\n" +
    "・危ないこと、人を傷つけたり迷惑をかけたりしそうなことがあれば、一言伝える。";
}

// ② の型（12/11 先生：小さなチップだと押せると分かりにくく、どんな文が入るかも見えない → お助けワードと同じタイルで、文まで見せる。
//   右上の「入れる」では分からない → カードの下にボタン「↓ 下の欄に入れる」。押せるのはボタンだけ）
const tsukkomiTiles = esc => `
  <div class="otasuke t2">
    <div class="ot-head"><b>打ち返しの型</b><span>使いたい型の「下の欄に入れる」を押そう</span></div>
    <div class="ot-grid">${TSUKKOMI2.map(x => `
      <div class="t2-tile">
        <span class="ot-when">${esc(x.label)}</span>
        <span class="ot-say">「${esc(x.text)}」</span>
        <button type="button" class="t2-in" data-insert="${esc(x.text)}" data-target="tk2">↓ 下の欄に入れる</button>
      </div>`).join("")}
    </div>
  </div>`;

// お助けワード：AIの文とコピーのボタンの間に置く（対話中も左の窓に見えたまま。12/9 先生）
const otasuke = esc => `
  <div class="otasuke">
    <div class="ot-head"><b>お助けワード</b><span>AIとの会話で、こんなときに。押すとコピーできます</span></div>
    <div class="ot-grid">${CHUUMON.map(([when, t]) => `
      <button type="button" class="ot-tile" data-copytext="${esc(t)}">
        <span class="ot-when">${esc(when)}</span>
        <span class="ot-say">「${esc(t)}」</span>
        <span class="ot-copy">コピー</span>
      </button>`).join("")}
    </div>
  </div>`;

// 新しいチャットのチェック役（12/9）：貼った計画案を直させ、変えたところを理由つきで。冬休み前のことは別枠で1行
function promptReview(c) {
  const d = c.d;
  // 12/10 先生：4つの部品（いまの自分・たのみたいこと・知っておいてほしいこと・見てほしいもの）。生徒が読んで分かり、次は自分で書ける長さ。役は書かない
  //   問い・予想・調べ方は変えさせない（調べ方を替えられたと受け取る）。「1月18日の授業で見せ合う」を入れる（勝手な締切を作らないように）
  // 12/11 作り直し：見せるのは AI の計画案ではなく、生徒が書いたカード。やることを具体的に（直すところを番号で・準備の抜けも）。全部は書き直させない。数は制限しない
  // 12/11：Gemini が会話の記録をなくすことがあった（先生の試行）→ 小さな対策だけ：チャット①は返事の最後に【ここまで】1行、答えは「アにする」とひと言。
  //   チェック役はカードが自動で入るので、緑のボタンからやり直せる
  // 12/11 先生：答えを並べるより、生徒が自分で気づき、解像度が上がるように相談にのる → 観点（だれと・いつ・どこで・何を使って・どうなったら終わり）を
  //   1回に1つ聞き、「たとえば〜とかはどう？」と案を1つだけ。生徒の考えをもとに進め、3回くらいで「足すとよさそうなこと」をまとめる
  //   （「直すところを番号で」「作るものは先に聞く」はこれに置きかえ。選択肢ア〜エ・「あなたならどうする？」は使わない）
  const steps = planSteps(d).map((x, i) => `${maru(i)}${x.d ? fmtDate(x.d) + " " : ""}${x.t}`).join("\n");
  return "【いまの自分】\n" +
    "高校1年生です。探究の授業で、冬休みに自分で確かめる計画を立てました。下のカードは、AIと相談したあと、自分で書いたものです。\n\n" +
    "【たのみたいこと】\n" +
    "このカードの「やることの順番」を、冬休みに私1人で迷わず動けるくらい具体的にしたいです。相談にのってください。いちばんあいまいなやることから、「だれと・いつ・どこで・何を使って・どうなったら終わり」のどれかを、1回に1つだけ聞いてください。そのとき「たとえば〜とかはどう？」と案を1つだけそえてください。私が自分の考えを言ったら、それをもとに進めてください。3回くらい話したら、カードに足すとよさそうなことを短くまとめてください。1人で無理なくできる大きさにしてください。問い・予想・仮説・調べ方はこのままにしてください。\n\n" +
    "【知っておいてほしいこと】\n" +
    "今日は12月14日（月）の授業中です。冬休みは12月23日から1月7日まで（1月8日が始業式）で、12月22日までは学校で友だちや先生に会えます。1月18日の授業で、班でやってきたことを見せ合います。\n\n" +
    "【見てほしいもの】\n" +
    `問い：${tail(d.toi) || "（問い）"}\n予想・仮説：${tail(d.yosou) || "（予想・仮説）"}\n` +
    `調べ方：${houhouText(d) || "（調べ方）"}\nだれに・何で：${tail(d.dare) || "（だれに・何で）"}\nどうなれば当たり：${tail(d.kuraberu) || "（どうなれば当たり）"}\n` +
    `やることの順番：\n${steps || "（まだ書いていません）"}`;
}

// AIに頼むときの4つ（12/10 先生：コピペでなく、いずれ自分でAIに頼めるように。ほかの場面でも使える）
const TANOMIKATA = [
  ["いまの自分", "自分はだれで、いま何をしているか"],
  ["たのみたいこと", "AIにしてほしいこと"],
  ["知っておいてほしいこと", "日にちや条件など、AIが知らないこと"],
  ["見てほしいもの", "頼むのに必要な材料（問い・計画など）"]
];
const kumitateHtml = () => `
  <div class="kumitate">
    <p class="km-cap">AIに頼むときは、この<b>4つ</b>があると、会話がスムーズに始まります</p>
    <div class="km-grid">${TANOMIKATA.map(([k, v], n) => `<div class="km"><b><span class="km-n">${n + 1}</span>${k}</b><span>${v}</span></div>`).join("")}</div>
    <p class="km-foot">さっき送った文も、この4つでできています（下の「送る文を見る」）。自分でAIに相談するときは、この4つを書いて頼んでみよう。</p>
  </div>`;

// Gemini の返事の下のコピーのボタン（12/9 先生：アイコンの並びを絵で見せ、どれを押すか分かるように）
const COPY_HOWTO = `
  <figure class="copyhowto" aria-label="Geminiの返事のいちばん下にある、四角が2つ重なったボタンを押す">
    <svg viewBox="0 0 520 132" role="img" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="518" height="130" rx="12" fill="#fff" stroke="#d6dae2"/>
      <text x="22" y="30" font-size="13" fill="#5f6673">…この計画で進められそうですか？</text>
      <g fill="none" stroke="#444a55" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <!-- いいね -->
        <path d="M30 66h4v12h-4z"/><path d="M34 67l4-8c1.5-2 4-1 4 1l-1 5h6c1.6 0 2.6 1.4 2.2 2.8l-2.4 8.4c-.3 1-1.2 1.8-2.3 1.8H34"/>
        <!-- よくない -->
        <g transform="translate(76 139) scale(1 -1)"><path d="M0 66h4v12h-4z"/><path d="M4 67l4-8c1.5-2 4-1 4 1l-1 5h6c1.6 0 2.6 1.4 2.2 2.8l-2.4 8.4c-.3 1-1.2 1.8-2.3 1.8H4"/></g>
        <!-- やり直し -->
        <path d="M136 64a9 9 0 1 0 2.5 7.5"/><path d="M137 58v7h-7"/>
        <!-- 共有 -->
        <path d="M178 66v10h16V66"/><path d="M186 70V56"/><path d="M181 61l5-5 5 5"/>
        <!-- コピー -->
        <rect x="233" y="58" width="12" height="14" rx="2.5"/><path d="M229 66v-9.5c0-1.4 1.1-2.5 2.5-2.5H240"/>
        <!-- その他 -->
        <circle cx="282" cy="66" r="1" fill="#444a55"/><circle cx="288" cy="66" r="1" fill="#444a55"/><circle cx="294" cy="66" r="1" fill="#444a55"/>
      </g>
      <circle cx="237" cy="64" r="17" fill="none" stroke="#d93025" stroke-width="3"/>
      <path d="M262 104 L248 82" stroke="#d93025" stroke-width="3" fill="none"/>
      <path d="M244 75 L254 81 L245 87 Z" fill="#d93025"/>
      <text x="268" y="112" font-size="16" font-weight="700" fill="#d93025">これを押すとコピー</text>
    </svg>
    <figcaption>計画案の<b>返事のいちばん下</b>にある、<b>四角が2つ重なったボタン</b>を押す → 下の欄をクリックして <span class="nw"><kbd>Ctrl</kbd>＋<kbd>V</kbd></span></figcaption>
  </figure>`;

// 画面の型（12/9 先生：何をやるか → なぜ → やり方 → チェックポイント の順。何ができたら次へ進めるかを見せる）
const goal = (what, why = "") => `<p class="goal">${what}</p>${why ? `<p class="goal-why">${why}</p>` : ""}`;
const cp = (title, inner) => `<div class="cp"><p class="cp-head">✅ チェックポイント<span>${title}</span></p>${inner}</div>`;
const AIAN_MIN = 20;

// ふりかえり（12/9 先生：いきなり読む量ではない → 問いと予想だけ。Quest 4 は折りたたみ。AIへの文には全部入る。今日やることは箇条書きのまま）
function recapHtml(c) {
  const L4 = c.prev("L04"), R4 = c.prev("R04"), esc = c.esc;
  const row = (label, t) => String(t || "").trim() ? `<div class="tc-row"><span>${label}</span><b>${esc(t).replace(/\n/g, "<br>")}</b></div>` : "";
  const who = (y, h) => String(y || "").trim() ? `${esc(y)}${String(h || "").trim() ? `<br><small>確かめ方：${esc(h)}</small>` : ""}` : "";
  const s = who(R4.sYosou, R4.sHow), t = who(R4.tYosou, R4.tHow);
  return `
    <div class="recap">
      <div class="tc-row big"><span>選んだ問い</span><b>${esc(L4.toi || "—")}</b></div>
      ${row("自分の予想・仮説", L4.yosou)}
    </div>
    ${s || t ? `<details class="memo-fold"><summary>${quest(4)}で聞いた2人の予想<span class="hint">（AIへの文に入ります）</span></summary>
      <div class="recap">${s ? `<div class="tc-row"><span>学校の先生</span><b>${s}</b></div>` : ""}${t ? `<div class="tc-row"><span>友だち・家族</span><b>${t}</b></div>` : ""}${row("気になったこと", R4.kini)}</div>
    </details>` : ""}`;
}

// 最初に開いたとき：問いと予想を第4回から写す（直せる）。旧版の計画があれば下書きに入れる
function seed(c) {
  const d = c.d, L4 = c.prev("L04");
  if (!d.seeded) {
    if (!String(d.toi || "").trim() && L4.toi) d.toi = L4.toi;
    if (!String(d.yosou || "").trim() && L4.yosou) d.yosou = L4.yosou;
    c.set("seeded", 1);
  }
  if (!d.seededOld && L4.houhou) {
    if (!d.houhou && OLD_HOUHOU[L4.houhou]) d.houhou = OLD_HOUHOU[L4.houhou];
    if (!d.miru && L4.nani) d.miru = L4.nani;
    if (!d.kuraberu && L4.kuraberu) d.kuraberu = L4.kuraberu;
    if (!d.youi && L4.hitsuyou) d.youi = L4.hitsuyou;
    c.set("seededOld", 1);
  }
}
function oldPlanFold(c) {
  const L4 = c.prev("L04"), esc = c.esc;
  if (!L4.houhou && !L4.yotei && !L4.yotei2) return "";
  const row = (k, label) => String(L4[k] || "").trim() ? `<div class="tc-row"><span>${label}</span><b>${esc(L4[k]).replace(/\n/g, "<br>")}</b></div>` : "";
  return `
    <details class="memo-fold">
      <summary>前の画面（第4回）で書いた計画<span class="hint">（使えるところは下の欄に入れてあります）</span></summary>
      <div class="recap">${row("houhou", "調べ方")}${row("nani", "確かめること")}${row("yotei", "序の口")}${row("yotei2", "冬休み")}${row("hitsuyou", "必要なもの・人")}${row("kuraberu", "比べるもの")}</div>
    </details>`;
}

const dateInput = (key, val, min, max) =>
  `<input type="date" class="date" data-key="${key}" value="${val}" min="${min}" max="${max}">`;

function cardStep(c) {
  const { field, d, esc } = c;
  const h = String(d.houhou || "");
  const cal = calendarUrl(d.ippo, calendarTitle(d));
  return `
    ${goal("AIと話したことをもとに、自分の計画をカードに書こう", "決めるのは自分。やることの順番は、冬休みに自分が動く順に。このあと、別のAIがこのカードをチェックしてくれるので、まずは自分の言葉で書いてみよう。")}
    ${String(d.aian || "").trim() ? `<details class="memo-fold"><summary>AIがまとめた計画案<span class="hint">（見ながら書いてOK。写さない）</span></summary><div class="recap aian">${esc(d.aian).replace(/\n/g, "<br>")}</div></details>` : ""}
    ${field("toi", "確かめる問い（第4回から。直してOK）", { type: "line", qmark: true })}
    ${field("yosou", "予想・仮説", { rows: 2 })}
    <div class="field"><span class="label">調べ方</span>
      <div class="hh4">${HOUHOU.map(x => `<button type="button" class="hh ${h === x.name ? "on" : ""}" data-houhou="${x.name}"><b>${x.name}</b><span>${x.when}</span></button>`).join("")}
        <button type="button" class="hh ${h === OTHER ? "on" : ""}" data-houhou="${OTHER}"><b>${OTHER}</b><span>4つ以外（AIと話して、もっと合う方法が見つかったとき）</span></button></div>
    </div>
    ${h === OTHER ? field("houhouEtc", "その他の調べ方", { type: "line" }) : ""}
    ${tipsHtml(h, esc, { open: true })}
    ${coreFields(c)}
    ${oldPlanFold(c)}
    ${cp("欄が全部書けたら、次へ（別のAIにチェックさせる）", "")}`;
}
// だれに・どうなれば当たり・やることの順番（下書きの画面と、チェックのあとに直す画面の両方で使う。同じ key なので中身は同じ）
function coreFields(c) {
  const { field, d, esc } = c;
  const h = String(d.houhou || "");
  const cal = calendarUrl(d.ippo, calendarTitle(d));
  return `
    ${field("dare", "だれに・何で", { type: "line", placeholder: "相手・材料・資料" })}
    ${field("kuraberu", atariQ(h)[0], { rows: 2, hint: atariQ(h)[1] })}
    ${stepsEditor(c)}
    <p data-cal-wrap ${cal ? "" : "hidden"}><a class="btn ghost small" data-cal target="_blank" rel="noopener" href="${esc(cal)}">📅 ①をGoogleカレンダーに入れる ↗</a> <span class="hint">学校のアカウントで開いて「保存」。その日に知らせてくれます</span></p>`;
}

// やることの枠（12/11 先生：1つに枠1つ。打つと次の枠が出る。枠は中身に合わせて広がる）
function stepsEditor(c) {
  const { d, esc } = c;
  let last = 0;
  for (let n = 1; n <= STEP_MAX; n++) if (String(d[yk(n)] ?? "").trim()) last = n;
  const show = Math.min(STEP_MAX, Math.max(1, last + 1));
  const boxes = Array.from({ length: STEP_MAX }, (_, i) => i + 1).map(n => `
    <div class="se-wrap" data-se="${n}" ${n > show ? "hidden" : ""}>
      ${n > 1 ? `<div class="fl-arrow" aria-hidden="true">↓</div>` : ""}
      <div class="se-box">
        <span class="fl-n">${n}</span>
        <textarea class="line se-t" data-key="${yk(n)}" rows="1" placeholder="${n === 1 ? "最初にやること（例：質問を5つ作って、友だち1人で試す）" : "次にやること"}">${esc(d[yk(n)] || "")}</textarea>
        <label class="se-d"><span>${n === 1 ? "日（一歩の日）" : "日（目安）"}</span>${dateInput(dk(n), esc(d[dk(n)] || ""), WINTER_START, WINTER_END)}</label>
        <span class="se-tools">
          <button type="button" class="se-tool" data-se-move="${n},-1" title="上へ" aria-label="上へ">↑</button>
          <button type="button" class="se-tool" data-se-move="${n},1" title="下へ" aria-label="下へ">↓</button>
          <button type="button" class="se-tool" data-se-del="${n}" title="消す" aria-label="消す">×</button>
        </span>
      </div>
    </div>`).join("");
  return `
    <div class="field steps-ed"><span class="label">やることの順番</span>
      <span class="hint">やることを1つずつ、順番に。書くと次の枠が出ます（2つ以上）。準備（質問を作る・フォームを作る・お願いする・道具をそろえる）も、やることに入れよう。①は学校があるうち（12/22まで）にできることだと始めやすい</span>
      ${boxes}
    </div>`;
}
// 枠を消す・動かす：後ろの中身をつめる／入れかえる
function stepSwap(c, a, b) {
  for (const k of [yk, dk]) { const x = c.d[k(a)] ?? "", y = c.d[k(b)] ?? ""; c.set(k(a), y); c.set(k(b), x); }
}
function stepDel(c, n) {
  for (let i = n; i < STEP_MAX; i++) for (const k of [yk, dk]) c.set(k(i), c.d[k(i + 1)] ?? "");
  c.set(yk(STEP_MAX), ""); c.set(dk(STEP_MAX), "");
}
const STEP_KEY = /^(y\d+|d\d+|ippo)$/;
function planDialog(c) {
  return `
    <div class="pd-in">
      <h3>この計画でいい？</h3>
      <p class="pd-sub">冬休みに、この順番でやってくる</p>
      ${flowHtml(planSteps(c.d), c.esc)}
      <p class="pd-check">①は12/22までに学校でできる？　最後に「予想と比べる」が入っている？</p>
      <div class="pd-btns"><button type="button" class="btn ghost" data-plan-fix>直す</button><button type="button" class="btn primary" data-plan-go>この計画でいく →</button></div>
      <details class="memo-fold pd-card"><summary>カード全体を見る</summary>${planCardHtml(c.d, c.esc)}</details>
    </div>`;
}

function missing(c) {
  const m = REQUIRED.filter(([k]) => !c.v(k)).map(([, label]) => label);
  if (planSteps(c.d).length < 2) m.push("やること（2つ以上）");
  if (c.v("houhou") === OTHER && !c.v("houhouEtc")) m.unshift("その他の調べ方");
  return m;
}

// 計画案を貼る欄の鍵（12/11 先生：返ってきたものをそのまま貼らず、もう一回返す体験を。打ち返しの文をコピーして、少したってから開く）
const UNLOCK_WAIT = 15000; // AIの返事を待つあいだ
const tk2ok = c => !!c.v("tk2") && !c.v("tk2").includes("＿＿");
const aianOpen = c => !!c.v("aian") || (Number(c.d.tk2c) > 0 && Date.now() >= Number(c.d.tk2c) + UNLOCK_WAIT);
function aianBox(c) {
  const open = aianOpen(c);
  return `
    <div class="field aian-box ${open ? "" : "locked"}" data-aian-box><span class="label">AIが直した計画案</span>
      <p class="lock-msg" data-lock-msg ${open ? "hidden" : ""}>🔒 上で打ち返しの文をコピーして送ったら、ここに貼れます</p>
      <textarea data-key="aian" rows="5" placeholder="ここをクリックして Ctrl＋V" ${open ? "" : "disabled"}>${c.esc(c.d.aian || "")}</textarea>
    </div>`;
}
function unlockLater(c) {
  const left = Number(c.d.tk2c) + UNLOCK_WAIT - Date.now();
  const box = c.app.querySelector("[data-aian-box]"), msg = c.app.querySelector("[data-unlock-msg]");
  if (left <= 0) {
    if (box) { box.classList.remove("locked"); box.querySelector("textarea")?.removeAttribute("disabled"); const l = box.querySelector("[data-lock-msg]"); if (l) l.hidden = true; }
    if (msg) msg.textContent = "AIが直した計画案を、下の欄に貼ろう";
    return;
  }
  if (msg) msg.textContent = `コピーしました ✓ Geminiに貼って送ろう（あと${Math.ceil(left / 1000)}秒で、下の欄に貼れるようになります）`;
  setTimeout(() => { if (c.app.contains(box)) unlockLater(c); }, Math.min(1000, left));
}

export const L05 = {
  id: "L05",
  no: 5,
  title: "調べ方を選んで、冬休みの計画を立てよう",
  sub: "12/14（月）の授業で",
  mapAt: 4, // 計画（提出すると「着手」へ）
  after: "R04", // Quest 4 を出すと開く（12/9 先生）
  uses: ["L04", "R04"],
  steps: [
    { title: "ふりかえり", mins: 1 },
    { title: "AIと計画を立てる", mins: 12 },
    { title: "計画カードを書く", mins: 5 },
    { title: "別のAIにチェックさせて、仕上げる", mins: 9 },
    { title: "班で共有する", mins: 7 },
    { title: "冬休みの進め方・提出", mins: 2 }
  ],
  geminiKey: "gcis_gemini_L05",

  render(i, c) {
    seed(c);
    const { promptBox, field, d, esc } = c;
    if (i === 0) return `
      ${recapHtml(c)}
      <div class="share"><b>今日やること</b>
        <ol class="todo">
          <li><b>AIと計画を立てる</b>：どの調べ方なら、自分の予想・仮説を確かめられる？ 返ってきた案には、1回打ち返す</li>
          <li><b>計画カードを書く</b>：やることの順番まで、自分の言葉で</li>
          <li><b>別のAIにチェックさせる</b>：カードを見てもらい、必要だと思ったところを足す</li>
          <li><b>班で共有する</b>：「冬休みに、これをやってくる」</li>
        </ol>
      </div>`;

    if (i === 1 && Number(d.tk2c) > 0 && !aianOpen(c)) setTimeout(() => unlockLater(c), 0); // 待っている途中で描き直したとき
    if (i === 1) return `
      ${goal("AIと話して、冬休みの計画の骨を作ろう", "AIが調べ方の候補を2つ出し、選択肢を出しながら1つずつ聞いてくれます。決めるのは自分。<b>「予想が外れていたら、それが分かる？」</b>で選ぼう。選択肢にないことは「その他」で書いてOK。答えるときは「ア」だけでなく、「アにする」のようにひと言で。")}
      ${KOKOROE}
      ${promptBox(promptPlan(c), { first: true, mid: otasuke(esc), noUrl: true })}
      <details class="fold"><summary>4つの調べ方</summary>
        <div class="recap">${HOUHOU.map(h => `<div class="tc-row"><span>${h.name}</span><b>${h.when}</b></div>`).join("")}</div>
      </details>
      ${cp("AIが計画案をまとめたら、1回打ち返して、直った計画案を貼ろう", `
        <p class="cp-step"><b>1. そのまま使わずに、AIに1回打ち返す</b><br>「ちょっと違う」と思ったところは、直してもらおう。思いつかなければ「思いつかないとき」の型でOK。</p>
        ${tsukkomiTiles(esc)}
        ${field("tk2", "AIに送る文", { rows: 2, placeholder: "上の「下の欄に入れる」を押すと、ここに入ります（自分で書いてもOK）" })}
        <p data-tk2-msg class="hint warn-text" hidden>＿＿のところを、自分の言葉にしよう</p>
        <p><button type="button" class="btn ghost small" data-copy-tk2>この文をコピーする</button> <span class="hint" data-unlock-msg>コピーして同じチャットに送ると、少しして下の欄に貼れるようになります</span></p>
        <p class="cp-step"><b>2. AIが直した計画案を、コピーして貼る</b></p>
        ${COPY_HOWTO}${aianBox(c)}`)}`;

    if (i === 2) return cardStep(c);

    if (i === 3) return `
      ${goal("カードを別のAIにチェックさせて、必要だと思ったところを足そう", "自分で書いたカードを見てもらうと、冬休みに迷わず動けるくらい具体的になる。全部を採り入れなくていい。決めるのは自分。")}
      <p class="step-lead"><b>① 別のAIにカードをチェックさせる</b></p>
      <div class="newchat">
        <ol class="nc-steps">
          <li><span class="nc-n">1</span><span class="nc-t">下の緑のボタンを押す</span><small>文がコピーされて、Geminiの窓が<b>新しいチャット</b>に切りかわります</small></li>
          <li><span class="nc-n">2</span><span class="nc-t">新しいチャットで <span class="nw"><kbd>Ctrl</kbd>＋<kbd>V</kbd></span> → 送る</span><small>さっき書いたカードは、もう文に入っています。AIが話を忘れたら、もう一度この緑のボタンからやり直せばOK</small></li>
        </ol>
        <p class="nc-tip">💡 計画は、<b>別のチャットのAI</b>にチェックさせると、もっと良くなる！<small>計画の骨を作ったAIは、自分の案をかばいがちだから</small></p>
        <button type="button" class="btn primary big nc-btn" data-review-go>コピーして、新しいチャットを開く ↗</button>
        <p class="nc-msg" data-review-msg hidden></p>
        <p class="nc-warn">⚠️ さっきのチャット（計画の骨を作ったチャット）には<b>貼らない</b></p>
      </div>
      ${kumitateHtml()}
      <details class="memo-fold"><summary>送る文を見る</summary>
        <div class="prompt"><pre class="prompt-text">${esc(promptReview(c))}</pre>
          <div class="prompt-actions"><button class="btn small" data-copy>コピーだけする</button></div></div>
      </details>
      <p class="step-lead"><b>② 必要だと思ったところを、カードに足す・直す</b></p>
      ${KOKOROE}
      <p>AIの問いに答えながら相談しよう。最後にAIがまとめたことから、「確かに必要」と思ったものだけ、下のカードに足そう。</p>
      <div class="edit-card"><p class="ec-head">あなたのカード（ここで足す・直す。問い・予想・調べ方は「← もどる」で）</p>${coreFields(c)}</div>
      ${cp("カードを仕上げたら押そう", `<button type="button" class="btn primary" data-plan-done>全部入力できた</button><p class="warn-text" data-plan-miss hidden></p>`)}
      <dialog class="plan-dlg" data-plan-dlg></dialog>`;

    if (i === 4) return `
      ${goal("班で「冬休みに、これをやってくる」を共有しよう", "お互いの計画を知っておくと、冬休みに「あの人もやってるかな」と思い出せる。1/18に結果を聞かせ合おう。1人1分半。")}
      <div class="share">
        <ol class="todo">
          <li>カードを見せて、問い・予想・何をやるかを話す</li>
          <li>聞いた人は「結果が楽しみ！」「それ面白い」「1/18に聞かせて」など、応援のひと言を返す</li>
          <li>話し終わったら、話した人が「ありがとう！じゃあ次、〇〇さん」と次の人を指名</li>
        </ol>
      </div>
      <p><button type="button" class="btn ghost small" data-fullscreen>カードを画面いっぱいに出す</button> <span class="hint">もどすときは Esc</span></p>
      <div data-bigcard>${planCardHtml(d, esc, { big: true })}</div>
      <p class="hint">班で言われて直したくなったら、「← もどる」で書き直せます。</p>`;

    // i === 5：冬休みの進め方・提出
    const miss = missing(c);
    return `
      ${goal("冬休みの進め方を確かめて、提出しよう")}
      ${planCardHtml(d, esc)}
      ${miss.length && !c.submitted ? `<p class="warn-text">まだ書いていない欄：${miss.map(esc).join("・")}（「← もどる」で書き足そう）</p>` : ""}
      <div class="share"><b>冬休みの進め方</b>
        <ol class="todo">
          <li><b>やること①の日</b>にカレンダーが知らせてくれたら、やってみる</li>
          <li>終わったら探究ノートを開くと「やれた？」と聞かれます。やったことと、<b>分かったこと｜気になったこと</b>を書こう</li>
          <li>できなかったら、次にやる日を決め直せばOK。計画が大きすぎたら、AIに相談できます</li>
          <li><b>1/18（月）のはじめに、班で「やってきたこと」を見せ合います</b></li>
        </ol>
      </div>
      ${d.ippo && !c.submitted ? `<p><a class="btn ghost small" target="_blank" rel="noopener" href="${esc(calendarUrl(d.ippo, calendarTitle(d)))}">📅 一歩の日をカレンダーに入れる ↗</a></p>` : ""}
      ${c.submitted ? `<p class="okmsg">提出済み ✓　あとから直しても自動で保存されます。</p>` : ""}`;
  },

  canNext(i, c) {
    if (i === 1) return tk2ok(c) && c.v("aian").length >= AIAN_MIN;
    if (i === 2) return missing(c).length === 0; // 12/11：下書き。チェックに出すので欄はそろえる
    if (i === 3) return !!c.d.tk1 && missing(c).length === 0 && !!c.d.kettei; // チェックを送り、図を見て「この計画でいく」
    if (i === 5) return missing(c).length === 0;
    return true;
  },
  needMsg(i, c) {
    if (i === 1) return !tk2ok(c) ? "AIに1回打ち返して、直った計画案を貼ったら、次へ進もう" : "AIが直した計画案を貼れたら、次へ進もう";
    if (i === 2) { const m = missing(c); return m.length ? `${m.join("・")}が書けたら、次へ進もう` : ""; }
    if (i === 3) { const m = missing(c); return !c.d.tk1 ? "上の緑のボタンで、別のAIにカードをチェックさせよう" : m.length ? `${m.join("・")}が書けたら、次へ進もう` : !c.d.kettei ? "「全部入力できた」を押して、計画を確かめよう" : ""; }
    return "";
  },
  need(i, c) {
    if (i === 5) return missing(c);
    return [];
  },
  onInput(el, c) {
    const k = el.dataset.key;
    if (k === "tk2") { const m = c.app.querySelector("[data-tk2-msg]"); if (m) { m.textContent = "＿＿のところを、自分の言葉にしよう"; m.hidden = !c.v("tk2").includes("＿＿"); } }
    // やることの枠：ある程度書けたら次の枠を出す（12/11 先生）。直したら「この計画でいく」は取り消し
    const ym = /^y(\d+)$/.exec(k || "");
    if (ym && c.v(k).length >= 3) { const nx = c.app.querySelector(`[data-se="${Number(ym[1]) + 1}"]`); if (nx) nx.hidden = false; }
    if (STEP_KEY.test(k || "") && c.d.kettei) c.set("kettei", "");
    if (k === "ippo" || k === "dare" || k === "y1") {
      const a = c.app.querySelector("[data-cal]"), w = c.app.querySelector("[data-cal-wrap]");
      const u = calendarUrl(c.d.ippo, calendarTitle(c.d));
      if (a && u) a.href = u;
      if (w) w.hidden = !u;
    }
  },
  onClick(t, c) {
    const mv = t.closest("[data-se-move]");
    if (mv) {
      const [n, dir] = mv.dataset.seMove.split(",").map(Number), m = n + dir;
      if (m >= 1 && m <= STEP_MAX && (c.v(yk(n)) || c.v(yk(m)))) { stepSwap(c, n, m); c.set("kettei", ""); c.rerender(); }
      return true;
    }
    const del = t.closest("[data-se-del]");
    if (del) { stepDel(c, Number(del.dataset.seDel)); c.set("kettei", ""); c.rerender(); return true; }
    if (t.closest("[data-plan-done]")) {
      const m = [...(c.d.tk1 ? [] : ["上の緑のボタンで、別のAIにチェックを送る"]), ...missing(c)], p = c.app.querySelector("[data-plan-miss]");
      if (m.length) { if (p) { p.hidden = false; p.textContent = `まだ：${m.join("・")}`; } return true; }
      if (p) p.hidden = true;
      const dlg = c.app.querySelector("[data-plan-dlg]");
      if (dlg) { dlg.innerHTML = planDialog(c); dlg.showModal?.(); }
      return true;
    }
    if (t.closest("[data-plan-fix]")) { c.app.querySelector("[data-plan-dlg]")?.close?.(); return true; }
    if (t.closest("[data-plan-go]")) { c.set("kettei", 1); c.app.querySelector("[data-plan-dlg]")?.close?.(); c.go(4); return true; }
    const hh = t.closest("[data-houhou]");
    if (hh) { c.set("houhou", c.d.houhou === hh.dataset.houhou ? "" : hh.dataset.houhou); c.rerender(); return true; }
    if (t.closest("[data-tk1]")) { c.set("tk1", c.d.tk1 ? "" : 1); c.rerender(); return true; }
    const cp = t.closest("[data-copy-tk2]");
    if (cp) {
      const text = c.v("tk2");
      if (!tk2ok(c)) { const m = c.app.querySelector("[data-tk2-msg]"); if (m) { m.hidden = false; m.textContent = text ? "＿＿のところを、自分の言葉にしよう" : "先に、AIに送る文を作ろう"; } return true; }
      if (!c.d.tk2c) c.set("tk2c", Date.now());
      (navigator.clipboard?.writeText(text) || Promise.reject()).catch(() => {
        const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
      });
      cp.textContent = "コピーしました ✓";
      setTimeout(() => { cp.textContent = "この文をコピーする"; }, 2500);
      unlockLater(c);
      return true;
    }
    const ct = t.closest("[data-copytext]");
    if (ct) {
      const text = ct.dataset.copytext;
      (navigator.clipboard?.writeText(text) || Promise.reject()).catch(() => {
        const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
      });
      const tag = ct.querySelector(".ot-copy");
      if (tag) { ct.classList.add("copied"); tag.textContent = "コピーしました ✓"; setTimeout(() => { ct.classList.remove("copied"); tag.textContent = "コピー"; }, 1600); }
      else { const was = ct.textContent; ct.textContent = "コピーしました ✓"; setTimeout(() => { ct.textContent = was; }, 1500); }
      return true;
    }
    if (t.closest("[data-review-open]")) { openGemini({ force: true, key: "gcis_gemini_L05_review" }); return true; }
    // コピーと「新しいチャットを開く」を1つのボタンに（12/9 先生：別々だと、同じチャットに貼ってしまう）
    // 先にコピー（このページに焦点があるうちに、同期で）→ そのあとで窓を開く。開いた窓は新しいチャットに切りかわる
    if (t.closest("[data-review-go]")) {
      c.set("tk1", 1); // 12/11 先生：「チェックを送った」のボタンはなくす → 緑のボタンを押したらチェックに進んだことにする
      const text = promptReview(c);
      let ok = false;
      try { const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); ok = document.execCommand("copy"); ta.remove(); } catch { ok = false; }
      if (!ok) navigator.clipboard?.writeText(text).catch(() => {});
      const r = openGemini({ force: true, key: "gcis_gemini_L05_review" });
      const m = c.app.querySelector("[data-review-msg]");
      if (m) {
        m.hidden = false;
        m.innerHTML = r === "blocked"
          ? "ポップアップが止められました。アドレスバー右の表示から、このサイトのポップアップを許可して、もう一度押そう。"
          : "コピーしました ✓　Geminiの<b>新しいチャット</b>で <kbd>Ctrl</kbd>＋<kbd>V</kbd> → 送ろう。";
      }
      return true;
    }
    if (t.closest("[data-fullscreen]")) {
      const el = c.app.querySelector("[data-bigcard]");
      el?.requestFullscreen?.().catch(() => {});
      return true;
    }
    return false;
  }
};
