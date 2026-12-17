// 教員画面：AI分析用に書き出す（12/17）
// 「歩み」と同じ値（ayumi.js の AY_COLS）を1人1行の表にして、コピー → スプレッドシートの A1 に貼る
// 名前の代わりに「仮の番号」（uid から毎回同じ番号）。番号と生徒の対応表は別にコピーして先生の手元に置く
// 「AIへの説明」：列の意味・空の書き分け・見方（評価しない）を、データと一緒にAIへ渡す文
import { escapeHtml as esc, classLabel, kiLabel, lsGet, lsSet, TEST_CLASS } from "./common.js";
import { AY_COLS, NOT_YET, WORKING } from "./ayumi.js";

const GROUPS = [["A", "A 問いの移り変わり"], ["E", "E 予想と確かめ方"], ["D", "D 冬休みの粘り"], ["C", "C 頼まれていない「？」"]];
const IDS = [["cls", "クラス"], ["num", "出席番号"], ["name", "名前・アドレス"]];

// 仮の番号：uid から作る（いつ書き出しても同じ生徒は同じ番号。本番と開発版でも同じ）
const B32 = "23456789ABCDEFGHJKMNPQRSTVWXYZ";
function kariOf(uid) {
  let h = 0x811c9dc5;
  for (const ch of "gcis-ayumi:" + uid) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  let s = "";
  for (let i = 0; i < 5; i++) { s += B32[h % B32.length]; h = Math.floor(h / B32.length); }
  return "S-" + s;
}

// 生徒ごとに r.l01・r.r01 … をつける（教員画面の rows() と同じ形）
function joinRows(students, notes, ids) {
  const by = Object.fromEntries(ids.map(id => [id, Object.fromEntries(notes.filter(n => n.lesson === id).map(n => [n.uid, n]))]));
  const seen = new Set();
  return students.filter(s => s.class !== TEST_CLASS || students.every(x => x.class === TEST_CLASS))
    .map(s => ({ ...s, ...Object.fromEntries(ids.map(id => [id.toLowerCase(), by[id][s.uid] || null])) }))
    .sort((a, b) => (a.class - b.class) || (a.number - b.number))
    .map(r => { let k = kariOf(r.uid), n = 2; while (seen.has(k)) k = `${kariOf(r.uid)}-${n++}`; seen.add(k); return { ...r, kari: k }; });
}

const cell = v => String(v ?? "");
const tsvCell = v => cell(v).replace(/[\t\r\n]+/g, " ");

