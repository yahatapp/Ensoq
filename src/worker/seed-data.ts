import { countEnglishWords, getJstDateString, type Digest, type Topic } from "../shared/types";

function shiftJstDate(baseDateStr: string, deltaDays: number): string {
  const [y, m, d] = baseDateStr.split("-").map((n) => Number.parseInt(n, 10));
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays, 12, 0, 0));
  return getJstDateString(dt);
}

function makeTopic(
  digestId: string,
  position: number,
  input: Omit<Topic, "id" | "position" | "wordCount">,
): Topic {
  return {
    id: `${digestId}-topic-${position}`,
    position,
    ...input,
    wordCount: countEnglishWords(input.sentences),
  };
}

export function buildSeedDigests(todayDate: string = getJstDateString()): Digest[] {
  const day0 = todayDate;
  const day1 = shiftJstDate(todayDate, -1);
  const day2 = shiftJstDate(todayDate, -2);

  const d0Id = `digest-${day0}`;
  const d1Id = `digest-${day1}`;
  const d2Id = `digest-${day2}`;

  const digest0: Digest = {
    id: d0Id,
    date: day0,
    title: "OIDC Federation, Edge Sandboxes, and Reasoning Trace Pruning",
    summaryNote: "Sample bilingual digest covering Cloud, Security, Dev AI, and Tech.",
    sourceMode: "seed",
    model: "curated-seed",
    createdAt: new Date().toISOString(),
    topics: [
      makeTopic(d0Id, 1, {
        category: "cloud",
        titleEn: "Cloudflare Workers Adds Keyless OIDC Bindings for Cloud APIs",
        titleJa: "Cloudflare WorkersがクラウドAPI向けキーレスOIDCバインディングを追加",
        sourceName: "Cloudflare Blog",
        sourceUrl: "https://blog.cloudflare.com/",
        sentences: [
          {
            en: "Cloudflare Workers now exposes short-lived OIDC identity tokens through a native Worker binding.",
            ja: "Cloudflare Workersは、ネイティブのWorkerバインディング経由で短寿命のOIDCアイデンティティトークンを提供できるようになりました。",
          },
          {
            en: "Teams can authenticate outbound requests to AWS IAM, GCP Workload Identity, or Azure without storing static secrets.",
            ja: "チームは静的シークレットを保存せずに、AWS IAMやGCP Workload Identity、Azureへのアウトバウンド通信を認証できます。",
          },
          {
            en: "The runtime automatically rotates signing keys and binds each token to the exact script identity and environment, e.g. staging or production.",
            ja: "ランタイムが署名鍵を自動でローテーションし、各トークンをstagingやproductionといったスクリプトのID・環境に厳密に紐づけます。",
          },
          {
            en: "Because credentials expire in minutes, accidental log exposure carries far lower blast radius than long-lived API keys.",
            ja: "認証情報が数分で失効するため、誤ってログに露出した場合の影響範囲も長期APIキーよりはるかに小さくなります。",
          },
          {
            en: "Migration from secret-based headers takes only a few lines in cloudflare.config.ts.",
            ja: "シークレットベースのヘッダーからの移行は、cloudflare.config.tsで数行の設定変更だけで完了します。",
          },
        ],
      }),
      makeTopic(d0Id, 2, {
        category: "security",
        titleEn: "Researchers Disclose Supply-Chain Risk in Post-Install Lockfile Hooks",
        titleJa: "研究者がpostinstallロックファイルフックのサプライチェーンリスクを公表",
        sourceName: "The Hacker News",
        sourceUrl: "https://thehackernews.com/",
        sentences: [
          {
            en: "Security researchers tracked a wave of compromised packages targeting CI runners through lifecycle scripts (tracked as CVE-2026-41082).",
            ja: "セキュリティ研究者は、ライフサイクルスクリプト経由でCIランナーを狙う一連の侵害パッケージ（CVE-2026-41082）を確認しました。",
          },
          {
            en: "Instead of modifying runtime code, the payload executed quietly during dependency resolution to harvest cloud metadata tokens.",
            ja: "ペイロードは実行コードを変更するのではなく、依存解決の過程で静かに動作し、クラウドのメタデータトークンを収集していました。",
          },
          {
            en: "Modern package managers can block arbitrary build scripts by default using explicit allowlists.",
            ja: "最新のパッケージマネージャーは、明示的な許可リストを使うことで任意のビルドスクリプトをデフォルトで遮断できます。",
          },
          {
            en: "Engineers should also enable egress firewall rules in build pipelines and prefer OIDC federation with minimal IAM permissions.",
            ja: "エンジニアはビルドパイプラインでアウトバウンド制限を有効にし、最小権限IAMとOIDC連携を優先すべきです。",
          },
          {
            en: "Auditing transitive script changes during pull-request review remains one of the cheapest preventive controls available.",
            ja: "PRレビューで間接依存スクリプトの変更を監査することは、いまなお最も低コストで効果的な予防策のひとつです。",
          },
        ],
      }),
      makeTopic(d0Id, 3, {
        category: "ai",
        titleEn: "Structured JSON Outputs Cut Parsing Failures in Agent Pipelines",
        titleJa: "構造化JSON出力によりエージェントパイプラインのパース失敗が激減",
        sourceName: "Simon Willison",
        sourceUrl: "https://simonwillison.net/",
        sentences: [
          {
            en: "Reliable developer tooling depends more on predictable schemas than on slightly higher benchmark scores.",
            ja: "信頼性の高い開発者ツールは、ベンチマークスコアのわずかな差よりも、予測可能なスキーマに大きく依存しています。",
          },
          {
            en: "When an inference call returns constrained JSON via response_format, downstream code avoids fragile regex splitting on abbreviations like Next.js or v2.14.",
            ja: "推論呼び出しがresponse_formatで制約付きJSONを返せば、後続コードはNext.jsやv2.14のような略語を含む脆い正規表現分割を避けられます。",
          },
          {
            en: "Batching sentence generation and Japanese translation in one request also cuts token overhead and latency in half.",
            ja: "英文生成と日本語翻訳を1回のリクエストにまとめることで、トークン消費とレイテンシも半分に抑えられます。",
          },
          {
            en: "Still, production workers should validate every field locally before committing rows to D1 or surfacing output to users.",
            ja: "それでも本番のWorkerでは、D1へ書き込んだりユーザーに表示したりする前に全フィールドをローカル検証するべきです。",
          },
          {
            en: "Pairing schema validation with compact retry prompts yields near-zero malformed responses on mid-sized open-weight models.",
            ja: "スキーマ検証と簡潔なリトライプロンプトを組み合わせることで、中規模のオープンウェイトモデルでも不正レスポンスはほぼゼロになります。",
          },
        ],
      }),
      makeTopic(d0Id, 4, {
        category: "tech",
        titleEn: "Web Platform Shipped Native Dialog Scroll Containment and Color-Scheme Sync",
        titleJa: "Webプラットフォームがネイティブdialogのスクロール封じ込めと配色同期を標準化",
        sourceName: "Hacker News",
        sourceUrl: "https://news.ycombinator.com/",
        sentences: [
          {
            en: "Browser vendors continue reducing the JavaScript required for everyday application chrome such as modals, popovers, and theme toggles.",
            ja: "ブラウザベンダー各社は、モーダルやポップオーバー、テーマ切替といった日常的なUIに必要なJavaScriptの削減を続けています。",
          },
          {
            en: "Using the native dialog element automatically handles top-layer stacking, focus restoration, and Escape dismissal without custom focus traps.",
            ja: "ネイティブのdialog要素を使えば、カスタムのフォーカストラップを書かずにトップレイヤー配置・フォーカス復帰・Esc終了が自動処理されます。",
          },
          {
            en: "Combining a color-scheme meta tag with CSS :has() lets pages honor OS preferences even before client scripts finish loading.",
            ja: "color-schemeメタタグとCSSの:has()を組み合わせることで、スクリプト読み込み前からOS設定を正しく反映できます。",
          },
          {
            en: "For reading-focused PWAs, smaller bundles translate directly into faster cold starts on crowded commuter networks.",
            ja: "読書に特化したPWAでは、バンドルの軽量化が混雑した通勤回線での高速な初回起動にそのまま直結します。",
          },
          {
            en: "Progressive enhancement ensures older mobile browsers degrade gracefully while modern engines deliver crisp native behavior.",
            ja: "プログレッシブエンハンスメントにより、古いモバイルブラウザでも破綻せず、最新エンジンでは軽快なネイティブ挙動が得られます。",
          },
        ],
      }),
    ],
  };

  const digest1: Digest = {
    id: d1Id,
    date: day1,
    title: "AWS Regional Resiliency, Zero-Trust Tunnels, and Small Model Eval Suites",
    summaryNote: "Previous day archive sample.",
    sourceMode: "seed",
    model: "curated-seed",
    createdAt: new Date(Date.now() - 86_400_000).toISOString(),
    topics: [
      makeTopic(d1Id, 1, {
        category: "cloud",
        titleEn: "AWS Introduces Simpler Multi-Region Read Replicas for Serverless SQL",
        titleJa: "AWSがサーバーレスSQL向けのシンプルなマルチリージョンリードレプリカを発表",
        sourceName: "AWS News Blog",
        sourceUrl: "https://aws.amazon.com/blogs/aws/",
        sentences: [
          {
            en: "Running low-latency read workloads across continents previously required intricate routing tables and custom failover scripts.",
            ja: "大陸をまたぐ低レイテンシの読み取りワークロードを運用するには、以前は複雑なルーティング表と独自フェイルオーバースクリプトが必要でした。",
          },
          {
            en: "The new managed replica option keeps read replicas within sub-second lag under steady write bursts.",
            ja: "新しいマネージドレプリカ機能は、継続的な書き込みバースト下でもリードレプリカの遅延を1秒未満に抑えます。",
          },
          {
            en: "Operators can monitor replication lag directly via unified CloudWatch metrics without installing extra agents.",
            ja: "運用チームは追加エージェントを入れずに、統合されたCloudWatchメトリクスからレプリケーション遅延を直接監視できます。",
          },
          {
            en: "For read-heavy tools like daily news readers, caching at the edge alongside a regional database keeps infrastructure bills predictable.",
            ja: "日次ニュースリーダーのような読み取り中心ツールでは、リージョナルDBとエッジキャッシュを組み合わせることで費用を見通しやすく保てます。",
          },
        ],
      }),
      makeTopic(d1Id, 2, {
        category: "security",
        titleEn: "Passkey Adoption Accelerates Across Developer Dashboards",
        titleJa: "開発者向けダッシュボードでパスキー採用が加速",
        sourceName: "Schneier on Security",
        sourceUrl: "https://www.schneier.com/",
        sentences: [
          {
            en: "Major cloud providers now report fewer account-takeover incidents after making WebAuthn passkeys the default second factor.",
            ja: "主要クラウドプロバイダーは、WebAuthnパスキーをデフォルトの第2要素にしたことでアカウント乗っ取りが減少したと報告しています。",
          },
          {
            en: "Unlike SMS or TOTP codes, origin-bound passkeys neutralize lookalike phishing domains automatically.",
            ja: "SMSやTOTPコードとは異なり、オリジンに紐づくパスキーは類似ドメインによるフィッシングを自動で無力化します。",
          },
          {
            en: "However, recovery workflows still represent the weakest link when developers lose a primary laptop or phone.",
            ja: "ただし、開発者がメインのPCやスマートフォンを紛失した際のリカバリーフローは依然として最大の弱点です。",
          },
          {
            en: "Security teams recommend registering at least two independent hardware or synced passkeys before disabling legacy MFA.",
            ja: "セキュリティチームは、従来のMFAを無効化する前に最低2つの独立したハードウェアキーまたは同期パスキーの登録を推奨しています。",
          },
        ],
      }),
      makeTopic(d1Id, 3, {
        category: "ai",
        titleEn: "Fast Quantized Models Close the Gap on Summarization Tasks",
        titleJa: "高速量子化モデルが要約タスクで大型モデルとの差を縮小",
        sourceName: "Hugging Face Blog",
        sourceUrl: "https://huggingface.co/blog",
        sentences: [
          {
            en: "FP8-quantized 70B-class models now deliver summarization fidelity comparable to frontier systems at a fraction of the compute budget.",
            ja: "FP8量子化された70Bクラスモデルは、わずかな計算コストで最先端システムに匹敵する要約精度を実現しています。",
          },
          {
            en: "Evaluations show that tight system prompts and concrete output examples matter more than doubling parameter counts.",
            ja: "評価結果によると、パラメータ数を倍増させることよりも、引き締まったシステムプロンプトと具体例の方が重要です。",
          },
          {
            en: "Latency improvements also make scheduled cron jobs less likely to hit timeout limits when summarizing multiple feeds.",
            ja: "レイテンシ改善により、複数フィードを要約するCronジョブがタイムアウト制限に達するリスクも低減されます。",
          },
          {
            en: "Teams running recurring digests should log prompt versions alongside outputs so regressions are easy to trace.",
            ja: "定期ダイジェストを運用するチームは、退行を追跡しやすくするためにプロンプトバージョンを出力と一緒に記録すべきです。",
          },
        ],
      }),
    ],
  };

  const digest2: Digest = {
    id: d2Id,
    date: day2,
    title: "Edge Observability, Rust Toolchains, and Compact PWA Caching",
    summaryNote: "Two-day-old archive sample.",
    sourceMode: "seed",
    model: "curated-seed",
    createdAt: new Date(Date.now() - 172_800_000).toISOString(),
    topics: [
      makeTopic(d2Id, 1, {
        category: "cloud",
        titleEn: "Structured JSON Logging Simplifies Serverless Incident Triage",
        titleJa: "構造化JSONログがサーバーレス障害の切り分けを簡素化",
        sourceName: "Cloudflare Blog",
        sourceUrl: "https://blog.cloudflare.com/",
        sentences: [
          {
            en: "Unstructured console strings look harmless in local dev, yet they slow down root-cause analysis once traffic grows.",
            ja: "非構造化のコンソール文字列はローカル開発では無害に見えますが、トラフィックが増えると原因特定を遅らせます。",
          },
          {
            en: "Emitting compact JSON events with request IDs, latency, and feed statuses lets engineers filter failures in seconds.",
            ja: "リクエストIDやレイテンシ、フィード状態を含む簡潔なJSONイベントを出力すれば、数秒で障害を絞り込めます。",
          },
          {
            en: "Enabling distributed tracing alongside head-based sampling keeps observability storage costs tightly bounded.",
            ja: "分散トレースとヘッドサンプリングを組み合わせれば、観測性のストレージコストを低く抑えられます。",
          },
          {
            en: "Clean logs also double as lightweight audit trails for daily scheduled cron jobs.",
            ja: "整ったログは、毎日実行されるスケジュールCronジョブの軽量な監査記録としても機能します。",
          },
        ],
      }),
      makeTopic(d2Id, 2, {
        category: "tech",
        titleEn: "Why Network-First Service Workers Shine for Daily Commuter Apps",
        titleJa: "なぜNetwork-FirstのService Workerが通勤アプリに向いているのか",
        sourceName: "Hacker News",
        sourceUrl: "https://news.ycombinator.com/",
        sentences: [
          {
            en: "Subway tunnels and crowded stations expose weak assumptions in apps that assume constant connectivity.",
            ja: "地下鉄のトンネルや混雑した駅では、常時接続を前提としたアプリの設計上の弱点が露呈します。",
          },
          {
            en: "A network-first API cache serves fresh digests whenever online and seamlessly falls back to yesterday's snapshot offline.",
            ja: "Network-FirstのAPIキャッシュはオンライン時に最新のダイジェストを返し、オフライン時はシームレスに直近のスナップショットへ切り替わります。",
          },
          {
            en: "Paired with localStorage preferences, users never lose their read markers or light/dark theme choice on flaky networks.",
            ja: "localStorageの設定保存と組み合わせれば、不安定な回線でも既読マークやテーマ設定が失われることはありません。",
          },
          {
            en: "Keeping the app shell small ensures cache updates finish silently in the background.",
            ja: "App Shellを小さく保つことで、キャッシュ更新はバックグラウンドで静かに完了します。",
          },
        ],
      }),
    ],
  };

  return [digest0, digest1, digest2];
}
