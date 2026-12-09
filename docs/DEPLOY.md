# 公開手順（GitHub → Netlify → 管理画面ログイン → 独自ドメイン）

コード側の準備（`netlify.toml`、Decap CMS 設定、サイトマップ、robots.txt）は完了しています。以下はアカウント操作が必要な部分です。

## 1. GitHub
- `public/admin/config.yml` は `main` ブランチを保存先にしています。**開発ブランチを `main` に取り込んでください**（リポジトリの Default branch も `main`）。
- 管理画面にログインする人は、このリポジトリに **書き込み権限（Write）** が必要です（Settings → Collaborators）。

## 2. Netlify にサイトを作る
1. Netlify → Add new site → Import an existing project → GitHub → このリポジトリ、ブランチ `main`
2. Build command `npm run build` / Publish directory `dist`（`netlify.toml` に記載済みなので自動入力されます）
3. Deploy。以後、`main` に変更が入るたびに自動で再デプロイされます（管理画面での「公開」も同じ）

## 3. 管理画面（/admin/）のログイン設定 — GitHub OAuth
秘密鍵（Client Secret）は Netlify にだけ保存し、リポジトリにもブラウザにも置きません。
1. GitHub → Settings → Developer settings → OAuth Apps → New OAuth App
   - Homepage URL: サイトの URL（例 `https://xxxx.netlify.app`）
   - Authorization callback URL: `https://api.netlify.com/auth/done`
2. 作成後に表示される Client ID と Client Secret を控える
3. Netlify → Site configuration → Access & security → OAuth → Install provider → GitHub に Client ID / Secret を入力
4. `https://（サイトURL）/admin/` を開いて「GitHub でログイン」

独自ドメインで `/admin/` を使う場合は、`public/admin/config.yml` の `backend:` に `site_domain: xxxx.netlify.app`（Netlify の標準ドメイン）を追加してください。

## 4. 独自ドメイン（Google Workspace のメールを壊さない）
最重要: **MX レコード（および SPF / DKIM などの TXT レコード）は変更・削除しない。**
1. Netlify → Domain management → Add a domain
2. DNS は **今のDNS管理画面のまま** で、Web 用のレコードだけ追加・変更する
   - `www` → CNAME → `xxxx.netlify.app`
   - ルートドメイン → Netlify が指示する値（A レコード、または ALIAS/ANAME）
3. 既存の MX / TXT はそのまま残す
4. Netlify の「Netlify DNS に移行」は、**移行前に既存レコード（特に MX・TXT）をすべて Netlify 側へ複製できる場合のみ** 使う（迷ったら使わない）
5. HTTPS（Let's Encrypt）は Netlify が自動発行

## 5. 公開前チェックリスト
- [ ] `/`, `/works`, `/illustration`, `/about`（→ `/#about`）が開く
- [ ] ライトボックス：矢印・左右キー・Esc・スワイプ・閉じた後のスクロール位置
- [ ] 動画の再生（YouTube / Vimeo / ファイル）
- [ ] JP / EN 切り替え
- [ ] スマホ表示
- [ ] 管理画面で作品を1件追加 → 公開 → サイトに反映される
- [ ] 仮画像・仮のプロフィール（`profile.json`）・メールアドレスを実データに差し替え済み
