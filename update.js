// 新しい版が出たら、生徒が何もしなくても切り替わるようにする（12/7 先生：Ctrl+Shift+R に頼らない。生徒の体験として自動で更新するのが普通）
// しくみ：
//   配信のとき GitHub Actions が version.json（{"v": コミット}）を置く（手元・デモには無いので、そのときは何もしない）
//   開いたときの版を覚えておき、5分ごと・画面に戻ったとき・画面を移るときに version.json を見直す
//   版が変わっていたら "gcis-update" を知らせる。読み直すのは生徒画面の切れ目（次へ・もどる・提出・ホーム）だけで、
//   入力の途中や保存できていないときは読み直さない（student.js の maybeUpdate）
//   Firebase のロールバックでも version.json が戻るので、同じように切り替わる
const FILE = "version.json";
const EVERY = 5 * 60 * 1000;  // 定期の見直し
const MIN_GAP = 60 * 1000;    // 画面を移るたびに見に行かない（1分に1回まで）
const RESUME = "gcis_resume"; // 読み直したあとに開き直す回（タブの中だけ）

let base = null, pending = false, last = 0, started = false;

async function fetchVersion() {
  try {
    const r = await fetch(`${FILE}?t=${Date.now()}`, { cache: "no-store" });
    if (!r.ok) return null;
    const j = await r.json();
    return typeof j?.v === "string" && j.v ? j.v : null;
  } catch { return null; }
}

export const updatePending = () => pending;

// 版が変わったかを見る。force なしなら1分に1回まで
export async function checkUpdate(force = false) {
  if (!started || pending) return pending;
  if (!force && Date.now() - last < MIN_GAP) return pending;
  last = Date.now();
  const v = await fetchVersion();
  if (!v) return pending;
  if (base === null) { base = v; return pending; } // 開いたときに取れなかった分
  if (v !== base) {
    pending = true;
    window.dispatchEvent(new Event("gcis-update"));
  }
  return pending;
}

export async function startUpdateWatch() {
  if (started) return;
  started = true;
  base = await fetchVersion();
  last = Date.now();
  setInterval(() => checkUpdate(true), EVERY);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") checkUpdate(); });
}

// 読み直す。stageId を渡すと、読み直したあとにその回を開き直す（位置は保存済みの step）
export function reloadInto(stageId = "") {
  try { if (stageId) sessionStorage.setItem(RESUME, stageId); else sessionStorage.removeItem(RESUME); } catch { /* 使えなければホームから */ }
  location.reload();
}

// 読み直したあとに開き直す回（1回だけ取り出す）
export function takeResume() {
  try { const s = sessionStorage.getItem(RESUME); sessionStorage.removeItem(RESUME); return s; }
  catch { return null; }
}