export function openAnalysis({ be, dlg, ki, cls, ids, classData, gradeData }) {
  const saved = (() => { try { return JSON.parse(lsGet("gcis_t_an") || "{}"); } catch { return {}; } })();
  const st = {
    range: cls > 0 && saved.range === "class" ? "class" : "grade",
    g: Object.fromEntries(GROUPS.map(([k]) => [k, saved.g?.[k] ?? true])),
    id: { cls: !!saved.id?.cls, num: !!saved.id?.num, name: false }, // 名前は毎回はずした状態から
    data: null, loading: false, error: "", msg: ""
  };
  const save = () => lsSet("gcis_t_an", JSON.stringify({ range: st.range, g: st.g, id: { cls: st.id.cls, num: st.id.num } }));

  const cols = () => [
    { h: "仮の番号", d: "生徒の仮の番号（名前の代わり。何度書き出しても同じ生徒は同じ番号）", f: r => r.kari },
    ...(st.id.cls ? [{ h: "クラス", d: "クラス", f: r => classLabel(r.class) }] : []),
    ...(st.id.num ? [{ h: "出席番号", d: "出席番号", f: r => r.number }] : []),
    ...(st.id.name ? [{ h: "名前", d: "名前", f: r => r.name || "" }, { h: "アドレス", d: "アドレス", f: r => r.email || "" }] : []),
    ...AY_COLS.filter(c => !GROUPS.some(([k]) => k === c.g) || st.g[c.g])
  ];

  async function load() {
    st.loading = true; st.error = ""; st.data = null; render();
    try {
      const g = st.range === "class" ? classData() : be.demo ? gradeData() : await be.getGrade({ ki }, ids);
      st.data = joinRows(g.students, g.notes, ids);
    } catch (e) { console.error(e); st.error = "読み込めませんでした。少し待ってから、もう一度開いてください。"; }
    st.loading = false; render();
  }

  // スプレッドシートに貼ると、改行は1つのセルの中の改行になる（HTMLの表）。テキストしか貼れないところには TSV
  async function copyTable(head, body, label) {
    const html = `<table><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${body.map(row =>
      `<tr>${row.map(v => `<td>${esc(cell(v)).replace(/\n/g, "<br>")}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    const tsv = [head, ...body].map(row => row.map(tsvCell).join("\t")).join("\n");
    let ok = false;
    try {
      if (window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([tsv], { type: "text/plain" }) })]);
        ok = true;
      }
    } catch (e) { console.error(e); }
    if (!ok) { try { await navigator.clipboard.writeText(tsv); ok = true; } catch (e) { console.error(e); } }
    st.msg = ok ? `${label}をコピーしました ✓（${body.length}人）スプレッドシートの A1 を選んで貼りつけ（Ctrl＋V）` : "コピーできませんでした。もう一度押してください";
    render();
  }
  async function copyText(text, label) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { console.error(e); }
    st.msg = ok ? `${label}をコピーしました ✓ AIに、データ（スプレッドシート）と一緒に渡してください` : "コピーできませんでした。もう一度押してください";
    render();
  }

  function explain() {
    const cs = cols(), n = st.data?.length || 0;
    const scope = st.range === "class" ? `${kiLabel(ki)} ${classLabel(cls)}` : `${kiLabel(ki)}（学年全員）`;
    return [
      "# 探究ノートの記録（AI分析用）についての説明",
      "",
      `高校1年の個人探究（2026年11月〜2027年1月。第1回 11/2 → 第6回 1/18 に問い（RQ）を書く）の記録です。範囲：${scope}・${n}人。1行が1人です。`,
      "生徒の名前の代わりに「仮の番号」を使っています。生徒について述べるときは、必ず仮の番号で示してください。",
      "",
      "## 分析の目的",
      "- 生徒一人ひとりを評価・順位づけすることではありません。生徒の様子を見取り、このプログラム（授業と働きかけ）が生徒の変化にどう関わったかを考えるためのものです。",
      "- 観点は学校の校訓「真理を求め、価値を創造する」に沿って決めました。",
      "  - 真理を求める：A 問いの豊かさ（はじめの自分の問いと比べて、解像度が上がり、世界が広がったか）／E 科学的に探究する力（予想が確かめられる形になったか、結果から考えたか、考えを改めたか）",
      "  - 価値を創造する：B（0→1・1→大・マイナス→プラス。小さなものも見逃さない）。B は数えず、A4・E3・E8・D5 を読むときの見方として使う",
      "  - 土台：C 熱中（頼まれていないのに出た「？」）／D 粘り強さ（冬休みにやってみて、止まったところ・立て直したところ）",
      "- 解像度：だれ・どこ・いつ・どれくらい・専門の言葉が入ったか、「なに」から「なぜ・しくみ」へ移ったか。広がり：問いに出てくる人が「自分 → 身近な人 → 社会」へ出たか（問いを絞ることは、狭くなったことではない）。",
      "",
      "## 回の順番と働きかけ",
      "第1回（気になることを3つの質問で書く→AIの説から1つ選ぶ→一歩と予想）→ Quest 1（一歩をやる）→ 第2回（班で報告・AIで記事を探して読む）→ Quest 2（本・動画）→ 第3回（論文を探す）→ Quest 3（論文を読む）→ 第4回（問いをたくさん出す→★→技とAIとの壁打ちで育てる→1つ選んで予想）→ Quest 4（先生と友だち・家族に問いを話し、予想を聞く）→ 第5回（AIと相談して計画→自分で計画カード）→ 冬休み（計画をやってみる）→ 第6回（1/18 RQ 第1版。まだ）",
      "",
      "## 空の欄の読み方（大切）",
      `- ${NOT_YET}：その回をまだ開いていない。「そこまで来ていない」という様子として読む。`,
      `- ${WORKING}：その回を開いたが、必須の欄をまだ書いていない（途中）。`,
      "- 【やっている途中】【まとめ前】：冬休みの計画をやっている途中で、まとめの画面にまだ来ていない。",
      "- 何も書いていない空欄：任意の欄が空。「やらなかった」とは限らないので、ないことを理由に判断しない。",
      "- 「 ／ 」は、1つの欄に複数の答えや改行があったときの区切り。",
      "- 説・計画案など、AIが書いた文は生徒の言葉ではない。第4回の育てた問い・第5回の計画には、AIとの相談が入っている。",
      "",
      "## 列の説明",
      ...cs.map(c => `- ${c.h}：${c.d}`),
      "",
      "## 頼みたいこと（例）",
      "1. 学年全体で、A1 → A2 → A5 → A7 と問いがどう変わったかの傾向を、解像度と広がりに分けて。どの働きかけのあとに変わった生徒が多いか。",
      "2. E1 → E4 → E7 → E8・E9 で、予想が確かめられる形になっていく様子。うまくいっていない生徒に共通する点。",
      "3. どこで止まっている生徒が多いか（進み・D）。止まった場所ごとの特徴。",
      "4. B（1→大・マイナス→プラス）にあたる、小さな価値の創造の例を、仮の番号と根拠の文つきで。",
      "5. このプログラムで、次に直すとよさそうな働きかけ。",
      "根拠には、表の文を短く引用し、仮の番号を添えてください。推測は推測と書いてください。"
    ].join("\n");
  }

  function render() {
    const cs = cols(), rs = st.data || [];
    const prev = rs.slice(0, 5);
    dlg.innerHTML = `
      <div class="dlg an">
        <div class="dlg-head"><h3>AI分析用に書き出す</h3><button class="btn ghost small" id="an-close">閉じる</button></div>
        <p class="hint">「歩み」と同じ値を、1人1行の表にします。名前の代わりに<b>仮の番号</b>が入ります。① データをコピー → スプレッドシートの A1 に貼る　② AIへの説明をコピー → データと一緒にAIへ　③ 対応表は、先生の手元（別のシート）だけに。</p>
        <div class="an-opts">
          <div><span class="an-k">範囲</span>
            <label><input type="radio" name="an-range" value="grade" ${st.range === "grade" ? "checked" : ""}> 学年全員（${esc(kiLabel(ki))}）</label>
            <label class="${cls > 0 ? "" : "dim"}"><input type="radio" name="an-range" value="class" ${st.range === "class" ? "checked" : ""} ${cls > 0 ? "" : "disabled"}> このクラス${cls > 0 ? `（${esc(classLabel(cls))}）` : ""}</label></div>
          <div><span class="an-k">観点</span>${GROUPS.map(([k, l]) => `<label><input type="checkbox" data-g="${k}" ${st.g[k] ? "checked" : ""}> ${esc(l)}</label>`).join("")}
            <span class="hint">（進み具合・出発点はいつも入ります。B は列にせず、説明に読み方を入れます）</span></div>
          <div><span class="an-k">見分ける列</span><label class="dim"><input type="checkbox" checked disabled> 仮の番号</label>
            ${IDS.map(([k, l]) => `<label class="${k === "name" ? "an-warn" : ""}"><input type="checkbox" data-id="${k}" ${st.id[k] ? "checked" : ""}> ${esc(l)}${k === "name" ? " ⚠" : ""}</label>`).join("")}</div>
          ${st.id.name ? `<p class="an-alert">名前とアドレスが入ります。AIに渡すデータには使わないでください（先生どうしで見るときだけ）。</p>`
            : st.id.cls ? `<p class="hint">クラスを入れると、自由記述と合わせて生徒が分かりやすくなります。クラスで比べたいときだけ入れてください。</p>` : ""}
        </div>
        <div class="an-bar">
          ${st.loading ? `<span>読み込んでいます…</span>` : st.error ? `<span class="error">${esc(st.error)}</span>` : `<span><b>${rs.length}</b>人・<b>${cs.length}</b>列</span>`}
          <button class="btn primary" id="an-data" ${rs.length ? "" : "disabled"}>データをコピー</button>
          <button class="btn" id="an-exp" ${rs.length ? "" : "disabled"}>AIへの説明をコピー</button>
          <button class="btn ghost" id="an-map" ${rs.length ? "" : "disabled"}>対応表をコピー</button>
        </div>
        ${st.msg ? `<p class="an-msg">${esc(st.msg)}</p>` : ""}
        ${prev.length ? `<p class="hint">はじめの${prev.length}人（見本）</p>
          <div class="tbl-wrap an-prev"><table class="tbl"><thead><tr>${cs.map(c => `<th>${esc(c.h)}</th>`).join("")}</tr></thead>
          <tbody>${prev.map(r => `<tr>${cs.map(c => `<td>${esc(cell(c.f(r)))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}
      </div>`;
    if (!dlg.open) dlg.showModal();
    dlg.querySelector("#an-close").onclick = () => dlg.close();
    dlg.querySelectorAll("[name=an-range]").forEach(x => x.onchange = () => { st.range = x.value; st.msg = ""; save(); load(); });
    dlg.querySelectorAll("[data-g]").forEach(x => x.onchange = () => { st.g[x.dataset.g] = x.checked; st.msg = ""; save(); render(); });
    dlg.querySelectorAll("[data-id]").forEach(x => x.onchange = () => { st.id[x.dataset.id] = x.checked; st.msg = ""; save(); render(); });
    const rsNow = st.data || [];
    dlg.querySelector("#an-data").onclick = () => copyTable(cs.map(c => c.h), rsNow.map(r => cs.map(c => c.f(r))), "データ");
    dlg.querySelector("#an-exp").onclick = () => copyText(explain(), "AIへの説明");
    dlg.querySelector("#an-map").onclick = () => copyTable(["仮の番号", "期", "クラス", "番号", "名前", "アドレス"],
      rsNow.map(r => [r.kari, kiLabel(r.ki), classLabel(r.class), r.number, r.name || "", r.email || ""]), "対応表");
  }

  render(); load();
}
