// firestore.rules の自動テスト（配信の前に GitHub Actions が実行。1つでも失敗したら配信しない）
// 手元で試すとき：npx firebase-tools emulators:exec --only firestore --project demo-gcis "node tools/rules.test.mjs"
// ルールを変えたら、ここにも「通るべきもの」「通ってはいけないもの」を足す
import { readFileSync } from "node:fs";
import {
  initializeTestEnvironment, assertSucceeds, assertFails
} from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, deleteDoc, collection, getDocs, query, where, serverTimestamp, getCountFromServer } from "firebase/firestore";

const env = await initializeTestEnvironment({
  projectId: "demo-gcis",
  firestore: { rules: readFileSync(new URL("../firestore.rules", import.meta.url), "utf8") }
});

// ---- 登場人物 ----
const S1 = { uid: "s1", email: "59s1@tokyo.soka.ed.jp" };   // 生徒（3組12番）
const S2 = { uid: "s2", email: "59s2@tokyo.soka.ed.jp" };   // 別の生徒
const T  = { uid: "t1", email: "teacher@soka.ed.jp" };      // 教員
const X  = { uid: "x1", email: "someone@gmail.com" };       // 学校外
const as = (u, verified = true) => env.authenticatedContext(u.uid, { email: u.email, email_verified: verified }).firestore();

const prof = (u, o = {}) => ({ email: u.email, ki: "59", class: 3, number: 12, createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...o });
const note = (u, o = {}) => ({ uid: u.uid, lesson: "L01", ki: "59", class: 3, number: 12, step: 1, submitted: false, data: { odai1: "ゲーム" }, updatedAt: serverTimestamp(), ...o });

// 下準備（ルールを通さずに入れる）：S2 のプロフィールとノート
await env.withSecurityRulesDisabled(async c => {
  const db = c.firestore();
  await setDoc(doc(db, "students", S2.uid), prof(S2, { number: 13 }));
  await setDoc(doc(db, "notes", S2.uid + "_L01"), note(S2, { number: 13 }));
});

let pass = 0, fail = 0;
async function t(name, fn) {
  try { await fn(); pass++; console.log("  ✓ " + name); }
  catch (e) { fail++; console.log("  ✗ " + name + "\n      " + (e.message || e)); }
}

