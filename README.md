# Illustrator Portfolio

Astro 製の静的ポートフォリオサイト（デザイン C を正式採用）。作品の管理は Decap CMS（`/admin/`）から行います。

## ページ構成
| URL | 内容 |
|---|---|
| `/` | HOME（横長の大きな画像）＋ ABOUT（同じページの下部。`/about` は `/#about` に移動） |
| `/works` | WORKS（縦1列、クリックでライトボックス／カルーセル） |
| `/illustration` | ILLUSTRATION（IMAGE / VIDEO 切り替え） |
| `/admin/` | 作品管理画面（ナビには表示されない・要ログイン） |

作品の個別ページはありません。タイトル・制作年・説明は任意項目で、サイトには自動表示されません。

## ローカルでの起動（Windows：コマンドプロンプト）
1. 初回のみ Node.js（22.23.4 以上）と Git をインストール
2. エクスプローラーでこのフォルダ（`package.json` がある場所）を開き、アドレスバーに `cmd` と入力して Enter
3. 初回のみ `npm install`
4. `npm run dev` → ブラウザで http://localhost:4321/
5. 止めるときは Ctrl + C ／ 最新の変更は `git pull`

### 管理画面をローカルで試す
コマンドプロンプトを2つ開き、それぞれ次を実行します。
```bash
npm run dev
```
```bash
npm run cms
```
http://localhost:4321/admin/ を開き「ログイン」を押すと、認証なしでローカルのファイルを直接編集できます（本番では GitHub ログインが必要）。

## WORKS：プロジェクトの管理（管理画面）
WORKS は「プロジェクト」単位です。右上の「WORKS」をクリックして出るメニューで切り替わり、選んだプロジェクトの画像・動画が縦1列で表示されます。
1. `/admin/` → 「WORKS（プロジェクト）」→「WORKS のプロジェクト一覧」
2. 「プロジェクト一覧」の「＋ プロジェクト」で追加（内部管理用ID＝半角英数字、プロジェクト名）。✕ で削除
3. 一覧の項目をドラッグすると並び替え（この順がドロップダウンの順）
4. 「最初に表示するプロジェクト」で初期表示を指定（未設定なら公開中の先頭）
5. 画像：「ファイルを選択」で複数枚まとめてアップロード → ドラッグで並び替え・個別削除
6. 動画：YouTube / Vimeo の URL か動画ファイル。サムネイル画像も登録
7. メニュー用サムネイル：未設定なら先頭の画像
8. 「非公開」をオンにするとメニューに出ません（データは残ります）
9. 右側のプレビューでメニューの並びと最初のギャラリーを確認

## ILLUSTRATION の追加・編集（管理画面）
1. `/admin/` → 「ILLUSTRATION（IMAGE / VIDEO）」→「＋ 作品」
2. 内部管理用ID、分類（IMAGE / VIDEO）、表示順を入力
3. 画像：複数枚アップロード → ドラッグで並び替え（この順でカルーセル表示）
4. 動画：YouTube / Vimeo の URL か動画ファイル＋一覧用サムネイル
5. サムネイル：未設定なら先頭の画像。「非公開」で隠せます
6. 同じ「作品グループ」名の作品は1つのカルーセルにまとまります
7. 保存：本番では「編集ワークフロー」（下書き → レビュー待ち → 準備完了 → 公開）。**公開すると Netlify が自動でサイトを更新**します

HOME の大きな画像・プロフィール・SNS・使用ソフトは「サイト設定」から変更します。

## データの場所
- WORKS: `src/content/projects/projects.json`（全プロジェクトを1ファイルで管理）
- ILLUSTRATION: `src/content/works/*.json`（1ファイル＝1作品）／画像: `src/assets/images/`／動画ファイル: `public/uploads/videos/`
- サイト設定: `src/content/settings/home.json`, `profile.json`
- 画像は自動で WebP / AVIF に変換・遅延読み込みされます（`src/assets/images/` に置く画像のみ）
- 仮画像の再生成: `npm run placeholders`

## 公開（GitHub + Netlify + 独自ドメイン）
`docs/DEPLOY.md` を参照してください。
