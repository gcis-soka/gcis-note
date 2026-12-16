// 教員用：表を先生の Google ドライブのスプレッドシートに書き出す（12/16・成績用の進度表から使う）
// 許可は drive.file だけ（このアプリが作ったファイルしか読み書きできない。先生のほかのファイルには触れない）
// 前に作ったファイル（id）があれば、新しいタブを先頭に足す。なければ新しく作る
// 必要な設定：Google Cloud で Google Sheets API を有効にする（tools/setup-sheets.sh）
export const SHEETS_SCOPE = "https://www.googleapis.com/auth/drive.file";
const API = "https://sheets.googleapis.com/v4/spreadsheets";

async function call(token, url, method, body) {
  const r = await fetch(url, {
    method, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j?.error?.message || `HTTP ${r.status}`); e.status = r.status; e.reason = j?.error?.status || ""; e.detail = JSON.stringify(j?.error || {}); throw e; }
  return j;
}

// values：2次元配列（1行目＝条件、2行目＝見出し）。数字は数字のまま入る（RAW：= で始まる文も式にならない）
export async function writeSheet({ token, title, tab, values, id }) {
  tab = String(tab);
  let sid, spreadsheetId = id || "", url = "";
  if (spreadsheetId) {
    for (let k = 1; k <= 5 && !sid && sid !== 0; k++) {
      const name = k === 1 ? tab : `${tab}（${k}）`; // 同じ分に2回押したとき
      try {
        const r = await call(token, `${API}/${spreadsheetId}:batchUpdate`, "POST",
          { requests: [{ addSheet: { properties: { title: name, index: 0, gridProperties: { frozenRowCount: 2 } } } }] });
        sid = r.replies[0].addSheet.properties.sheetId; tab = name;
        url = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit#gid=${sid}`;
      } catch (e) {
        if (e.status === 400 && /already exists/i.test(e.message) && k < 5) continue;
        if (e.status !== 404 && e.status !== 403) throw e;
        spreadsheetId = ""; break; // 消された・開けないファイル → 新しく作る
      }
    }
  }
  let created = false;
  if (!spreadsheetId) {
    const r = await call(token, API, "POST", {
      properties: { title, locale: "ja_JP", timeZone: "Asia/Tokyo" },
      sheets: [{ properties: { title: tab, gridProperties: { frozenRowCount: 2 } } }]
    });
    spreadsheetId = r.spreadsheetId; sid = r.sheets[0].properties.sheetId; url = r.spreadsheetUrl; created = true;
  }
  const range = `'${tab.replace(/'/g, "''")}'!A1`;
  await call(token, `${API}/${spreadsheetId}/values/${encodeURIComponent(range)}?valueInputOption=RAW`, "PUT", { values });
  const cols = Math.max(...values.map(r => r.length));
  await call(token, `${API}/${spreadsheetId}:batchUpdate`, "POST", { requests: [
    { repeatCell: { range: { sheetId: sid, startRowIndex: 0, endRowIndex: 1 },
      cell: { userEnteredFormat: { textFormat: { italic: true, foregroundColor: { red: .4, green: .4, blue: .4 } } } }, fields: "userEnteredFormat.textFormat" } },
    { repeatCell: { range: { sheetId: sid, startRowIndex: 1, endRowIndex: 2 },
      cell: { userEnteredFormat: { textFormat: { bold: true }, backgroundColor: { red: .89, green: .94, blue: .92 } } }, fields: "userEnteredFormat(textFormat,backgroundColor)" } },
    { setBasicFilter: { filter: { range: { sheetId: sid, startRowIndex: 1, endRowIndex: values.length, startColumnIndex: 0, endColumnIndex: cols } } } },
    { autoResizeDimensions: { dimensions: { sheetId: sid, dimension: "COLUMNS", startIndex: 0, endIndex: cols } } }
  ] });
  return { id: spreadsheetId, url, created };
}

// 失敗したときに先生に見せる一言
export function sheetError(e) {
  const m = String(e?.message || e || ""), d = String(e?.detail || "");
  if (/popup-closed|cancelled-popup|user-cancelled/i.test(m)) return "許可の画面が閉じられました。もう一度押してください。";
  if (/popup-blocked/i.test(m)) return "ポップアップがブロックされました。このサイトのポップアップを許可してから、もう一度押してください。";
  if (/user-mismatch/i.test(m)) return "いまログインしているアカウントとは別のアカウントが選ばれました。同じアカウントを選んでください。";
  if (/demo/.test(m)) return "デモでは作れません（表をコピーは使えます）。";
  if (/SERVICE_DISABLED|has not been used|is disabled/i.test(m + d)) return "Google Sheets API が有効になっていません（設定は tools/setup-sheets.sh）。いまは「表をコピー」を使ってください。";
  if (e?.status === 401) return "許可の期限が切れました。もう一度押してください。";
  if (e?.status === 403) return "Google に断られました（学校の設定でアプリの連携が止められている可能性）。いまは「表をコピー」を使ってください。";
  return `作れませんでした（${m}）。いまは「表をコピー」を使ってください。`;
}
