# キャラクターデータベース（Notion貼り付け用）

更新日: 2026-10-20

対象: パワーショベルに乗ろう！webゲーム Rev5（Rev5_20261020）

## 管理対象

src/three/characterProfiles.ts、src/three/constructionScene.ts、src/assets/spectators/の現在の内容を照合しました。下表をNotionへ貼り付けて使用できます。画像が存在することと、ゲームで使用する設定があることは別です。

| 項目 | 件数 |
| --- | --- |
| 登録プロフィール | 31 |
| 固定観戦有効・配置あり | 29 |
| 歩行有効・4方向画像あり | 18 |
| 歩行レーン | 6（mall_walker_01〜06） |

## 登録済みキャラクター

素材フォルダはsrc/assets/spectators/からの相対パスです。観戦・歩行の枚数は実在PNG数であり、明示登録されたカット数とは異なる場合があります。

| ID | 表示名・呼称 | 固定観戦 | 歩行 | 観戦PNG数 | 歩行PNG数 | 素材フォルダ | 備考 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| spectator_01 | 白いシャツを着た大人の男性 | 配置あり | 使用する | 8 | 4 | spectator-01 | 観戦・歩行兼用 |
| spectator_02 | 白いパンツ姿の大人の女性 | 配置あり | 使用する | 8 | 4 | spectator-02 | 観戦・歩行兼用 |
| spectator_03 | ピンクリボンの女子児童 | 配置あり | 使用しない | 8 | 4 | spectator-03 | 子ども：観戦専用 |
| spectator_04 | 小学生男児2人組 | 配置あり | 使用しない | 8 | 4 | spectator-04 | 子ども：観戦専用 |
| spectator_05 | 観戦者05 | 配置あり | 使用する | 8 | 4 | spectator-05 | 観戦・歩行兼用 |
| spectator_06 | 観戦者06 | 配置あり | 使用する | 8 | 4 | spectator-06 | 観戦・歩行兼用 |
| spectator_07 | 小学生男児2人組 | 配置あり | 使用しない | 10 | 4 | spectator-07 | 初期配置は07バンザイ／子ども：観戦専用 |
| spectator_08 | 観戦者08 | 配置あり | 使用しない | 10 | 4 | spectator-08 | 子ども：観戦専用 |
| spectator_09 | 来場者 09 | 配置あり | 使用する | 10 | 4 | spectator-09 | 観戦用カット10点・歩行用カット4点生成済み |
| spectator_10 | 来場者 10 | 配置あり | 使用する | 12 | 4 | spectator-10 | — |
| spectator_11 | 来場者 11 | 配置あり | 使用しない | 10 | 4 | spectator-11 | — |
| spectator_12 | 来場者 12 | 配置あり | 使用する | 10 | 4 | spectator-12 | — |
| spectator_13 | Visitor 13 (schoolgirls) | 配置あり | 使用する | 12 | 4 | spectator-13 | upper elementary schoolgirl pair |
| spectator_14 | 来場者 14（表示名要確認） | 配置あり | 使用しない | 10 | 4 | spectator-14 | — |
| spectator_15 | 来場者 15（表示名要確認） | 配置あり | 使用しない | 10 | 4 | spectator-15 | — |
| spectator_16 | Visitor 16 (elementary-school boys) | 配置あり | 使用しない | 10 | 4 | spectator-16 | 観戦09・10の参照名不一致／elementary-school boys; spectator only |
| spectator_17 | 来場者 17（表示名要確認） | 配置あり | 使用する | 10 | 4 | spectator-17 | — |
| spectator_18 | 来場者 18（表示名要確認） | 配置あり | 使用する | 10 | 4 | spectator-18 | — |
| spectator_19 | Visitor 19 (elementary-school boys) | 配置あり | 使用しない | 10 | 4 | spectator-19 | lower elementary-school boys pair |
| spectator_20 | Visitor 20 (elementary-school siblings) | 配置あり | 使用しない | 10 | 4 | spectator-20 | elementary-school sister and brother |
| spectator_21 | Visitor 21 (elementary-school brothers) | 配置あり | 使用しない | 10 | 4 | spectator-21 | elementary-school brothers pair |
| spectator_22 | Visitor 22 (grandchildren) | 配置あり | 使用しない | 10 | 4 | spectator-22 | — |
| spectator_23 | Visitor 23 | 配置あり | 使用しない | 10 | 4 | spectator-23 | — |
| spectator_101 | 来場者 101 | 配置あり | 使用する | 10 | 4 | spectator-101 | — |
| spectator_102 | 来場者 102 | 配置あり | 使用する | 10 | 4 | spectator-102 | — |
| spectator_103 | 来場者 103 | 配置あり | 使用する | 10 | 4 | spectator-103 | — |
| spectator_104 | 来場者 104 | 配置あり | 使用する | 10 | 4 | spectator-104 | — |
| spectator_105 | 来場者 105 | 配置あり | 使用する | 10 | 4 | spectator-105 | — |
| spectator_106 | 来場者 106（若いカップル） | 配置あり | 使用する | 10 | 4 | spectator-106 | — |
| spectator_107 | 来場者 107（家族） | 使用しない | 使用する | 10 | 4 | spectator-107 | 4人家族・歩行専用（ユーザー指定） |
| spectator_108 | 来場者 108（女子高校生4人組） | 使用しない | 使用する | 10 | 4 | spectator-108 | 女子高校生4人組・歩行専用／Git履歴から14枚復旧 |

