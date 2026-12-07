# プレイ状況の計測

Rev.5の「ゲームを開く」「180秒チャレンジのカウントダウンが終わってプレイが始まる」を記録します。自由練習はチャレンジ回数に含めません。180秒を終えて結果画面が出たプレイでは、収納個数とクリティカル回数も記録します。計測が利用できないときもゲームを続けられます。

## ローカル確認

1. ルートから `npx wrangler d1 migrations apply PLAY_DB --local --config analytics/wrangler.jsonc` を実行します。
2. 別のターミナルで `npx wrangler dev --config analytics/wrangler.jsonc --ip 127.0.0.1 --port 8788` を実行します。
3. `npm run dev -- --host 127.0.0.1 --port 3180 --strictPort` でゲームを起動します。
4. `http://127.0.0.1:3180/power-shovel-game/?from=ep3-description` を開いてチャレンジを開始します。

Cloudflareの計測用D1では「データを探索」を開き、ビュー「プレイ状況一覧」を選ぶと日本語で確認できます。日別合計には開始と完走の集計、流入・端末別の行にはアクセスと開始の内訳を表示します。完走結果は日別合計の行で確認してください。

ターミナルで確認する場合は次のコマンドを使います。

```sh
npx wrangler d1 execute PLAY_DB --local --config analytics/wrangler.jsonc --command "SELECT * FROM play_daily_totals ORDER BY day_jst DESC;"
npx wrangler d1 execute PLAY_DB --local --config analytics/wrangler.jsonc --command "SELECT * FROM play_daily_breakdown ORDER BY day_jst DESC, source, device, region;"
npx wrangler d1 execute PLAY_DB --local --config analytics/wrangler.jsonc --command "SELECT * FROM play_daily_results ORDER BY day_jst DESC;"
```

- `page_opens` はページを開いた回数、`challenge_starts` は180秒チャレンジを開始した回数です。日付は日本時間です。
- `playing_browsers` はチャレンジを始めたブラウザ数です。同じブラウザは同日の全体集計で1件です。内訳で複数の区分にまたがる場合があるため、内訳のブラウザ数を足し合わせると全体と一致しないことがあります。匿名IDの保存が使えない場合は開始回数に入り、ブラウザ数には入りません。
- `device` は `phone` / `tablet` / `pc` / `unknown` です。ブラウザの情報から推定します。
- `source` は `ep1-description` から `ep4-description`、または `ep1-qr` から `ep4-qr` です。識別子がない場合は `unknown` です。同じタブで目印付きURLを開いた後のプレイは、その流入元を引き継ぎます。
- `region` はCloudflareが判定した `jp` / `overseas` / `unknown` です。ローカルの国判定はテスト用です。
- `play_daily_results` は結果が記録された日本時間の日付ごとに、完走回数、収納個数の中央値と最高記録、クリティカルが1回以上の完走回数と割合（％）を返します。途中終了や導入前のプレイは完走集計に含まれません。

## Cloudflareとの接続

PC試作版からCloudflareで検証するときは、`analytics/wrangler.cloud-test.jsonc` のWorkerを使います。Workerは計測専用のD1 `power-shovel-play-analytics` に接続し、PC試作版のポート3180のオリジンからのリクエストを受け付けます。

PC試作版の `.env.development.local` では、`VITE_PLAY_ANALYTICS_URL` に `https://power-shovel-play-analytics-test.hanekatsu-pra.workers.dev/play-events` を指定します。Cloudflareの集計を確認するときは、D1のコンソールで上記のSELECTを実行するか、コマンドの `--local --config analytics/wrangler.jsonc` を `--remote --config analytics/wrangler.cloud-test.jsonc` に替えます。

## 公開版の計測

公開ゲームのビルドでは GitHub Pages のワークフローで受付URLを指定し、`analytics/wrangler.production.jsonc` のWorkerが公開元 `https://hanekatsu-pra.github.io` のリクエストを受け付けます。公開時の記録は本番D1 `power-shovel-play-production` に入り、PC試作版の記録は計測テスト用のD1に入ります。

本番の表示は、[Cloudflare D1 Studio](https://dash.cloudflare.com/947a6d7fe02ffdf9f0e428d89edda84b/workers/d1/databases/9bf2be51-0bd7-40c0-baa9-651e5b1bc2f8/studio) で「プレイ状況一覧」を開いて確認します。
