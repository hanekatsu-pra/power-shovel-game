import preview from './vite.config.mjs';

function hook(code, from, to) {
  if (code.split(from).length !== 2) throw Error('Unexpected release hook: ' + from);
  return code.replace(from, to);
}

export default async function release(env) {
  const config = await preview(env);
  if (env.command !== 'build') return config;
  if (process.env.VITE_PLAY_ANALYTICS_URL !== 'https://power-shovel-play-analytics.hanekatsu-pra.workers.dev/play-events') {
    throw Error('Check the Pages play analytics URL');
  }
  config.plugins.push({
    name: 'v2-pages',
    enforce: 'pre',
    transform(source, id) {
      if (id.endsWith('/src/main.tsx')) {
        return "import {recordPlayEvent} from '../V2-preview/playAnalytics';\nrecordPlayEvent('page_open');\n" + source;
      }
      if (id.endsWith('/src/App.tsx')) {
        let code = hook(source.replaceAll('\r\n', '\n'), "setCountdownValue(null);\n      engineStateRef.current = 'running';",
          "$&\n      recordPlayEvent('challenge_start');");
        code = hook(code, 'isGameOverRef.current = stats.isGameOver;',
          '$&\n    if (stats.isGameOver) finishRun(stats.ballsLoaded, stats.criticalCount);');
        code = hook(code, '}, [stats.isGameOver]);', '}, [stats.isGameOver, stats.ballsLoaded, stats.criticalCount]);');
        return "import {recordPlayEvent, finishRun} from '../V2-preview/playAnalytics';\n" + code;
      }
      if (id.endsWith('/src/challengeRecords.ts')) {
        const code = hook(source, 'fetch(leaderboardUrl, options)', 'rankingRequest(options)');
        return "import {rankingRequest} from '../V2-preview/playAnalytics';\n" + code;
      }
      if (id.endsWith('/components/StartScreen.tsx')) {
        return hook(source, '■ スコアについて', `■ プレイ状況の計測とランキングについて</h2>
              <p className="mt-2">ゲームの改善のため、ページ表示、180秒チャレンジの開始と完走時の記録、端末の種類、案内リンク、国内・海外の区分をCloudflareに保存します。</p>
              <p className="mt-2">同じブラウザでのプレイを日ごとに数えるため、ブラウザにランダムな識別子を保存します。計測用の表に氏名・メールアドレス・IPアドレスは保存しません。</p>
              <p className="mt-2">ランキングへの登録は任意です。登録するとニックネーム、収納個数、クリティカル回数が保存され、上位100件が公開されます。本名や連絡先は入力しないでください。</p>
            </section>
            <section className="mt-7">
              <h2 className="text-base font-black text-amber-300">■ スコアについて`).replace('最終更新：2026年10月05日', '最終更新：2027年01月01日');
      }
      if (id.endsWith('/components/GameOverModal.tsx')) {
        return hook(source, '公開用ニックネーム（1〜16文字）', '公開用ニックネーム（1〜16文字）</span><span className="block text-xs text-amber-200">名前と記録が公開されます。本名や連絡先は入力しないでください。');
      }
    },
    transformIndexHtml(html) {
      return html.replace('<head>', '<head>\n    <meta name="game-version" content="2.0" />');
    },
  });
  return config;
}
