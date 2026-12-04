# 理科キッズ FPS サーバー（Cloudflare Workers）

このフォルダーは、Cloudflare Workers Free と SQLite-backed Durable Objects でオンライン対戦サーバーを構築するための独立した土台です。

## 現在の段階

- `GET /health`: サーバーの稼働確認
- `/room/{roomCode}`: Durable Object の WebSocket 接続
- 現在のオンライン対戦で使っているイベント名の中継に対応
- ゲーム本体（`shooting/index.html`）はまだこのサーバーに接続していません
- CPU AI のサーバー移植もまだです。現時点でホスト依存のAI問題は解決していません

## Cloudflare Workers Builds の設定

Cloudflare Dashboard で以下を設定します。

1. Workers & Pages → Create application → Connect to Git
2. GitHub を認証し、`shunshunday/science-study` を選択
3. Root directory に `shooting-server` を指定
4. Worker name は `rika-kids-fps-server`（wrangler.jsonc の name と同じ）
5. Build command は空欄、Deploy command は `npx wrangler deploy`
6. Save and Deploy

デプロイ後、`https://rika-kids-fps-server.<your-subdomain>.workers.dev/health` が `ok: true` を返せば土台のデプロイ確認は完了です。

## 次の移行作業

1. 既存のCPU AI判断・認識・移動ロジックを、Three.jsの描画やDOMに依存しないシミュレーションに分離
2. ステージの衝突形状とプレイヤー状態をサーバーへ渡す
3. CPUの移動・射撃・被弾・撃破・復活をDurable Objectで権威的に管理
4. クライアントを表示専用＋プレイヤー入力送信に切り替える
5. ホストを切断しても残りの参加者とCPUが動くことを複数ブラウザで検証

本番ゲームへ接続する前に、ルームコードだけに依存しない参加者認証・不正イベント対策を追加します。