console.log("生徒");
const s1 = as(S1);
await t("自分のプロフィールを作れる", () => assertSucceeds(setDoc(doc(s1, "students", S1.uid), prof(S1))));
await t("期がアドレスと違うと作れない", () => assertFails(setDoc(doc(s1, "students", S1.uid), prof(S1, { ki: "58" }))));
await t("生徒もクラス「テスト」を選べる（今の仕様）", () => assertSucceeds(setDoc(doc(s1, "students", S1.uid), prof(S1, { class: 0 }))));
await t("番号42は作れない", () => assertFails(setDoc(doc(s1, "students", S1.uid), prof(S1, { number: 42 }))));
await t("余計な項目は入れられない", () => assertFails(setDoc(doc(s1, "students", S1.uid), prof(S1, { role: "teacher" }))));
await t("名前（Google の表示名）を入れられる", () => assertSucceeds(setDoc(doc(s1, "students", S1.uid), prof(S1, { name: "創価 太郎" }))));
await t("名前が長すぎる（61字）と入れられない", () => assertFails(setDoc(doc(s1, "students", S1.uid), prof(S1, { name: "あ".repeat(61) }))));
await t("名前は文字だけ", () => assertFails(setDoc(doc(s1, "students", S1.uid), prof(S1, { name: 123 }))));
await t("（戻す）3組12番", () => assertSucceeds(setDoc(doc(s1, "students", S1.uid), prof(S1))));
await t("他人のプロフィールは読めない", () => assertFails(getDoc(doc(s1, "students", S2.uid))));
await t("自分の L01 ノートを書ける", () => assertSucceeds(setDoc(doc(s1, "notes", S1.uid + "_L01"), note(S1))));
await t("自分のノートを読める", () => assertSucceeds(getDoc(doc(s1, "notes", S1.uid + "_L01"))));
await t("クラスをプロフィールと違えて書けない", () => assertFails(setDoc(doc(s1, "notes", S1.uid + "_L01"), note(S1, { class: 4 }))));
await t("自分の L02 ノートを書ける", () => assertSucceeds(setDoc(doc(s1, "notes", S1.uid + "_L02"), note(S1, { lesson: "L02", data: { did: "やった", q1: "なんで？" } }))));
await t("ID と回が食い違うと書けない（ID は L02・中身は L01）", () => assertFails(setDoc(doc(s1, "notes", S1.uid + "_L02"), note(S1))));
await t("自分の R01（Quest 1 の結果）を書ける", () => assertSucceeds(setDoc(doc(s1, "notes", S1.uid + "_R01"), note(S1, { lesson: "R01", step: 0, data: { did: "やった" } }))));
await t("自分の R01 を読める", () => assertSucceeds(getDoc(doc(s1, "notes", S1.uid + "_R01"))));
await t("他人の R01 は読めない", () => assertFails(getDoc(doc(s1, "notes", S2.uid + "_R01"))));
await t("自分の R02（Quest 2）を書ける", () => assertSucceeds(setDoc(doc(s1, "notes", S1.uid + "_R02"), note(S1, { lesson: "R02", step: 0, data: { honTitle: "『本』", isbn: "9784000000000", kokoro: "p.48 ひとこと" } }))));
await t("他人の R02 は読めない", () => assertFails(getDoc(doc(s1, "notes", S2.uid + "_R02"))));
await t("自分の L03（第3回）を書ける", () => assertSucceeds(setDoc(doc(s1, "notes", S1.uid + "_L03"), note(S1, { lesson: "L03", data: { p1Title: "論文", p1Url: "https://example.com" } }))));
await t("自分の R03（Quest 3）を書ける", () => assertSucceeds(setDoc(doc(s1, "notes", S1.uid + "_R03"), note(S1, { lesson: "R03", step: 0, data: { wakatta: "分かった", mada: "まだ" } }))));
await t("他人の R03 は読めない", () => assertFails(getDoc(doc(s1, "notes", S2.uid + "_R03"))));
await t("自分の L04（第4回）を書ける", () => assertSucceeds(setDoc(doc(s1, "notes", S1.uid + "_L04"), note(S1, { lesson: "L04", data: { toi: "なんで？", houhou: "観察" } }))));
await t("自分の R04（Quest 4）を書ける", () => assertSucceeds(setDoc(doc(s1, "notes", S1.uid + "_R04"), note(S1, { lesson: "R04", step: 0, data: { did: "やった", wakatta: "分かった", kini: "気になった" } }))));
await t("他人の R04 は読めない", () => assertFails(getDoc(doc(s1, "notes", S2.uid + "_R04"))));
await t("自分の L05（第5回）を書ける", () => assertSucceeds(setDoc(doc(s1, "notes", S1.uid + "_L05"), note(S1, { lesson: "L05", data: { houhou: "アンケート", ippo: "2026-12-26", kaeta: "相手を家族にした" } }))));
await t("他人の L05 は読めない", () => assertFails(getDoc(doc(s1, "notes", S2.uid + "_L05"))));
await t("自分の R05（冬休み）を書ける", () => assertSucceeds(setDoc(doc(s1, "notes", S1.uid + "_R05"), note(S1, { lesson: "R05", step: 0, data: { next: "2026-12-28", asked: "2026-12-26", delay: 1, wakatta: "分かった" } }))));
await t("R05：やることごとの記録（t1〜t10・m1〜m10）と直したやること（kae の入れ子）を書ける", () => assertSucceeds(setDoc(doc(s1, "notes", S1.uid + "_R05"), note(S1, { lesson: "R05", step: 1, data: { at: 3, t1: "2026-12-24", m1: "メモ", t2: "2026-12-27", m2: "メモ2", kae: { "3": "直したやること" }, hikaku: "一部当たり", zure: "理由", kini: "気になる" } }))));
await t("他人の R05 は読めない", () => assertFails(getDoc(doc(s1, "notes", S2.uid + "_R05"))));
await t("ID と回がちがうノートは書けない（L05 の ID に R05）", () => assertFails(setDoc(doc(s1, "notes", S1.uid + "_L05"), note(S1, { lesson: "R05" }))));
await t("まだないステージ（R06）は書けない", () => assertFails(setDoc(doc(s1, "notes", S1.uid + "_R06"), note(S1, { lesson: "R06" }))));
await t("まだない回（L06）は書けない", () => assertFails(setDoc(doc(s1, "notes", S1.uid + "_L06"), note(S1, { lesson: "L06" }))));
await t("まだない回（L99）は書けない", () => assertFails(setDoc(doc(s1, "notes", S1.uid + "_L99"), note(S1, { lesson: "L99" }))));
await t("他人のノートは読めない", () => assertFails(getDoc(doc(s1, "notes", S2.uid + "_L01"))));
// 問いの数（第4回の順位）
const cnt = (n) => ({ n, updatedAt: serverTimestamp() });
await t("自分の問いの数を書ける（同じ期）", () => assertSucceeds(setDoc(doc(s1, "counts", "59", "L04", S1.uid), cnt(12))));
await t("ほかの期には書けない", () => assertFails(setDoc(doc(s1, "counts", "58", "L04", S1.uid), cnt(12))));
await t("他人の数は書けない", () => assertFails(setDoc(doc(s1, "counts", "59", "L04", S2.uid), cnt(99))));
await t("数以外の項目は入れられない", () => assertFails(setDoc(doc(s1, "counts", "59", "L04", S1.uid), { n: 3, name: "x", updatedAt: serverTimestamp() })));
await t("数が多すぎる（501）と書けない", () => assertFails(setDoc(doc(s1, "counts", "59", "L04", S1.uid), cnt(501))));
await t("ほかの回（L03）には書けない", () => assertFails(setDoc(doc(s1, "counts", "59", "L03", S1.uid), cnt(3))));
await t("同じ期の人数を数えられる（順位）", () => assertSucceeds(getCountFromServer(query(collection(s1, "counts", "59", "L04"), where("n", ">", 5)))));
await t("ほかの期は数えられない", () => assertFails(getCountFromServer(collection(s1, "counts", "58", "L04"))));
await t("他人のノートは書けない", () => assertFails(setDoc(doc(s1, "notes", S2.uid + "_L01"), note(S2, { number: 13 }))));
await t("ノート一覧はまとめて読めない", () => assertFails(getDocs(collection(s1, "notes"))));
await t("ノートは消せない", () => assertFails(deleteDoc(doc(s1, "notes", S1.uid + "_L01"))));
await t("入力の項目が多すぎる（41個）と書けない", () => { // 12/6 上限を30→40に（第4回の項目が増えたため）
  const big = {}; for (let i = 0; i < 41; i++) big["k" + i] = "x";
  return assertFails(setDoc(doc(s1, "notes", S1.uid + "_L01"), note(S1, { data: big })));
});