## カット構成

| 種類 | 番号 | 内容・ファイル末尾 |
| --- | --- | --- |
| 観戦 | 01 | smile（正面・笑顔） |
| 観戦 | 02 | wave（手を振る） |
| 観戦 | 03 | phone-portrait（スマホ縦） |
| 観戦 | 04 | phone-landscape（スマホ横） |
| 観戦 | 05 | clap（拍手） |
| 観戦 | 06 | cheer（声援） |
| 観戦 | 07 | banzai（バンザイ） |
| 観戦 | 08 | disappointed（残念） |
| 観戦 | 09・10 | キャラクター別：spare-a/spare-b、point/proud、call/thumbs-up等。紐付け一覧の実ファイル名を参照 |
| 歩行 | 01〜04 | front / right / left / back（正面・右・左・背面） |

01〜06は観戦8枚＋歩行4枚です。観戦12枚のフォルダもあり、全キャラクターを一律14カットとは扱いません。

## 表示用途

- 正式IDはspectator_01〜23、spectator_101〜108です。001形式へ変更しません。
- 固定観戦はuseAsSpectatorとspectatorPlacementsで管理します。ゲーム中の反応に合わせた表情切替があります。
- 歩行はuseAsWalkerとwalkingAssetsの4画像で管理します。歩行画像があっても歩行無効なら通行人には使用しません。
- 歩行レーンは6本で、人物は周回時に切り替わります。初期候補は101以降を優先する並びです。
- 107は4人家族の歩行専用です。観戦素材が存在しても固定配置しません。

## 同一キャラクター維持ルール（制作時）

同じIDの全カットで、次を必ず固定します。

- 服装の色・柄・靴
- 髪型、髪色、顔の形、年齢感
- 眼鏡、バッグ、アクセサリー、スマホ以外の持ち物
- 人数、人物の左右位置、相対的な身長、親子・家族の位置関係
- ベビーカー等の乗り物・付属品の色と形

変更してよいのは、表情と手・腕のポーズだけです。スマートフォンを持つのは観戦用カット03・04だけです。歩行用カットも人数・並び順・相対位置を維持し、視点だけを変えます。人物、手足、持ち物を増減してはいけません。

このルールは旧台帳から継承した制作方針です。今回すべての既存画像が適合することを目視確認したものではありません。

## 旧台帳の外見メモ（参考記録）

以下は2026-09-26時点の記録で、今回画像と再照合していません。現在の人数・服装を保証する情報ではありません。

| ID | 旧記録の人数 | 旧記録の外見 |
| --- | --- | --- |
| spectator_09 | 1 | 青トップス、ベージュのロングスカート、白バッグの女性 |
| spectator_10 | 1 | 水色ポロシャツ、ベージュパンツの男性 |
| spectator_11 | 1 | 制服・ポニーテール・スクールバッグの女子生徒 |
| spectator_12 | 1 | 白トップス、ダメージデニム、買い物バッグの女性 |
| spectator_101 | 2 | スマホを見る女子生徒2人。観戦時はスマホなしの観戦カット |
| spectator_102 | 2 | 高齢夫婦。男性: 緑カーディガン・茶パンツ、女性: ピンク上着・紫スカート・バッグ |
| spectator_103 | 2 | 高齢夫婦。spectator_102と服色・顔・持ち物を区別 |
| spectator_104 | 2 | 母親と子ども、コーラル色ベビーカー |
| spectator_105 | 2 | 母親と子ども、緑色ベビーカー |

## 確認事項

- spectator_108：制服と楽器ケースの女子高校生4人組。2026-10-05のコミット4bfcf578で削除された画像14枚を、その直前のGit履歴から復旧しました。歩行専用として登録し、固定配置は追加していません。正面画像の4人組を目視確認しています。
- spectator_14・15・17・18：設定内の表示名に文字化けがあります。資料ではIDを使った仮の呼称を記載しています。コードの表示名は変更していません。
- spectator_16：下記2件の参照画像がありません。通常の表情切替は01〜08を使うため、通常プレイへの影響は確認されていません。09・10を指定した場合は直前の画像が維持されます。実在画像の名称は観戦カット表を参照してください。
- spectator_19〜23：child-front配置ですがisSingleChildの指定がなく、起動時の登録チェックでは警告対象です。設定は変更していません。
- spectator_107：ユーザー確認済みの4人家族です。歩行専用（useAsWalker: true / useAsSpectator: false）とし、固定配置は不要です。

| ID | 存在しない参照画像（src/assets/spectators/からの相対パス） |
| --- | --- |
| spectator_16 | spectator-16/spectator-16-viewing-09-point.png |
| spectator_16 | spectator-16/spectator-16-viewing-10-proud.png |

今回の照合はコードとファイルの存在確認です。画像の見た目・人数・服装・透過状態は再検証していません。107の人数はユーザー指定です。

## 生成・登録前チェック

- [ ] 全カットの人数・人物配置・服装・持ち物が一致している
- [ ] ID・画像パス・実ファイル名が一致している
- [ ] 観戦・歩行の有効設定を用途に合わせて指定している
- [ ] 観戦有効の場合だけ固定配置を登録している
- [ ] 歩行有効の場合は4方向の画像が揃っている
- [ ] 追加や設定変更を台帳と紐付け一覧へ反映している
