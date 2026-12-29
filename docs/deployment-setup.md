# Ensoq Deployment & Setup Guide (Workers Builds / GitHub / 未認証 LINE ミニアプリ)

このドキュメントでは、**Cloudflare Workers Builds（GitHub 連携）** を使った本番自動デプロイ・PR Preview（通常 Web モード）と、**未認証 LINE ミニアプリ**のセットアップ手順をまとめます。

> GitHub Actions は品質チェック専用の [ci.yml](../.github/workflows/ci.yml)（トークン監査・型チェック・単体テスト・dry-run ビルド）のみを残し、デプロイおよび Preview は Cloudflare Workers Builds に一本化しています。

---

## 0. 動作モードの違い

| 環境 | `VITE_APP_MODE` | `VITE_LIFF_ID` | `@line/liff` 初期化 | D1 DB / Cron |
| --- | --- | --- | --- | --- |
| **Production (`main`)** | `production` | 発行した LIFF ID | 設定時のみ有効（外部リンクは `liff.openWindow({ external: true })`） | `ensoq-db` / Cron 有効 (`0 21 * * *` UTC = JST 06:00) |
| **PR Preview** | `preview` | 未設定（空） | **完全スキップ**（通常の Web アプリ＋上部に `Preview` バッジ） | `ensoq-db-preview` / Cron 無効 |
| **Local Dev** | 未設定 | 未設定 | **スキップ**（通常の Web アプリ） | ローカル `.cloudflare/state` |

---

## 1. Cloudflare 側の設定（Workers Builds）

### 1-1. D1 データベース作成（本番用 & Preview 用）
Cloudflare Dashboard（**Storage & Databases → D1**）またはローカルの `cf` CLI から作成し、発行された **Database ID (UUID)** を控えます。

```bash
pnpm exec cf auth login
pnpm exec cf d1 create ensoq-db           # 本番用
pnpm exec cf d1 create ensoq-db-preview   # Preview 用（推奨）
```

### 1-2. Worker の作成 & GitHub 連携
1. Cloudflare Dashboard → **Workers & Pages → Create → Import a repository** で `yahatapp/Ensoq` を選択。
2. Worker 名を `ensoq`、Production branch を `main` に設定。
3. **Settings → Build** で **Previews（Non-production branch builds）** を有効化。

### 1-3. Build / Deploy / Preview コマンドの設定
Workers Builds のデフォルトは `wrangler` になっているため、**Settings → Build → Build configuration** で以下に変更します：

- **Build command**: （空欄でOK。`cf deploy` / `cf previews deploy` が内部で `vite build` を実行するため二重ビルドを防げます）
- **Deploy command（Production）**:
  ```sh
  pnpm exec cf d1 migrations apply "$CLOUDFLARE_D1_ID" && pnpm exec cf deploy --force
  ```
- **Preview command（Preview / PR）**:
  ```sh
  pnpm exec cf d1 migrations apply "${CLOUDFLARE_PREVIEW_D1_ID:-$CLOUDFLARE_D1_ID}" && pnpm exec cf previews deploy
  ```
- **Build API token**:
  - Workers Builds の既定トークンに **D1: Edit** 権限が含まれていない場合、`cf d1 migrations apply` が権限不足で失敗します。**Settings → Build → Build API token** で **Workers Scripts: Edit** + **D1: Edit** + **Workers AI: Read/Edit** + **Workers Observability: Edit** を持つトークンを選択（またはカスタム設定）してください。

### 1-4. Variables と Secrets の設定（Production / Preview 別）

Cloudflare Dashboard には **2 種類の変数設定場所** があります。Ensoq で設定するのは **① ビルド時変数（Build variables and secrets）** のみです。

#### ① ビルド時変数：**Settings → Build → Build variables and secrets**（ここを設定）
Production と Preview で**別々に**設定できます。また各項目で **Variable（平文）** か **Secret（ビルドログ上でマスク）** かを選べます。

**Production（`production_settings`）**