console.log("教員");
const tdb = as(T);
await t("全員のプロフィールを読める", () => assertSucceeds(getDocs(collection(tdb, "students"))));
await t("全員のノートを読める", () => assertSucceeds(getDocs(collection(tdb, "notes"))));
await t("クラスで絞って全部の回を読める（第2回の表）", () => assertSucceeds(getDocs(query(collection(tdb, "notes"), where("class", "==", 3), where("ki", "==", "59")))));
await t("自分を「テスト・0番」で作れる", () => assertSucceeds(setDoc(doc(tdb, "students", T.uid), prof(T, { ki: "", class: 0, number: 0 }))));
await t("自分を3組にはできない", () => assertFails(setDoc(doc(tdb, "students", T.uid), prof(T, { ki: "", class: 3, number: 1 }))));
await t("（戻す）テスト・0番", () => assertSucceeds(setDoc(doc(tdb, "students", T.uid), prof(T, { ki: "", class: 0, number: 0 }))));
await t("自分のテストノートを書ける", () => assertSucceeds(setDoc(doc(tdb, "notes", T.uid + "_L01"), note(T, { ki: "", class: 0, number: 0 }))));
await t("自分のテストノート（第2回）を書ける", () => assertSucceeds(setDoc(doc(tdb, "notes", T.uid + "_L02"), note(T, { lesson: "L02", ki: "", class: 0, number: 0 }))));
await t("テストの問いの数は「t」に書ける", () => assertSucceeds(setDoc(doc(tdb, "counts", "t", "L04", T.uid), { n: 4, updatedAt: serverTimestamp() })));
await t("生徒の期には書けない", () => assertFails(setDoc(doc(tdb, "counts", "59", "L04", T.uid), { n: 4, updatedAt: serverTimestamp() })));
await t("生徒のノートは書き換えられない", () => assertFails(setDoc(doc(tdb, "notes", S2.uid + "_L01"), note(S2, { number: 13, step: 4 }))));
const tally = { id: "a", name: "2学期", lessons: ["L01", "R01"], due: "2026-12-21T23:59" };
const sets = (o = {}) => ({ tallies: [tally], updatedBy: T.email, updatedAt: serverTimestamp(), ...o });
await t("期ごとの設定（進度表の集計）を書ける", () => assertSucceeds(setDoc(doc(tdb, "settings", "59"), sets())));
await t("期ごとの設定を読める", () => assertSucceeds(getDoc(doc(tdb, "settings", "59"))));
await t("期なしの設定は「x」に書ける", () => assertSucceeds(setDoc(doc(tdb, "settings", "x"), sets())));
await t("期でない名前の設定は書けない", () => assertFails(setDoc(doc(tdb, "settings", "abc"), sets())));
await t("設定に余計な項目は入れられない", () => assertFails(setDoc(doc(tdb, "settings", "59"), sets({ scores: {} }))));
await t("設定の書いた人を別の人にできない", () => assertFails(setDoc(doc(tdb, "settings", "59"), sets({ updatedBy: "other@soka.ed.jp" }))));
await t("集計は20個まで", () => assertFails(setDoc(doc(tdb, "settings", "59"), sets({ tallies: Array(21).fill(tally) }))));
await t("設定は消せない", () => assertFails(deleteDoc(doc(tdb, "settings", "59"))));
await t("運用の記録（写した日時）を読める", () => assertSucceeds(getDoc(doc(tdb, "ops", "copyShape"))));
await t("運用の記録は書けない", () => assertFails(setDoc(doc(tdb, "ops", "copyShape"), { at: serverTimestamp() })));

console.log("学校外・未確認");
await t("生徒は設定を読めない", () => assertFails(getDoc(doc(s1, "settings", "59"))));
await t("生徒は運用の記録を読めない", () => assertFails(getDoc(doc(s1, "ops", "copyShape"))));
await t("生徒は設定を書けない", () => assertFails(setDoc(doc(s1, "settings", "59"), { tallies: [], updatedBy: S1.email, updatedAt: serverTimestamp() })));
await t("学校外のアカウントは読めない", () => assertFails(getDoc(doc(as(X), "notes", S2.uid + "_L01"))));
await t("学校外のアカウントはプロフィールを作れない", () => assertFails(setDoc(doc(as(X), "students", X.uid), prof(X, { ki: "" }))));
await t("メール未確認の生徒は書けない", () => assertFails(setDoc(doc(as(S1, false), "notes", S1.uid + "_L01"), note(S1))));
await t("ログインしていない人は読めない", () => assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), "notes", S2.uid + "_L01"))));

await env.cleanup();
console.log(`\n結果：${pass} 件成功／${fail} 件失敗`);
process.exit(fail ? 1 : 0);
