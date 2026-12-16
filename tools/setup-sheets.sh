#!/usr/bin/env bash
# 成績用の進度表を「スプレッドシートに出す」ための設定（一度だけ・Google Cloud Shell で実行）
#   使い方：bash setup-sheets.sh
# すること：本番・開発版のプロジェクトで Google Sheets API を有効にする（料金はかからない）
# アプリが求める許可は drive.file だけ（このアプリが作ったファイルしか触れない）。生徒には関係しない（教員画面だけ）
# 何度実行しても同じ結果になる
set -euo pipefail
PROD="gcis-note"
DEV="gcis-note-dev"
for P in "$DEV" "$PROD"; do
  printf '\n== %s：Google Sheets API を有効にする\n' "$P"
  gcloud services enable sheets.googleapis.com --project "$P"
done
printf '\n== 終わり。教員画面の「成績用の進度表」→「スプレッドシートに出す」で試してください\n'
printf '   「学校の設定でアプリの連携が止められている」と出たら、学校の Google Workspace の管理者に\n'
printf '   「%s（Firebase）のアプリに Google ドライブ（drive.file）の利用を許可してほしい」と頼む\n' "$PROD"