| 変数名 | 種別 | 値 | 備考 |
| --- | --- | --- | --- |
| `CLOUDFLARE_D1_ID` | **Variable**（平文） | 本番 `ensoq-db` の UUID | `cloudflare.config.ts` と `cf d1 migrations apply` で使用 |
| `VITE_APP_MODE` | **Variable**（平文） | `production` | 本番モード指定 |
| `VITE_LIFF_ID` | **Variable**（平文） | 未認証 LINE ミニアプリの LIFF ID | 手順 3 で取得後に設定。`VITE_*` はクライアント JS に埋め込まれる公開値のため Variable でOK（ログを隠したい場合のみ Secret 化可） |

**Preview（`previews_base_config`）**

| 変数名 | 種別 | 値 | 備考 |
| --- | --- | --- | --- |
| `CLOUDFLARE_PREVIEW_D1_ID` | **Variable**（平文） | Preview `ensoq-db-preview` の UUID | 本番と DB を共有する場合は本番と同じ UUID を入れるか `CLOUDFLARE_D1_ID` を設定 |
| `VITE_APP_MODE` | **Variable**（平文） | `preview` | **必須**：`@line/liff` の読み込み・初期化を完全スキップし通常 Web モードで起動 |
| `VITE_LIFF_ID` | **設定しない**（空） | *(未設定)* | Preview では設定しない（万一入っても `VITE_APP_MODE=preview` が優先して無効化） |

> **Secret を使うケース**: ビルド中に外部の非公開トークンを使う場合のみ **Secret** を選びます。Ensoq の上記変数はすべて公開値または非機密 ID のため **Variable（平文）** で問題ありません。もし Build API token の代わりに自前の API トークンで `cf d1 migrations apply` を行う場合のみ `CLOUDFLARE_API_TOKEN` を **Secret** として登録します。

#### ② ランタイム変数：**Settings → Variables and Secrets**（MVP では設定不要）
- Worker の実行時バインディング（`DB`、`AI`、`AI_MODEL`、`APP_ENV`）はすべて [cloudflare.config.ts](../cloudflare.config.ts) でコード管理しているため、ここへの手動追加は不要です。
- 将来、Worker ランタイム内で使う外部 API キーなどを追加する際のみ **Secret** としてここ（または `cf workers secrets`）へ登録します。

---

## 2. GitHub 側の設定

- **シークレット登録は不要**です（デプロイ＆Preview は Workers Builds が直接行うため、Org Secret の付与も不要になりました）。
- [ci.yml](../.github/workflows/ci.yml) が PR・`main` push 時にシークレットなしで自動実行され、トークン監査・型チェック・単体テスト・dry-run ビルドを検証します。

---

## 3. 未認証 LINE ミニアプリの設定（LINE Developers Console）

1. [LINE Developers Console](https://developers.line.biz/console/) でプロバイダーを作成（既存流用可）。
2. **Create a new channel → LINE MINI App** を選択して作成（審査不要の未認証ミニアプリとして利用可能）。
3. **Web app settings（ウェブアプリ設定）** を開いて設定：
   - **Endpoint URL（エンドポイントURL）**: 初回デプロイで発行された本番 Workers URL（例: `https://ensoq.<subdomain>.workers.dev`）
   - **Size（画面サイズ）**: `Full`
   - **Scopes**: 既定のまま
4. 表示される **LIFF ID** をコピーし、Cloudflare Dashboard の **Settings → Build → Build variables and secrets（Production 側のみ）** に `VITE_LIFF_ID` として登録して保存。
5. Cloudflare Dashboard（または `main` への再 push）で本番ビルドを再実行。
6. **動作確認**:
   - **本番**: チャネルの **LINEミニアプリURL**（`https://miniapp.line.me/<LIFF_ID>`）をスマホの LINE で開く。
   - **Preview**: PR を作成すると Workers Builds が自動で Preview をビルドし、PR に Preview URL が表示されます。LINE を介さず通常ブラウザで開けます（上部に `Preview` バッジ表示）。
