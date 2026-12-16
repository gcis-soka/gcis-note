// 教員画面：成績用の進度表（12/16）
// 何を数えるか（ステージ）と締め切りを「集計」として期ごとに保存し（settings/{期}）、
// 押したときに学年全員の提出を読んで、1人1行の表を作る。表はコピーしてスプレッドシートに貼る。
// 締め切りのあとに押しても、提出した時刻（submittedAt：最初に提出した時刻。直しても変わらない）で判定する。
import { escapeHtml as esc, classLabel, kiLabel, classSize, CLASSES, TEST_CLASS } from "./common.js";
import { SHEETS_SCOPE, writeSheet, sheetError } from "./sheets.js";

const MAX_TALLIES = 20; // firestore.rules と同じ
const newId = () => "t" + Date.now().toString(36);
// 締め切りは日本時間の「YYYY-MM-DDTHH:MM」で持つ（どの端末で開いても同じ時刻）
const dueDate = s => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s || "") ? new Date(s + ":00+09:00") : null;
const fmt = d => d ? d.toLocaleString("ja-JP", { timeZone: "Asia/Tokyo", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
const fmtMd = d => d ? d.toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo", month: "numeric", day: "numeric" }) : "";
const range = n => Array.from({ length: n }, (_, i) => i + 1);

// ステージ1つ分のセル。ok＝締め切りまでに提出（数える）／sub＝いつかは提出した
function stageCell(n, due) {
  if (!n) return { t: "", ok: false, sub: false };
  if (n.submitted) {
    const at = n.submittedAt || null;
    // 提出時刻がない記録（ふつうはない）は、締め切りまでに出したものとして数える
    if (!due || !at || at <= due) return { t: "○", ok: true, sub: true };
    return { t: `遅れ ${fmtMd(at)}`, ok: false, sub: true };
  }
  return { t: "途中", ok: false, sub: false };
}

// views：teacher.js の VIEWS（タブの名前に使う）／ids：ステージの順番
export function openTally({ be, dlg, ki, views, ids, demoGrade }) {
  const firstN = ids.indexOf("L05") + 1 || ids.length;
  const blank = () => ({ id: newId(), name: "", lessons: ids.slice(0, firstN), due: "" });
  let tallies = [], sel = null, edit = null, dirty = false;
  let result = null, busy = false, msg = "", msgHtml = "", loadErr = "", sheetBusy = false, newFile = false;
  const tabOf = id => views[id]?.tab || id;

  async function load() {
    try {
      const s = await be.getSettings(ki);
      tallies = Array.isArray(s?.tallies) ? s.tallies.filter(t => t && t.id) : [];
    } catch (e) {
      console.error(e);
      loadErr = "保存した集計を読み込めません（Firestore のルールが最新か確認してください）。ここで作った集計で表は作れます。";
      tallies = [];
    }
    if (!tallies.length) { edit = { ...blank(), name: "2学期" }; sel = null; dirty = true; }
    else pick(tallies[tallies.length - 1].id);
    render();
  }
  function pick(id) {
    const t = tallies.find(x => x.id === id);
    sel = t ? t.id : null;
    edit = t ? { ...t, lessons: ids.filter(i => (t.lessons || []).includes(i)) } : blank();
    dirty = !t; result = null; msg = ""; msgHtml = ""; newFile = false;
  }

  function render() {
    const opts = tallies.map(t => `<option value="${esc(t.id)}" ${t.id === sel ? "selected" : ""}>${esc(t.name || "（名前なし）")}</option>`).join("")
      + `<option value="" ${sel ? "" : "selected"}>＋ 新しく作る</option>`;
    const due = dueDate(edit.due);
    dlg.innerHTML = `
      <div class="dlg tally">
        <div class="dlg-head"><h3>成績用の進度表（${esc(kiLabel(ki))}）</h3><button class="btn ghost small" id="ty-close">閉じる</button></div>
        <p class="hint">選んだステージのうち、<b>締め切りまでに提出したもの</b>を1人ずつ数えます。締め切りのあとに押しても、提出した時刻で判定します（提出後に直しても時刻は変わりません）。</p>
        ${loadErr ? `<p class="error">${esc(loadErr)}</p>` : ""}
        <div class="ty-set">
          <div class="ty-line">
            <label>集計 <select id="ty-sel">${opts}</select></label>
            <label>名前 <input type="text" id="ty-name" value="${esc(edit.name)}" placeholder="例：2学期" maxlength="30"></label>
          </div>
          <div class="ty-line">
            <label>締め切り <input type="datetime-local" id="ty-due" value="${esc(edit.due || "")}"></label>
            <span class="hint">${due ? `${esc(fmt(due))} までの提出を数える（日本時間）` : "空のときは、押した時点での提出を数える"}</span>
          </div>
          <div class="ty-stages">${ids.map(id => `<label class="ty-chk"><input type="checkbox" data-ty-stage="${id}" ${edit.lessons.includes(id) ? "checked" : ""}> ${esc(tabOf(id))}</label>`).join("")}</div>
          <div class="ty-line">
            <button class="btn small ${dirty ? "primary" : "ghost"}" id="ty-save">${sel ? "この集計を保存" : "集計として保存"}</button>
            ${sel ? `<button class="btn ghost small" id="ty-del">この集計を消す</button>` : ""}
            <span class="hint" id="ty-state">${dirty ? "まだ保存していません（保存しなくても表は作れます）" : "保存済み"}</span>
          </div>
        </div>
        <div class="ty-line ty-run">
          <button class="btn primary" id="ty-build" ${busy || !edit.lessons.length ? "disabled" : ""}>${busy ? "読み込み中…" : "読み込んで表を作る"}</button>
          ${result ? `<button class="btn primary" id="ty-copy">表をコピー</button>
            <button class="btn" id="ty-sheet" ${sheetBusy ? "disabled" : ""}>${sheetBusy ? "作っています…" : "スプレッドシートに出す"}</button>
            ${edit.sheet?.id ? `<label class="ty-chk"><input type="checkbox" id="ty-newfile" ${newFile ? "checked" : ""}> 新しいファイルに作る</label>` : ""}` : ""}
          <span class="hint" id="ty-msg">${msgHtml || esc(msg)}</span>
        </div>
        ${result ? `<p class="hint">スプレッドシートは先生の Google ドライブに作ります（このアプリが作ったファイルしか触れない許可だけを求めます）。${edit.sheet?.id
          ? `この集計では<a href="${esc(edit.sheet.url || "")}" target="_blank" rel="noopener">前に作ったファイル ↗</a>に、取得した日時のタブを足します。`
          : sel && !dirty ? "作ったファイルは集計に覚えておき、次からは同じファイルにタブを足します。" : "集計を保存しておくと、次からは同じファイルにタブを足します（保存しないと毎回新しいファイル）。"}</p>` : ""}
        <div id="ty-out">${result ? outHtml() : ""}</div>
      </div>`;
    if (!dlg.open) dlg.showModal();
    bind();
  }

  function bind() {
    const $ = id => dlg.querySelector("#" + id);
    $("ty-close").onclick = () => dlg.close();
    $("ty-sel").onchange = e => { pick(e.target.value); render(); };
    $("ty-name").oninput = e => { edit.name = e.target.value; touch(); };
    $("ty-due").onchange = e => { edit.due = e.target.value; touch(); render(); };
    dlg.querySelectorAll("[data-ty-stage]").forEach(c => c.onchange = () => {
      edit.lessons = ids.filter(i => dlg.querySelector(`[data-ty-stage="${i}"]`).checked);
      touch(); render();
    });
    $("ty-save").onclick = save;
    if ($("ty-del")) $("ty-del").onclick = del;
    $("ty-build").onclick = build;
    if ($("ty-copy")) $("ty-copy").onclick = copy;
    if ($("ty-sheet")) $("ty-sheet").onclick = toSheet;
    if ($("ty-newfile")) $("ty-newfile").onchange = e => { newFile = e.target.checked; };
  }
  function touch() {
    dirty = true; result = null;
    const s = dlg.querySelector("#ty-state"); if (s) s.textContent = "まだ保存していません（保存しなくても表は作れます）";
    const b = dlg.querySelector("#ty-save"); if (b) b.classList.replace("ghost", "primary");
    const o = dlg.querySelector("#ty-out"); if (o) o.innerHTML = "";
    ["#ty-copy", "#ty-sheet"].forEach(q => dlg.querySelector(q)?.remove());
    dlg.querySelector("#ty-newfile")?.closest("label")?.remove();
    msgHtml = ""; const m = dlg.querySelector("#ty-msg"); if (m) m.textContent = "";
  }

  async function save() {
    const t = { id: edit.id, name: String(edit.name || "").trim().slice(0, 30) || "（名前なし）", lessons: [...edit.lessons], due: edit.due || "",
      ...(edit.sheet?.id ? { sheet: { id: edit.sheet.id, url: edit.sheet.url || "" } } : {}) };
    const next = tallies.some(x => x.id === t.id) ? tallies.map(x => x.id === t.id ? t : x) : [...tallies, t];
    if (next.length > MAX_TALLIES) { msg = `集計は${MAX_TALLIES}個までです。使わないものを消してください。`; render(); return; }
    try {
      await be.saveTallies(ki, next);
      tallies = next; sel = t.id; edit = { ...t }; dirty = false; msg = "保存しました ✓"; msgHtml = "";
    } catch (e) { console.error(e); msg = "保存できませんでした（Firestore のルールが最新か確認してください）"; }
    render();
  }
  async function del() {
    const b = dlg.querySelector("#ty-del");
    if (!b.dataset.armed) { b.dataset.armed = "1"; b.textContent = "本当に消す？ もう一度押すと消えます"; return; }
    const next = tallies.filter(x => x.id !== sel);
    try { await be.saveTallies(ki, next); tallies = next; msg = "消しました"; }
    catch (e) { console.error(e); msg = "消せませんでした"; msgHtml = ""; render(); return; }
    if (tallies.length) pick(tallies[tallies.length - 1].id); else pick("");
    msg = "消しました"; render();
  }

  async function build() {
    busy = true; msg = ""; msgHtml = ""; render();
    try {
      const g = be.demo ? demoGrade() : await be.getGrade({ ki }, edit.lessons);
      result = makeTable(g);
      msg = "";
    } catch (e) {
      console.error(e); result = null;
      msg = "読み込めません（権限エラー）。先生のアカウント（@soka.ed.jp）か確認してください。";
    }
    busy = false; render();
  }

  // 1人1行：クラス・番号順。まだログインしていない番号も入れる（提出数0）
  function makeTable(g) {
    const due = dueDate(edit.due), lessons = [...edit.lessons], at = new Date();
    const note = {};
    (g.notes || []).forEach(n => { note[n.uid + "_" + n.lesson] = n; });
    const people = (g.students || []).filter(s => s.ki === ki);
    const rows = people.map(s => {
      const cells = lessons.map(l => stageCell(note[s.uid + "_" + l], due));
      return { c: s.class, number: s.number, name: s.name || "", email: s.email || "", cells,
        n: cells.filter(x => x.ok).length, nAll: cells.filter(x => x.sub).length, memo: "" };
    });
    // 番号の重なり・大きすぎる番号（入力ミスの可能性）に印
    CLASSES.forEach(c => {
      const mine = rows.filter(r => r.c === c), size = classSize(ki, c);
      const seen = {}; mine.forEach(r => { seen[r.number] = (seen[r.number] || 0) + 1; });
      mine.forEach(r => {
        if (seen[r.number] > 1) r.memo = "番号が重なっている（入力ミス？）";
        else if (r.number > size) r.memo = `${size}番より大きい番号（入力ミス？）`;
      });
      const have = new Set(mine.map(r => r.number));
      range(size).filter(n => !have.has(n)).forEach(n => rows.push({ c, number: n, name: "", email: "", cells: lessons.map(() => ({ t: "" })), n: 0, nAll: 0, memo: "まだログインしていない" }));
    });
    rows.filter(r => r.c === TEST_CLASS).forEach(r => { r.memo = "クラスを「テスト」にしている"; });
    const order = c => c === TEST_CLASS ? 99 : c;
    rows.sort((a, b) => order(a.c) - order(b.c) || a.number - b.number || a.email.localeCompare(b.email));
    return { rows, lessons, due, dueText: edit.due, at, name: String(edit.name || "").trim() || "進度表" };
  }

  // 画面の表とコピーする表は同じ中身
  function sheet() {
    const r = result, N = r.lessons.length;
    const info = `${r.name}｜${kiLabel(ki)}｜締め切り ${r.due ? fmt(r.due) : "なし（取得した時点）"}｜${fmt(r.at)} に取得`;
    const head = ["クラス", "番号", "名前", "アドレス", ...r.lessons.map(tabOf), `提出数（/${N}）`, "締め切り後も含めた提出数", "メモ"];
    const body = r.rows.map(x => [classLabel(x.c), x.number, x.name, x.email, ...x.cells.map(c => c.t), x.n, x.nAll, x.memo]);
    return { info, head, body, N };
  }
  function outHtml() {
    const { info, head, body, N } = sheet(), rows = result.rows;
    const dist = range(N + 1).map(i => N + 1 - i).map(k => ({ k, n: rows.filter(x => x.n === k).length })).filter(x => x.n || x.k === N || x.k === 0);
    const late = rows.filter(x => x.nAll > x.n).length;
    return `
      <p class="hint">${esc(info)}</p>
      <div class="ty-dist"><span class="hint">提出数：</span>${dist.map(x => `<span class="mchip ${x.k === N ? "" : "zero"}">${x.k}/${N} <b>${x.n}</b>人</span>`).join("")}
        ${late ? `<span class="hint">締め切り後に出したステージがある人：${late}人（「遅れ」と表示。提出数には入れない）</span>` : ""}</div>
      <div class="tbl-wrap ty-wrap"><table class="tbl ty-tbl">
        <thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${body.map(b => `<tr>${b.map((c, i) => `<td class="${i === 3 ? "addr-cell" : "nowrap"}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table></div>
      <p class="hint">「表をコピー」を押して、スプレッドシートの左上（A1）を選んで貼りつけ（Ctrl＋V）。1行目は集計の条件、2行目が見出しです。名前は Google の表示名で、生徒がアプリを開いたときに入ります（12/16 からあと、まだ開いていない人は空）。</p>`;
  }

  // ③ スプレッドシートに出す。許可のポップアップは押したその場で開く（あとで開くとブロックされる）
  async function toSheet() {
    const { info, head, body } = sheet();
    const r = result, p = Object.fromEntries(new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(r.at).map(x => [x.type, x.value]));
    const tab = `${p.month}月${p.day}日 ${p.hour}時${p.minute}分 取得`;
    const title = `探究ノート 進度表 ${r.name}（${kiLabel(ki)}）`;
    const reuse = !newFile && edit.sheet?.id ? edit.sheet.id : "";
    let token;
    try { token = await be.googleToken(SHEETS_SCOPE); }
    catch (e) { console.error(e); msg = sheetError(e); msgHtml = ""; render(); return; }
    sheetBusy = true; msg = ""; msgHtml = ""; render();
    try {
      const out = await writeSheet({ token, title, tab, values: [[info], head, ...body], id: reuse });
      msgHtml = `${out.created ? "スプレッドシートを作りました" : "タブを足しました"} ✓（${body.length}人）<a href="${esc(out.url)}" target="_blank" rel="noopener">開く ↗</a>`;
      // 保存済みの集計なら、ファイルを覚えておく（次は同じファイルにタブを足す）
      if (sel && sel === edit.id && !dirty && (out.id !== edit.sheet?.id)) {
        edit.sheet = { id: out.id, url: `https://docs.google.com/spreadsheets/d/${out.id}/edit` };
        const next = tallies.map(x => x.id === sel ? { ...x, sheet: edit.sheet } : x);
        try { await be.saveTallies(ki, next); tallies = next; newFile = false; }
        catch (e) { console.error(e); msgHtml += "（ファイルを集計に覚えられませんでした）"; }
      }
    } catch (e) {
      console.error(e);
      if (e?.status === 401) be.forgetGoogleToken(SHEETS_SCOPE);
      msg = sheetError(e); msgHtml = "";
    }
    sheetBusy = false; render();
  }

  async function copy() {
    const { info, head, body } = sheet();
    const clean = v => String(v ?? "").replace(/[\t\r\n]+/g, " ");
    const tsv = [[info], head, ...body].map(r => r.map(clean).join("\t")).join("\n");
    let ok = false;
    try { await navigator.clipboard.writeText(tsv); ok = true; }
    catch {
      const ta = document.createElement("textarea"); ta.value = tsv; dlg.appendChild(ta); ta.select();
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      ta.remove();
    }
    const m = dlg.querySelector("#ty-msg");
    if (m) m.textContent = ok ? `コピーしました ✓（${body.length}人）スプレッドシートの A1 に貼りつけてください` : "コピーできませんでした。もう一度押してください";
  }

  dlg.innerHTML = `<div class="dlg"><p class="hint">読み込み中…</p></div>`;
  if (!dlg.open) dlg.showModal();
  load();
}
