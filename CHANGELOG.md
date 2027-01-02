# CHANGELOG — bcnofne-hub

## 2027-01-02 — 海図帳：画風の三十二番「クレヨンの航海帳」を追加（公開 2027-01-02・マスター OK・TASK-b6aaa8）
- 白い画用紙に太い黒いクレヨンの輪郭と、かすれた塗り筋で描くクレヨン画。画風の棚を 32 種に（一覧・1 種ずつのページ・混ぜる欄）
- 既存 31 種の文と見本は変えていない。31 番の直し（PR #29）は別の承認待ちなので、ここには入れていない

## 2026-12-31 — お問い合わせ：どのアプリの話かを一緒に送る（公開 2026-12-31・マスター OK・TASK-869302）
- アプリの「ご意見・ご要望」から来た時（`?app=…&v=…`）だけ、「ShiftWake 1.2.1 についてのご意見として届きます。」と見せて、アプリの名前と版を一緒に送る。決まった 6 アプリの名前だけ通す
- bcnofne-edge の同じ名前の枝とセット（先に edge を公開する）
- `#contact` で直接開いた時、後から上の中身が約 1000px 伸びてお問い合わせ欄に着かんのを直す（ページの長さが変わるたびに合わせ直し、触られたらやめる）
- iPhone の幅で、名前とメールの枠がカードの右へはみ出しとったのを直す

## 2026-12-27 — 4 アプリのプライバシーポリシー：年齢層の確認と端末の識別子（TASK-8ba503）
- Sorotte・ShiftWake・SubScope（日英）とにゃんコール（日英。英語版は今回足した）に「年齢層の確認」「端末の識別子」の 2 段を足す。文は法務部の正本
- 食い違う文を直す：RevenueCat に送る物の一覧に端末の識別子（IDFV）。にゃんコールは「個人情報を収集しません」「利用者を識別する情報は送信しません」「匿名の識別子のみ」をやめる
- 年齢の段に「版 ◯◯ 以降」を付ける。SubScope の「データの削除」と、にゃんコールの「1.」に、購入の記録は RevenueCat が持つ事と消し方を書く（法務部）
- SubScope の紹介ページの「広告や解析のしくみも入っていません」「広告はありません」を、おしらせ枠と RevenueCat に合わせて直す（日英）
- 品質保証部の直し：にゃんコールのマイクの項目を消す（配信中の 1.0 (2) にマイクの機能は無い）。にゃんコール・ShiftWake に端末の種類と OS の版数。Sorotte の未成年の段に年齢層の一文。SubScope の紹介ページに為替レートの取得
- 年齢の段に、Mac では米国の App Store の人に問い合わせる事
- 最終更新は 2026-12-27（公開の日が変われば、公開の直前に直す）

## 2026-12-22 (2) — 英語トップ（/en/）にも「航海」タブ・キーボードで港へ（マスター OK・TASK-f82c0e）
- 英語トップに航海タブ。港は英語ページの並びどおり 5 つ（Sleep & Focus・Music・Ship's Log・Apps・Meet AYN）＋Hakobune の灯台。棚の中身は英語ページのカードと同じ文言・同じ行き先（`src/pages/en/index.astro` の shelvesEn、港の名前と場所は `voyage.ts` の STATIONS_EN）
- `VoyageSea.astro` に `lang`。画面の言葉は英語を書き下ろし（タブ・案内・海図・カード・閉じる・読み込み中）。戻った時の船の場所は言語ごとに分けてとっておく（`voyage-from-ja` / `voyage-from-en`）
- 品質保証部の「直した方がよい」より：Tab で来た時だけ海の下に「港へ船を出す」ボタンが並ぶ（押すと船がその港へ向かい、着いた港でももう一度カードが開く）。カードは `aria-modal` にして、開いとる間は Tab がカードの中だけで回る

## 2026-12-22 — 日本語トップに「航海」タブ（公開 2026-12-22・マスター OK・TASK-f82c0e）

- 最初の画面は今までのカード一覧のまま。「航海」を開くと、版画の海を船で進んで港を巡れる
- 港はサイトの港と同じ 6 つ（APPS・RADIO・MUSIC・SIGNAL・ENGINE ROOM・AYN'S HARBOR）。着くと、その港の中身が全部ずらっと並ぶ。Hakobune だけは大きい灯台つきの別の港で、カードが 1 枚開く（マスター 2026-12-21。旧：Hakobune の港 1 つだけ）
- 操船：PC はマウスを置いた所へ進んで止まる（海の外に出たら減速して止まる）。スマホは 1 タップでそこへ。スワイプはページのスクロールのまま。地図・タブ・カードでは反応せん。間に桟橋がある時は回り込む
- スマホ（縦長）は画面がいつも船を真ん中に置いて景色の方を動かす。海の端でも止めん（マスター 2026-12-22「iPhone は画面が狭いけん視線は真ん中で」。旧：真ん中の遊びの中は画面を止め、海の端で止まる 〜2026-12-21）
- 港のカードのリンクは、サイトの中のページなら同じタブで開く（外のサイトだけ新しいタブ）。スマホの戻るで海に帰れ、船は行く前の港の横から続く（sessionStorage `voyage-from`）（マスター 2026-12-22「戻るボタンで戻れん」。旧：全部新しいタブ 〜2026-12-21）
- 海の縁に、近い港 3 つの方向を名前と矢印の札で出す。右上の海図は、いちばん近い港の旗が青、寄った港の旗が山吹になる
- 着港すると、粒が渦を巻いて港に集まって光り、目印とあゆにゃん（版画調・港ごとに別のポーズ 7 種）が紙からバンと起き上がって、粒がカードに組み上がる。閉じる時はカードが粒になって港へ吸い込まれる。動きは Bridge アプリの HoloFX と同じ（マスター 2026-12-21）。閉じても、一度港を離れて入り直すまで開かん。「動きを減らす」設定では粒と起き上がりの動きを省く
- 船は BCNOFNe のロゴの船がもと：三日月と波の帆・反り屋根の船室・ちょうちん（マスター 2026-12-21「船のデザインも変えた方がいい」。旧：白い三角帆の小舟）。着くと桟橋の横に泊まる
- 中身は一覧と同じデータ（`src/content/*.md`）。`.md` を足せば港の棚にも勝手に並ぶ。港の場所と絵は `src/lib/voyage.ts` の `sea`、専用の港は `.md` の任意項目 `harbor:`
- 追加：`VoyageSea.astro`・`src/lib/voyageSea.ts`（海）・`voyageShip.ts`（船）・`voyageFx.ts`（粒）・`src/assets/voyage/`（約 1.2MB・タブを開いた時だけ読む）・`scripts/make_voyage_assets.py`。灯台・海・ブイは宣伝動画 Hakobune v5 の版画、ほかの港の絵 6 枚・あゆにゃん 7 人・船の設計図は ChatGPT に同じ画風で描かせた物。直し：`index.astro`・`voyage.ts`・`content.config.ts`・`hakobune.md`・`VoyageRail.astro`（港名の札がタブに重なるのを止めた）
- 英語トップにはまだ無い
- カード一覧（日英）も、bcnofne.com の中のページは同じタブで開くようにした（`Card.astro`。マスター 2026-12-22「カード一覧も同じタブにそろえよう」。旧：http で始まる物は全部新しいタブ 〜2026-12-21）

## 2026-12-21 — トップ（日英）の左端にガラスの弦（マスター OK 2026-12-21・TASK-47b406）

- `GlassStrings.astro`・`src/lib/glassStrings.ts`：左端にガラスの棒を並べ、さわった順にソロギターが 1 音ずつ鳴る。棒の数＝音の数で、ページの上から下までで 1 番ぶん。音は最初は消音（ボタンか、スマホは棒を指でさわると入る）
- ふだんは「6弦と僕の船」、12/1〜12/25 は「Midnight Volume」（見る人の時計。`glassStrings.ts` の XMAS）。音は Suno のソロギター版を `scripts/make_glass_song.py` で切った物
- 1180px 以下は本文の左を 46px 空けた。three.js（MIT）を追加。発想の元は Codrops の Endless Interactive Glass Xylophone（Sujen Phea・MIT）で、コードと音は自前

## 2026-12-12 — 扶養メーターのプライバシーポリシーを RevenueCat の実物に合わせる（公開 2026-12-13・マスター OK）

- 法務部 TASK-23e292。1.0 から PRO の課金に RevenueCat が入っとるのに「一切収集しません・通信しません」のままやった。`fuyou-meter/privacy/`：送る物（匿名 ID・商品・購入日時・端末の種類と OS 版）・RevenueCat・削除の頼み方・未成年の購入を書き足し、App Store の App プライバシー（購入履歴・関連付けなし・機能＋アナリティクス・トラッキングなし）とそろえた。連絡先は個人のメールからお問い合わせフォームへ。配信は日本だけなので日本語だけ（マスター 2026-12-12）
- `fuyou-meter/`：「データは iPhone の中だけ」を「入力した記録は iPhone の中だけ」に（FAQ・説明・構造化データ）

## 2026-12-11 (3) — 英語トップから Shikeraccho を外す（ブランチ fix/en-drop-shikeraccho・未公開）

- マスター「時化らっちょは制作が止まっとるけん、英語版にはまだ載せんでよか」。`src/pages/en/index.astro`：主役枠は Hakobune だけに。前にあった Shikeraccho の小カードも戻さん（英語ページには載せん）。日本語トップはダブルのまま

## 2026-12-11 (2) — 英語トップも主役枠 2 件（Hakobune・Shikeraccho）（公開 2026-12-11・マスター OK）

- マスター「英語トップも主役枠にしようぜ」。`src/pages/en/index.astro`：Apps の上に Featured を 2 つ（Hakobune＝Coming soon、Shikeraccho＝In development＋予告動画）。両方のカードは下の一覧から外した
- `src/components/Featured.astro`：`lang="en"` でアイコンの alt・動画の再生ボタンなどを英語に（日本語トップは今まで通り）

## 2026-12-11 — トップ（日英）に Hakobune の入口（公開 2026-12-11・マスター OK）

- TikTok のプロフィールには bcnofne.com しか置けんので、デモ動画から来た人がトップから /hakobune/ へ届くように
- `src/content/apps/hakobune.md`：アプリの港のカード（下の主役枠へ）。札は「近日公開」、Windows 版は「準備中」。Tailscale は文字だけ（ロゴなし）
- `src/pages/index.astro`：アプリの港の上の帯に「新作 Hakobune（近日公開）→」（ショートカット集・海図帳と同じ形）
- 主役枠を複数にできるように（2026-12-11 マスター「時化らっちょとダブルで主役」）：`index.astro` は featured: true の全部を order 順に並べる。Hakobune は featured: true・order 0 で先頭、キャッチ「コピーした文も、写真も。／押すだけで、パソコンへ。」。動画の無い主役は `Featured.astro` で 1 列（`feat--noart`）。デモ動画を公開したら hakobune.md に youtube と youtubePoster を足す
- `src/pages/en/index.astro`：Apps の先頭に Hakobune カード（Coming soon、/hakobune/#en へ）
- `src/pages/apps.json.ts`・`src/lib/structured-data.ts`・`src/pages/llms.txt.ts`：「近日公開」も「制作中」と同じく未配信扱い（アプリ内の相互リンクに出さん・JSON-LD に値段を出さん）。配信が始まったら hakobune.md の price を「基本無料」に

## 2026-12-02 — Sorotte のプライバシーポリシーを App Store の申告と揃える（公開 2026-12-02・マスター OK）（旧：ブランチ fix/sorotte-privacy-revenuecat・未公開 〜2026-12-02）

- `src/pages/sorotte/privacy/index.astro`（日英）：RevenueCat に送る物（購入履歴・匿名の利用者 ID）を「お名前・メールと結びつけん・トラッキングに使わん」と明記、目的に「売上の集計」、購入の記録は RevenueCat が保持、を追記。最終更新日は公開する日に合わせ直す。Hakobune の書き方と同じ。TASK-b3cc59
- 検品の直し（同日）：8. の ID の説明を「アプリから送らん・こちらから結びつけん・問い合わせで知らせてもらった時だけ使う」に、6. に「購入の記録・問い合わせの削除はサポート用 ID を添えて頼めば RevenueCat 側も消す」、8. の解析を「利用状況を調べるアクセス解析…は入れていません」に（日英）

## 2026-12-02 — Hakobune のポリシー 6. に購入記録の削除の頼み方（ブランチ fix/hakobune-privacy-deletion・未公開）

- `src/pages/hakobune/privacy/index.astro`（日英）：「データを持たんので削除の手続きは不要」をやめ、購入の記録・問い合わせの削除は問い合わせ用の番号を添えて頼めば RevenueCat 側も消す、に。Sorotte の検品（TASK-b3cc59 #2）と同じ直し。最終更新日は公開する時に合わせる

## 2026-12-01 (2) — カードの「配信で聴く →」などの字の間が空くのを直す（公開 2026-12-02・マスター OK）（旧：ブランチ fix/textfx-flex-gap・未公開 〜2026-12-02）

- `src/components/TextFx.astro`：flex / grid の箱に data-type が付いとる時は、割った字を 1 つの塊（`.tfx-g`）に包む。箱の gap が字と字の間にも入って「App Store で 見 る →」と離れとったのを、演出を止めた時と同じ「で見る →」にする。コピーも空白なしになる。TASK-f9d185

## 2026-12-01 — 1 字ずつ出る文をコピーすると二重に貼られるのを直す（公開 2026-12-01・マスター OK）（旧：ブランチ fix/textfx-copy-dup・未公開 〜2026-12-01）

- `src/components/TextFx.astro`：読み上げ用に置いとる元の文 1 本（`.tfx-sr`）に `user-select: none`。見える 1 字ずつ（aria-hidden）と両方がコピーに入って「BCNOFNeBCNOFNe は「 は「…」になっとった。DOM・見た目・読み上げは変えとらん（演出の後に元の文へ戻す案は、折り返しが変わって語が次の行へ跳ねたけん不採用）。TASK-f9d185

## 2026-11-22 — シングル棚に G04「狐火」「星喰いの夜」（ブランチ feat/single-g04・未公開）

- `src/content/music/single-kitsunebi.md`・`single-hoshikui-no-yoru.md`（released: 2026-11-22・同じ日なので order 1/2 で狐火が左）とジャケ webp 600px。日本語曲なので英語ページの棚には出さん。`/new` は初雪リフレインのまま

## 2026-11-14 (3) — 海図帳に「構図」「光とレンズ」「時間帯と天気」の棚（ブランチ feat/kaizu-more-shelves・未公開）

- `/prompts/framing/`（構図 12 種）・`/prompts/light/`（光 16 種とレンズ 10 種を見出しで分ける）・`/prompts/weather/`（時間帯と天気 16 種・時間帯で絞り込み）。文字の棚と同じ見た目のカード（見本の絵・番号・名前・一般名・説明）と探す欄。カードは統合モードへ `?fr=CP-xx`・`?lg=LG-xx`・`?ln=LG-xx`・`?tw=TW-xx`。頭に見本の元絵の一言と、文字の棚・統合モードと同じ使ってよい範囲の段落。共通の形は `src/components/KaizuAddonShelf.astro`
- 見本の絵がまだの項目は「見本はまだ」と出す（今は構図 12/12・光とレンズ 3/26・天気 3/16）。Vault で描けたら `python3 scripts/kaizu_sync.py` を回し直せば埋まる（JSON の sample_image が空でも `images/<棚>/<ID>.png` を拾う。`*_SAME_AS_SOURCE.png`・`*_new.png` は拾わん）
- 統合モード：`?fr=` `?lg=` `?ln=` `?tw=` で初期値（その棚のその段にある ID だけ。`?lg=` にレンズの ID が来たらレンズの欄へ）。コピーの送り口は今のまま（構図・光・天気は送らん）
- `scripts/kaizu_sync.py`：3 棚の見本を webp（s/l）に、`src/data/kaizu/framing.json`・`light.json`・`weather.json`（一覧用）を写す。ALIAS_BLOCK も効かせる
- 入口（日英）：右の列の下に「統合モードに足す棚」の 1 枚（3 つの棚へのリンクの並び）。`sw.js` に 3 ページと描けとる見本（一覧用）、`names.json` に `framing`・`light`・`weather`

- 見本 54 枚がそろったので写し直した（構図 12・光 16・レンズ 10・天気 16）。構図の棚のカードから統合モードに来た時は「構図を変えてよい」を初期値に。文字の棚の「統合モードへ」のリンクの押せる高さを 44px に
## 2026-11-14 (2) — 海図帳に「文字の棚」と「統合モード」（公開・マスター OK 2026-11-14 11:05）（旧：ブランチだけ・未公開 〜2026-11-14）

- `/prompts/lettering/`（新）：文字 20 種の見本の一覧（画風の一覧と同じ見た目・番号・名前・一般名・説明・絞り込み）。カードは `/prompts/compose/?lt=LT-xx` へ。見本は大きい文字「BCNOFNe」・小さい文字「ぼくのふね」で描いたもの、と明記
- `/prompts/compose/`（新・統合モード）：ひな形（ジャケット・サムネ・縦ショートの表紙・ポスター）・画風（主・副・3 つ目・割合）・場所・構図・比率・合わせ方・構図の扱い・光・光の扱い・レンズ・時間帯と天気・季節・文字の書体・大きい／小さい文字・文字の設定 7 つ・縁取りの色を選んで、英語／日本語をコピー。`?lt=` `?main=` で初期値。組み立ては Vault の `tools/kaizu_compose.js` をそのまま写した `/prompts/kaizu-compose.js` の `composeAll`（Python の `kaizu_compose.py` と一字一句同じ出力を確認）。コピーの送り口は文字＝shelf=lettering、画風 1 つ＝shelf=style、2〜3＝ev=mix、場所＝shelf=scene（構図・光・天気は送らん）
- `scripts/kaizu_sync.py`：文字の見本 20 枚＋ジャケ見本を webp に、`src/data/kaizu/lettering.json`・`public/prompts/compose.json`（D・SC・KC）・`public/prompts/kaizu-compose.js` を写す。`public/prompts/style/mix.json` に `prompt_en`／`prompt_ja` を足した（既存のキーはそのまま・236 KB → 538 KB）。作家名の呼び方を外す決まり（ALIAS_BLOCK）を文字の棚にも
- 入口（日英）に「文字の棚」「統合モード」の 2 枚（場所の棚と同じ小ささで右の列に積む。英語版は日本語ページへの案内）
- `sw.js`：新しい 2 ページ・文字の見本（一覧用）・ジャケ見本・`compose.json`・`kaizu-compose.js` を先読み。`names.json` に `lettering`

- 法務部・品質保証部の指摘を反映：サイトではジャケのアーティスト名の既定を空にした（空なら「文字は 1 行だけ：曲名」の文・Vault の道具は既定のまま）。小さい文字の欄の案内を直した。統合モードと文字の棚の使ってよい範囲に「作った絵の権利は画像生成サービスの規約に従う・他人の名前・商標・ロゴを入れない・配信ジャケは配信先の決まりも確認」を足した。画風 1 つ以下で割合を選んだ時の案内。光の棚の英名 2 つを言い換え（控えの英名と同じやったため）
## 2026-11-14 — 海図帳の使われ方を数える（公開・マスター OK 2026-11-14 07:54）（旧：ブランチだけ・未公開 〜2026-11-13）

- コピーのボタン（画風 1 種ずつ・場所の棚）・混ぜる欄のコピー・画風の 1 種ずつのページを開いた時に、bcnofne-edge の `/kaizu/hit` へ回数だけ送る（`navigator.sendBeacon`・オフラインの時は送らん）。送るのは出来事・棚・番号・英日・混ぜた組み合わせと割合だけで、入れた文字や個人の情報は送らん
- 使ってよい範囲の段落に、法務部の文案の一文（送信先＝当サイトの集計用サーバー（Cloudflare）・最長 90 日・IP は変換して 2 分だけ・Cookie と端末の識別子は使わん）を日英で（旧：「どのボタンが押されたかの回数だけ」 〜2026-11-14。ページの回数・混ぜた組み合わせを書いとらんかったのと、「送りません」が言い過ぎ＝法務部の指摘）
- `/prompts/names.json`（新）：番号→名前の対応表。Bridge の操縦席カードが使う
- edge 側（`/kaizu/hit`・`/kaizu/stats`）を先に公開してから main に入れた。Bridge の操縦席に海図帳カード（Bridge feat/kaizu-card）

## 2026-11-13 (2) — 海図帳を公開（マスター OK 22:49）

- トップ（日本語）のアプリの港に、ショートカット集の帯の下へ「プロンプト集「海図帳」」の帯を 1 本。英語トップの Apps の頭に `/en/prompts/` への 1 行リンク
- 使ってよい範囲の一文（商用可・「BCNOFNe」の名前を添えてもらえると嬉しい（任意）・見本の画像の転載・再配布はご遠慮）を、入口（日英）・画風の棚・1 種ずつ・場所の棚に
- 入口の文を「BCNOFNe オリジナル（他サイトの文の転載なし）」に弱めた（旧：すべて BCNOFNe が書いたオリジナル 〜同日）
- 画風の九番：商標かもしれん名前を避けて「孔版印刷」中心に（旧：一般名 リソグラフ・英名 Two-Drum Riso・URL /prompts/style/risograph/ 〜同日 → 新：/prompts/style/stencil-duplicator/）。Vault の元原稿から直して作り直し、類似チェック 要直し 0

## 2026-11-13 — 海図帳（AI 画像生成用のプロンプト集）のページ（ブランチ feat/kaizu-catalog・未公開→上で公開）

- `/prompts/`（入口・日英 `/en/prompts/`）、`/prompts/style/`（画風 30 種の一覧＋混ぜる欄）、`/prompts/style/<英字名>/`（30 ページ・見本の絵・英日のプロンプトのコピー）、`/prompts/scene/`（場所 24 か所・文だけ）
- データの正本は Vault `03_Knowledge/Image_Prompts/BCNOFNe_画風カタログ/`。`python3 scripts/kaizu_sync.py` で `src/data/kaizu/`・`public/prompts/`（webp 480/1000px・混ぜる部品 mix.json）へ写す。混ぜる決まりは Vault の `tools/style_mix.py` と同じ
- アプリとして置ける（PWA）：`/prompts/manifest.webmanifest`（名前「海図帳」・start_url `/prompts/style/`・standalone）、自前のアイコン（`public/prompts/icons/kaizu.svg` → `node scripts/kaizu_icons.mjs`）、`/prompts/sw.js`（scope `/prompts/` だけ・ページと一覧用の絵を先読み・オフラインでも開ける）。サイトのほかのページは service worker の外
- `BaseLayout` に `appleTouchIcon` を足した（既定はいままでのサイトのアイコンのまま。海図帳だけ差し替え）
- サイトのトップ・ナビからのリンクはまだ付けとらん
- アイコンは BCNOFNe のロゴ（正本＝Vault の白抜きロゴ。`public/prompts/icons/logo-*.png`、紙の白の地＋余白）。タブの favicon も海図帳だけ差し替え（`BaseLayout` に `favicon` の口）。前の自前の絵（`kaizu-*.png`）は使わんが残す（マスター 2026-11-13）
- 法務部の指摘：作家名の呼び方（ミュシャ風）はサイトに出さん（`kaizu_sync.py` の ALIAS_BLOCK）。元絵も AI 画像生成と明記
- 品質保証部の指摘：混ぜる欄の割合ボタンを「標準／ちょっとだけ／半々」に（3 つ混ぜる時に 2 つ分の割合が黙って捨てられとった）。パンくず 44px、meta の空白、textarea に lang=en

## 2026-11-03 — トップにテーマソングの PV

日本語ページ（/）の一番上の絵のすぐ下に「テーマソング『6弦と僕の船』」の節を足して、YouTube の PV（日本語版 MLVSn8Skckc）を置いた。英語ページ（/en/）には英語版「Six Strings and Me」（KtCwO_7KAJk）。
- `src/components/ThemeSongVideo.astro`：最初は表紙の絵（YouTube のサムネと同じ・`src/assets/theme/rokugen_ja|en.webp`）と再生ボタンだけ。押した時に初めて YouTube を読み込む（自動再生なし・ページを重くせん・押して見た分は再生数に入る）。16:9 の場所を先に取ってガタつかん。「YouTube で見る」リンクつき

## 2026-11-02 (2) — 英語の機関日誌に 10月分を追加、シングル棚は日本語版6弦を左端・英語版をその右に

- `src/content/worklog-en/` に 2026-10-02〜10-31 の英訳 16 本を追加（9月分は未）
- 日本語原文の「マスター」2か所（10-20・10-31）を公開ルールに合わせて「中の人」に（英訳も同様）
- 英語版 11-01 の曲名表記を「Rokugen to Boku no Fune」に直した（品質保証部の指摘）
- `src/lib/singles.ts`：固定曲どうしは配信日の古い順に変更。日本語ページは「6弦と僕の船」（11-01）が左端、英語版（11-02）がその右＝聞き比べ用（マスター 2026-11-02）。英語ページは英語の曲だけなので変わらん

## 2026-11-02 (1) — 機関日誌に 11-01・11-02 を追記、英語版の機関室 `/en/engine-room/` を新設

- 機関日誌 2026-11-01（テーマ曲「6弦と僕の船」公開、PV 制作中）と 2026-11-02（英語版公開）を追加
- 今後の機関日誌は日本語（`src/content/worklog/`）と英語（`src/content/worklog-en/`）の両方を同じ日付で書く（マスター 2026-11-02）
- 機関室ページを `src/components/EngineRoom.astro` に切り出して日英で共用。英語ページは `/en/engine-room/`（hreflang・言語切替つき）。英語版 RSS は未対応、過去分の英訳も未

## 2026-11-01 (13) — 「Six Strings and Me (Boku no Fune)」をシングル棚の左端に

「6弦と僕の船」の英語版（2026-11-02 配信予定）のカードを追加。`pinned: true`・`lang: en` で、日本語ページは左端（日本語版6弦はその右）、英語ページも左端に出る。固定曲が2曲ある時は配信日の新しい方が左（同じ日なら `order` の小さい方）。

## 2026-11-01 (12) — シングル棚に「6弦と僕の船」、新曲は自動で2番目以降に入る／英語ページは英語の曲だけ

- 「6弦と僕の船」（2026-11-01 配信、BCNOFNe のテーマソング）のカードを足して、シングル棚のいちばん左に固定（`pinned: true`）
- シングル棚の並びを `src/lib/singles.ts` に一本化：固定曲 → `released`（配信日）を書いた曲を新しい順 → 書いとらん既存曲（バグってごめん！以降）は今まで通り `order` 順
- これで新曲は md に `released:` を書いて足すだけで「6弦と僕の船」と「バグってごめん！」の間に入る。トップと `/llms.txt` で同じ並び
- 「Forgot to Cancel (Again)」（2026-10-20 提出の英語シングル）のカードを追加
- music に `lang`（ja / en、既定 ja）と `summaryEn` を追加。英語ページ `/en/` に「Singles」棚を作り、英語の曲（Forgot to Cancel・Sarah From Accounting・Low Battery Love・Call It Even）だけを出す
- 英語ページの Music 欄から日本語題の EP・アルバムと気分の絞り込みを外し、英語の曲だけの Singles 棚＋末尾に Spotify にした（マスター決定）。見出し・航路の文言も EP → songs に
- 手順は `docs/ADD_CONTENT.md` 例6

## 2026-10-28 (11) — TikTok プライバシーの保存場所を正確に

Bridge は TikTok の数字の表を 6 時間ごとに非公開の Vault の GitHub にも上げとるけん、「運営者だけが見られる非公開の GitHub にも写しを置く」を日英で 1 文足した。

## 2026-10-27 (10) — TikTok 連携アプリのプライバシーポリシー・利用規約・アイコン

TikTok 開発者アプリ（BCNOFNe Insights・自分の動画の数字を読む内部ツール）の登録で、サンドボックスでも規約・プライバシーの URL とアイコンが必須やった。
- `tiktok/privacy/`・`tiktok/terms/`：日本語・English。SubScope の privacy と同じ見た目。読むのは自分のアカウントの公開動画の数字だけ、第三者に渡さん、トークンは手元だけ
- `public/tiktok/icon-1024.png`：開発者ポータルに上げるアイコン（1024×1024）

## 2026-10-27 (9) — TikTok 認可の戻り先ページ（未公開）

TikTok の動画ごとの数字を Bridge に出すため、TikTok API for Business の Redirect URL を用意。
- `tiktok/callback/`：戻ってきた認可コードを表示してコピーできるだけの静的ページ。送信・解析なし、表示後に URL からコードを消す。noindex・サイトマップから外す
- 共通レイアウトを使わず単体ページにした（外部の演出スクリプトを読ませんため）

## 2026-10-27 (8) — ShiftWake・扶養メーターのプライバシーポリシーを bcnofne.com に移す

マスター「ポリシーを bcnofne.com に移して、バラバラなのを片付けた方が整ってていい」。
- `shiftwake/privacy/`・`fuyou-meter/privacy/` を新設。本文は aynyan2828.github.io/shiftwake/・/fuyou-meter/（repo shiftwake・fuyou-meter）からそのまま移した（SubScope の privacy と同じ見た目）
- 扶養メーターの旧フッター「開発：Crypto Ark」を「運営者：BCNOFNe（aynyan）」に直した
- 両アプリの紹介ページのプライバシーポリシーのリンクを新 URL に替えた
- 旧 URL（github.io）は ASC のプライバシーポリシー URL を差し替えるまで残す

## 2026-10-27 (7) — 港の地とカードの白を弱める・エンジンの英字を消す（未公開）

マスター「各ハーバーの白が強すぎる。リンクカードも。ミュージックハーバーぐらいの白さ」「エンジンの右上の小さい英字は消して」。
- `global.css`：紙だまりの白の濃さ 昼 0.86／0.93→0.72／0.80、夜 0.88／0.94→0.74／0.82、霧の帯 0.88／0.95→0.74／0.82、夜の霧 0.90／0.96→0.76／0.84。カード `--c-card` #ffffff→rgba(248, 250, 255, 0.84)。ロゴの一画面（霧の帯）も一緒に落ちる
- `HairlineFigure.astro`：エンジン右上の英字（rest・fire 1…）を消した。読み上げ用の説明はそのまま
- public の JS・画像（hairline の kernel・engine.js、ロゴの logo-lift.js・sea.webp・dots.json・しぶき）に、ビルドごとの版数 `?v=` を付けて、公開直後に古いキャッシュと混ざらんようにした
- `global.css`（検品の注意 1）：スマホ幅だけ、港の見出しの後ろにふんわり紙の地を敷いた（文字の幅くらい・端はぼかす）。スマホ昼の「つくったアプリ」：見出し 2.03→4.99、一文 3.45→4.87、小さい英字 1.70→5.75（コントラスト比・headless Chrome で地の暗い方を測った値）。PC は元から読めとって、敷くと白い楕円が目立つけん敷かん

## 2026-10-27 (6) — トップの桟橋と放送ブースを外す

マスター「客観的に見て今のサイトに hairline 合う？」→ 水彩・手書きのトップに定規の線画は浮くと判断し、決定カードで「トップから外す」。
- `index.astro`：アプリの港の桟橋、聴く港の放送ブースを外して、港の入口を元の水彩・カードに戻した
- `public/hairline/pier.js`・`studio.js` を外した（試作は `~/bcnofne/vendor/hairline-test` に残す）
- 残す物：フッター上のロゴ一画面・フッターの小さいロゴ・機関室のエンジン

## 2026-10-27 (5) — 品質保証部の検品の直し（試作・未公開）

検品は条件つき合格（`~/bcnofne/vendor/hairline-test/QA_report_2026-10-27.md`）。要修正 1 と注意 2 つを直した。
- `logo-lift.js`：スマホでロゴをタップしても浮かんかった（指を離した瞬間の pointerleave で全部下ろしとった）。指・ペンは 1.4 秒待って下ろす（hairline の図と同じ）。マウスは今まで通りすぐ。頭のコメントから手元のパスを消した
- `HairlineFigure.astro`：読み込み用のスクリプトを is:inline から通常の script にして、図を 2 回使うトップでも 1 本だけ入るようにした

## 2026-10-27 (4) — 仕上げ（試作・未公開）

- ロゴと一行の間を詰めた（`ShipMark.astro`）。使わんようになった `public/hairline/radio.js` を外した
- `engine.js`：指した気筒までクランクを回す時、待機中に回った分が二重に入って、光る気筒と表示がずれとったのを直した
- `studio.js`：見本の一周の止まり所を rack → monitor → fader · radio に（前は空振り）
- 検品用の一覧：`~/bcnofne/vendor/hairline-test/QA_handoff.md`

## 2026-10-27 (3) — 聴く港を放送ブースに、フッターの上に「フネのしるし」（試作・未公開）

マスター「放送ブースはあらかたいい」「ロゴは近くを通ったらなだらかに高く持ち上がる感じ」。ブランチ `feat/engine-room-hairline` だけ。
- `index.astro`：聴く港の頭の卓上ラジオを、AYN の放送ブース（`public/hairline/studio.js`・ラック・モニター・HHKB 風キーボード・ミキサー 4 本＝4 局・マイク・ヘッドホンなど）に置き換え
- `ShipMark.astro`（新）：フッターの上に BCNOFNe のロゴを大きく 1 つ＋「情報の海に浮かぶ箱舟 — BCNOFNe」。正本ロゴの白抜きをそのまま使い、船・波はタイルで、しぶきの丸 19 個は丸ごと、指の近くほど高く浮く（`public/brand/logo-lift.js`・外部読み込みなし）。近づいた時だけ読む。画像は WebP（しぶき抜きのロゴ 33KB＋丸）
- `Footer.astro`：名前の横に小さい静止ロゴ（`public/brand/logo/mark-96.webp`・7KB）。全ページに出る

## 2026-10-27 (2) — トップのアプリの港に桟橋、聴く港にラジオ（試作・未公開）

マスター「他にも bcnofne.com に似合うやつ作ってみて、良さそうなら置こう」。ブランチ `feat/engine-room-hairline` だけ。
- `HairlineFigure.astro`（`HairlineEngine.astro` を置き換え）：engine／radio／pier を名前で出す 1 つの部品。図が画面に近づいた時だけ kernel（1 回だけ）と図の JS を読む＝トップを開いた時点では何も読まん。図はモジュールで読んで、2 枚目が 1 枚目と名前でぶつからんようにした。部品ごとの水彩の色
- `index.astro`：アプリの港の頭に桟橋（木箱 3 つ＝扶養メーター・ShiftWake・SubScope。指した箱が吊り上がる）、聴く港の頭に卓上ラジオ（4 局ボタン＝sleep・work・radio・ai radio。指した局に針が振れる）
- `public/hairline/radio.js`・`pier.js`：図の写し（元は `~/bcnofne/vendor/hairline-test`）

## 2026-10-27 — 機関室の上に、点火して回る線画のエンジン（試作・未公開）

マスター「エンジンルーム、直すところ直してから、試しに置いたやつ作ってみよう」。ブランチ `feat/engine-room-hairline` だけ・main には入れとらん。
- `src/components/HairlineEngine.astro`：Hairline（MIT・Lucas Marques）の線画で舶用の直列 6 気筒。クランクがゆっくり回り、ヘッドカバーが点火順 1-5-3-6-2-4 に持ち上がって赤く光る。指した気筒の点火までクランクが回る。部品ごとの水彩の色（ヘッドカバー＝ピンク・ブロック＝水色・台＝薄緑・フライホイール＝紫・ターボ＝オレンジ）
- `public/hairline/`：kernel（先頭に著作権表示と MIT 許諾文）・`engine.js`（図の写し・元は `~/bcnofne/vendor/hairline-test`）・`LICENSE.txt`
- `engine-room/index.astro`：ヒーローを PC は 2 列（文・エンジン）、スマホは文の下にエンジン。動きを減らす設定の時はクランクが止まる

## 2026-10-25 (2) — アプリの港の動画棚に SubScope の紹介動画

マスター「アプリの港の紹介動画に SubScope が上がっとらん」。動画棚は index.astro の手書きで、SubScope の動画ファイル自体が入っとらんかった。
- `public/media/subscope_promo.mp4`：ayn-promo-video の `out/subscope_ad_9x16_sns.mp4`（10-21 に YouTube・IG・TikTok・X へ投稿した広告、33.7 秒）を 720x1280・CRF28・faststart に（約 3.0MB）。poster は 1.5 秒目
- `index.astro`：動画棚の扶養メーターの次に追加（遅延読み込みのまま）

## 2026-10-25 — 港の入口の文字が白く濁る不具合を直す

マスター「APPS HARBOR のところが薄い」（iPhone）。
- `HarborGate.astro`：文字の後ろの光だまり（`.gate::before`、absolute）が文字の上に塗られて白い膜になっとった。`.gate__inner` に `position: relative; z-index: 1` を足して文字を前に出す。色・光だまり・演出は変えとらん。全港（日本語・英語・昼・夜）で効く

## 2026-10-21 — アプリの港にショートカット集への帯・ショートカット集に文字の演出

マスター要望「プロフィールの bcnofne.com からショートカットに届かん」「帯は目立たせたい（右からカットインして右端にくっつく）」「ショートカット集にトップの文字の演出が入っとらん」。
- `index.astro`：アプリの港の説明の下に帯（右の画面外から入って右端に止まる・矢印が揺れる・光が走る・動きを減らす設定では止めて出す）→ /shortcuts/
- `shortcuts.astro`：見出し・説明・カードに TextFx の印（data-type）。上の AYN を丸に（前は四角で左寄り）
- `TextFx.astro`：あとから描く物にも演出をかける `window.tfxAdd`、カード単位でまとめる GROUP に `.sc-card`

## 2026-10-19 (2) — 扶養メーターと ShiftWake の紹介ページ（GEO）

マスター要望「扶養メーターとシフトウェイクも SubScope・Sorotte と同じ GEO 対策を」。
- `/fuyou-meter/`・`/shiftwake/` を新設。MobileApplication と FAQPage の構造化データ、よくある質問、Safari のスマートバナー
- 中身の正本はアプリのソース（baito-pay-app の WallType・Pro、shiftwake-app の README・JobPreset）と App Store の説明。壁の金額は 2026 年（令和8年分）
- トップの JSON-LD のアプリは、紹介ページがあれば url をそのページ・downloadUrl を App Store に。llms.txt にも 2 ページ
- トップのカードのリンク先は App Store のまま（見た目は変えとらん）

## 2026-10-19 — GEO（生成AI検索）向けに JSON-LD と llms.txt を厚くする

Gemini の GEO 診断を受けた点検。「誰が・何を出しとるか」を AI に機械で読ませる。
- JSON-LD を `src/lib/structured-data.ts` に分けた。トップ（日英）は Organization・AYN・WebSite・WebPage に加えて、アプリ（SoftwareApplication）・アーティスト（MusicGroup）・EP/シングル（MusicAlbum）・AI RADIO（PodcastSeries）を content の md から自動で出す。他のページは運営者＋ページだけ
- Organization の @id をページごとの URL からサイト共通の `https://bcnofne.com/#org` に直した（前はページごとに別の会社に見えとった）。sameAs に Work Radio・BCNOFNe Radio・Podcast・Spotify・note・Substack・GitHub・LINE・SUZURI・楽天ROOM・Threads を足した
- `/llms.txt` を手書きの public/llms.txt から、content の md で自動生成する `src/pages/llms.txt.ts` に替えた。音楽・Substack・X・Instagram・TikTok・Threads・制作中アプリ・英語版・機関室が載る

## 2026-10-07 — フッターに運営者と連絡先・Litlink を外す

Claude for Startups の審査（サイト・会社メール・会社名の一致を見る）向け。日本語・英語の両方に出る。
- フッター下段に「運営：BCNOFNe（個人の工房）　お問い合わせ：support@bcnofne.com」（英語は Operated by BCNOFNe, an independent one-person studio in Japan）
- フッターのリンク欄から Litlink を外す（入口は bcnofne.com に一本化の方針）。日本語トップの SNS カード・SEO の sameAs・llms.txt には残っとる

## 2026-10-06 — SubScope のサポートページとプライバシーポリシー

App Store 提出用（サポート URL・プライバシーポリシー URL）。日本語と英語を 1 枚ずつに載せる（英語は `#en`）。
- `/subscope/`：アプリの説明・よくある質問（削除しても契約は止まらん・通知・機種変更・購入の復元）・お問い合わせ
- `/subscope/privacy/`：データは全部端末の中・通信はロゴ検索（Apple）・為替（Frankfurter）・課金（Apple／RevenueCat）だけ・解析なし
- アイコン `src/assets/app-subscope-icon.png`（512px）。トップのアプリ一覧には発売後に載せる

## 2026-09-29 (3) — /en を日本語トップと同じ船の作りに

マスター要望「英語ページもサイト構成を日本語と同じに（2D の動く AYN など）」。
- `/en` を組み直し：言語ボタン → 航路レール → **動く AYN のヒーロー** → 航海者カウンター → 港（入口の演出つき）
  RADIO → MUSIC（気分で選ぶ）→ SHIP'S LOG（主役カード＋note・SNS）→ APPS → AYN'S HARBOR → Footer ＋ 右下の AYN ナビ
- 部品に `lang` を足して英語を出せるようにした（未指定＝今まで通りの日本語）：
  `Hero`（見出し・積荷・タップで喋る台詞）/ `VoyageRail`（次の港へ・寄港記録は言語ごとに別キー）/ `VoyagerCounter` /
  `HScroll`（横スクロールの案内）/ `MoodPicker`（気分の名前と一言）/ `AynNavigator`（あいさつ・行き先。英語は日本語専用の行き先を出さん）/ `HarborGate`（alt）
- 英語の港の並びの正本は `src/lib/voyage.ts` の `STATIONS_EN`（`stationsFor(lang)`）
- 英語の吹き出しは字幅で丸枠からはみ出したけん、英語の時だけ折り返し可＋台詞を短く
- 英語ページに出さんもの（据え置き）：機関日誌・おたより・ショートカット・最新動画（日本語トークの回が出るけん）・扶養メーター
- 確認：日本語トップの見える文字は前と一字も変わらん（差分はデータ属性とスクリプトの変数名だけ）。
  ui_audit：/en は小さい文字 0・押せる所の不足 0・はみ出し 0。コントラストの「最悪の瞬間」10件は
  日本語トップ（16件）と同じ部品・同じ種類（アニメ中や動く背景の上を測ったもの）で、今回ぶんの新しい問題ではない

## 2026-09-29 (2) — 言語切替をページの一番上へ

- Footer だけやと「English が見当たらん」（マスター実機）→ `src/components/LangSwitch.astro` を新設し、
  `/` と `/en/` の最上部・右端に置いた（地球アイコン＋English／日本語・高さ 44px）。固定表示にはせん＝読み始めたら流れて消える。
  左上はスマホの「いまの港」表示が居るけん右。Footer の切替はそのまま残す
- `/en` のヒーローの上余白を広げて、ボタンと一行目が重ならんようにした

## 2026-09-29 — 英語の着地点 /en と Substack カード（Prompt259）

外国から来た人が迷わず「今すぐ聴ける・読める」所へ飛べる英語ページを1枚だけ足した。全訳はせん。

### Added
- `src/pages/en/index.astro` — 英語ランディング。順番＝Sleep & Focus（YouTube Sleep/Work）→ Music（Spotify＋EP 7枚・HyperFollow）
  → **Ship's Log of BCNOFNe**（主役の横長カード）→ Apps（ShiftWake＝英語UI・米国ストア／Angleon＝制作中・ブラウザデモ）→ note・SNS。
  英語は書き下ろし。カードの URL・画像は content/*.md を共有し、英語の文言だけページ側に持つ
- `src/content/social/substack.md` — 便りの港に Substack カード（https://bcnofnelog.substack.com・棚の先頭）
- `src/assets/sns/art-substack.png` — カード絵。AYN 水彩プラグインを DOM で操作して生成
  （identity block を依頼文の先頭に置き、設定資料 MASTER.png を添付。夜の機関室・ランタン・航海日誌）
- `public/angleon/play.html` — `?lang=en` で英語表示（ヒント1行と絵の名前 Front/Profile/Wink）。引数無しは今まで通り日本語

### Changed（既定値のままなら今までと同じ出力）
- `BaseLayout` / `SEO` に `lang` と `alternates`。`/` と `/en/` に hreflang（ja・en・x-default）、`/en` は `og:locale=en_US`
- `Footer` に言語切替のピル（日本語側＝English／英語側＝日本語サイトへ）

### 載せんと決めたもの
- 扶養メーター（日本の税制専用）・LINE・楽天ROOM・日本語トークの BCNOFNe Radio / AI RADIO Podcast
- シリーズ名 "Building AYN"（英語圏に伝わらん＝ShipsLog Decisions 2026-09-28）

### 確かめたこと
- `npm run build` 成功。main のビルドと比べて日本語ページの差分は追加だけ（hreflang・Substack カード・English ピル）
- `ui_audit.py` で /en：コントラスト不合格 0・小さい文字 0・横はみ出し 0（375/横向き/PC）・見出し順 OK。
  English/日本語 ピルが高さ 33px → 44px に直した

## 2026-09-28 — Cloudflare Web Analytics を入れた

- `BaseLayout.astro`(全5ページ)と `public/angleon/play.html` の `</body>` 前に Cloudflare Web Analytics のビーコンを追加(Cookie なし)。
  どのページが・どこから・いつ見られたかが Cloudflare ダッシュボードの「ウェブ分析」で見える。token はサイトに載る公開値
- Angleon プライバシーポリシーの「Cloudflare Web Analytics で数えとる」と中身が一致した(今までは未設置で食い違っとった)
- 総アクセス数の航海者カウンター(bcnofne-edge の /counter・Bridge が読む)はそのまま

## 2026-09-25 (9) — 港の入口をつくる（みさとと式への第一歩）

各セクションの手前に **海と空だけの一画面** を挟んだ。
  航海（海だけ）→ 到着（港の名前が大きく出る）→ 中身（カード）
という呼吸ができて、「着いた」が分かるようになる。

### Added
- `src/components/HarborGate.astro` — 港の入口（62vh／PCは56vh）。
  `ARRIVING` → 港の英字名が奥から手前に寄ってくる → 日本語の一行 →
  水平線の細い線が左右に開く。
- `Section` に `harborLabel`（日本語の一行）。APPS=アプリの港 / RADIO=聴く港 /
  MUSIC=音の港 / SIGNAL=便りの港。

### 実機で直したこと
- **小さい文字が海の柄に負けて読めんかった**（ARRIVING と日本語の一行）。
  白い光の縁を回して、さらに文字のうしろにだけ淡い光だまりを敷いた。
  港の入口は紙だまりの外やけん、これが無いと海に食われる。
- **「次の港へ」が画面の真ん中下に居座って本文に重なっとった**。左下へ移した
  （右下は AYN ナビが居る）。小さくして、居ることは分かる程度に。

### 守ったこと
- **カードの追加しやすさは壊しとらん。** 港は「入れ物」の話で、中身のカードは
  今までどおり `src/content/*.md` が正本。`.md` を1枚足せばカードが1枚増える。
  港を増やす時も `src/lib/voyage.ts` に1行 ＋ Section に `harbor` を渡すだけ。

## 2026-09-25 (8) — 照り返しを見える濃さに直す ＋ 港の間隔を広げる

### Fixed
- **照り返しが見えとらんかった。** 最初 `soft-light` の 0.42 で出したけど、
  白い紙の上ではほぼ消える。読みやすさを気にして振り方が保守的すぎた。
  → `overlay` の 0.9 に。overlay は**明暗を保ったまま色だけ乗る**けん、
    字は黒いまま・紙だけ色が寄る＝読めるのに通過が分かる。
  → 帯の幅も絞って輪郭を持たせた（ぼんやり広げると何も起きとらんように見える）。

### Changed
- **港と港の間隔を広げた**（padding-block を clamp(2.8rem,7vw,4.5rem) →
  clamp(5.5rem,13vw,9rem)）。ここが「航海しとる時間」になる＝海と空だけの帯が
  できて、次の港に着いた感じが出る。

## 2026-09-25 (7) — 空の高みから海面へ降りていく（カメラ）＋ 遠景を足して厚くする

みさととの2本目の録画から。あれは**空から町へ降りて絵の中に入っていく**体験やった。
こっちは海やけん「**空の高みから海面へ降りていく**」に翻訳した。

### Changed（OceanField のカメラ）
- ページ全体の進み(0→1)で**視点の高さが下がる**:
    高い … 水平線が低く、海が広く、波は小さく遠い（俯瞰）
    低い … 水平線が上がって、波が大きく迫る（海面すれすれ）
  水平線 H*0.34 → H*0.56、波の大きさ 0.72倍 → 1.32倍。
  横に流すだけの視差やなく**視点そのものが動く**けん「世界に入っていく」感じが出る。
  実測: 進み0% で水平線 37%、90% で 55%（設計どおり降りとる）。

### Added（第2バッチのパーツ・世界を厚く）
- `moon` `cape_lighthouse` `isle_a` `isle_b` `mist_loop` の5枚（計12枚・約1.2MB）
- **遠景の目印**を水平線の向こうに置いた。月 → 島影 → 灯台のある岬 がゆっくり
  左へ流れる。ここに何か在るだけで「どこへ向かっとるか」が分かる。
- **霧**は航海が深まるほど濃くなる（進み 0.35 以降）＝深夜の海。
- **「次の港へ」の矢印**（みさととの下向き矢印と同じ役目）。最後の港では
  「港へもどる」に変わる。スクロール中は薄れて邪魔せん。

### 検証の口
- `window.__oceanDraw(t)` を追加。裏タブ・描画エンジンでは rAF が来んけん、
  スクロールを変えても絵が描き直されん＝目でも測定でも確かめられんかった。
  手で1コマ描ける口を置いて、カメラの降下を数値で確認できるようにした。

## 2026-09-25 (6) — 文字とカードの上を、海の照り返しが撫でていく

マスターが whatever.co の画面録画で見せてくれた「**色の面が本文の上を通り過ぎて、
その下の文字の色が変わる**」を、BCNOFNe の世界に翻訳した。
あっちは原色のベタ面やけど、こっちは**水面の照り返し**（青〜紫〜桃）にする。

### Added
- `src/components/LightWash.astro` — 照り返しの見た目（CSS のみ）。
  - セクションごとに薄い帯を1枚。スクロール量で斜めに動く。
  - `mix-blend-mode: soft-light` で**本文の上**を通す＝通過したところだけ字の色が寄る。
    下に置くと紙だけ染めて字は変わらん。ただし濃さは 0.42 に抑えた（読みやすさが最優先）。
  - 見出しの eyebrow（APPS / MUSIC …）の上に**小さな色チップ**。whatever.co のあれの水彩版。

### 設計メモ
- **帯を差し込むのは OceanField 側**。最初 LightWash の script で差し込んだら、
  OceanField が帯を集める時にまだ存在せんで動かんかった（別コンポーネント同士やと
  script の実行順は保証されん）。差し込みと収集は同じ場所でやる。
- 動かすのも OceanField の描画ループから（ループを2本持たん）。
  画面に入っとるセクションの帯だけ触る。

## 2026-09-25 (5) — 波を「手前へ迫らせて」立体的に進ませる

マスターの指摘「立体的に進んでいるように見えるようにならん？横スクロールはちょっと」。
そのとおりで、帯を横に流すだけやと**景色が横に動くだけ**で、前へ進んどるようには
見えん。作り直した。

### Changed（OceanField の波）
- 波を **水平線から手前へ迫らせる** 方式に。各行に奥行き z を持たせて、
  スクロールで z を減らす＝自分に向かってくる。
    z=1 … 水平線のすぐ向こう ／ z=0 … 目の前（画面の下）
  近いほど **下に来て・大きくなって・速く流れる**（遠近法）。
  画面の下を通り過ぎた行は水平線の向こうへ戻して使い回す（9行で回す）。
- 水平線際でふわっと湧いて手前で薄れる＝唐突に出入りせん。
- 水平線を H*0.60 → **H*0.46** に上げた（奥行きを取る余地を作るため）。
- 小舟は「ある深さ(k=0.42)」に居る扱い。その深さの波を跨ぐ手前で描くけん、
  **手前の波に隠れて波間に沈む**。
- 雲も手前に流して上へ抜けさせた（＝自分が進んどる）。
- 帯のタイル枚数に上限(40)。遠い帯は1枚が小さくなって枚数が増えるけん。

## 2026-09-25 (4) — 背景を水彩パーツの合成に作り直し（みさとと方式）

procedural に点と線を描いとった背景を捨てて、**GPTプラグインで描いた水彩パーツを
canvas で合成する**方式に作り直した。「弱い」の原因は絵が無かったこと。

### Added
- `public/world/*.webp` — 水彩パーツ7枚（合計 904KB）:
  `cloud_loop` `wave_far` `wave_mid` `wave_near` `ship_hull` `ship_sail` `ship_lantern`
- `ayn-sleep-radio/scripts/gen_world_assets.py` — 生成＋白抜き＋縮小＋WebP化。

### Changed（OceanField）
- **部品を別々に動かす**: 波で船体が傾く → 帆がワンテンポ遅れて揺れる →
  ランタンだけ点滅する。みさととが `kagura_head` / `kagura_hand_left` と
  部品に割っとったのと同じ理屈。1枚絵やと全部同じに動いて安っぽい。
- **帯は鏡張りで無限ループ**: 元絵とその左右反転を交互に並べると、どの継ぎ目でも
  端の絵柄が一致する。GPT に継ぎ目の合う絵を描かせるのは無理やけん、こっちで作る。
- 奥行き＝流れる速さ。雲 0.05 / 遠い波 0.08 / 中の波 0.16 / 手前の波 0.28（対スクロール）。
- 小舟を**中の波と手前の波で挟んで**描く＝波間に沈んで見える。
- 絵が1枚も読めんでも粒子だけで成立する（絵に依存して真っ白にならん）。

### 生成で踏んだ地雷（scripts 側にコメントで残した）
- **単体の人工物を白地に頼むと写実に流れる**。船体は木目と釘まで描いたニス塗りの
  ボート、帆は縫い目とロープ入りの作図イラストが出た。波や雲のような「情景の帯」は
  素直に水彩で出るのに。→「輪郭線を引かん」「写実・図鑑・製品写真にせん」
  「描き込まん」を明示して締める。
- **背景に紙のテクスチャを描かれると輝度で抜けん**（夜空の上に四角い紙の跡が出る）。
  →「背景はのっぺりした真っ白に、紙の質感は描かんで」。
- **紙と同じ明るさの絵は抜きようが無い**（生成りの白い帆）。→ 色を指定して分離させる
  （月あかりの青灰色）。
- 白抜きの閾値は3回作り直した: 固定値 → 四辺の縁から測る（波は端まで描いてあるけん
  誤判定して絵が消えた）→ **四隅の小さな正方形だけ**で安定。
- 失敗検知（「紙が見つからん」「抜いたら中身がほぼ消えた」）を入れた。実際これが
  ランタンを捕まえた。ただし最初は**戻り値を見とらんくて、弾いた絵まで「できた」と
  報告しとった**（報告が嘘をつくのがいちばん困る）→ 直した。

## 2026-09-25 (3) — カードが海面から浮かび上がる ＋ 水彩パーツの生成を開始

### Changed
- **カードの出現を「湧く」から「海面から浮かび上がる」へ。**
  情報の海を進んどるんやけん、その方が理屈が合う。
  28px 下から、ぼやけ(blur 5px)＋わずかに小さい(0.965) → 上がりきると くっきり原寸。
  棚（横スクロール）の中身も1枚ずつ順に浮上する（70ms ずつ遅らせ・最大 0.42 秒）。
- `data-reveal-stagger` は**トラック側**に付けた。カード1枚ずつに付けると、
  横スクロールで画面外におるカードがいつまでも浮上せんようになるけん。

### Added
- `ayn-sleep-radio/scripts/gen_world_assets.py` — 背景世界の水彩パーツを
  ChatGPT プラグインで生成する。既存の `gpt_art_poster` の仕組みに乗せとる
  （同じ会話で2通目以降も送れる `single_chat` 対応済み）。
  - 白背景の抜きは **rembg やなく輝度→アルファ**。硬く切り抜くと水彩のにじみが
    死ぬけん、明るいところほど透明になる連続的な変換にして、抜いたぶん色を戻す
    （unpremultiply）。
  - 出力 `public/world/<name>.png`（透過）。生画像は `_raw/` に残す（git 管理外）。

### 進捗
- 1枚目 `wave_mid` 実機成功（2243×701）。プロンプトの型が効くのを確認:
  「横長の帯」「下半分だけに置く」「背景は真っ白な紙のまま」「文字/UI/人物は描かん」。
- 残り6枚（wave_far / wave_near / cloud_loop / ship_hull / ship_sail / ship_lantern）生成中。

## 2026-09-25 (2) — 空に時間を流す（夕べ 〜 夜の連続航海）

「みさとと」を解剖した結果を受けた作り直しの第1段。

### 調べたこと（みさとと の構造）
- `.Map` が `position: fixed` の **canvas 1枚**。ページ高 28,800px＝36画面ぶん。
- 背景は約60枚の **PNG部品**を canvas で合成しとる。`<img>` は8枚だけ（サムネ）。
- 効いとるのは3つ:
  1. **1枚絵やなく部品に割る** — `kagura_head` / `kagura_hand_left` / `ayu_body` のように
     頭・手・体が別ファイル。別々に揺らせるけん生きて見える
  2. **ループタイル** — `cloud_loop` / `cloud_loop_top` / `people_loop13` で帯を無限に流す
  3. **固定canvasをカメラで動かす** — スクロール＝巨大な絵の中のカメラ位置

### Changed
- 空を **スクロールで進む時間**にした。既存の `<html data-depth="0..5">`
  （寄港地）にそのまま乗せて、港を越えるたび 1.6 秒かけて移る:
  夕べ(港を出る) → 宵の口 → 藍に沈む → 沖の夜 → 深夜の霧 → 夜明け前。
  「気づいたら日が暮れとった」くらいの速さ。`prefers-reduced-motion` では即時。

### 次にやること
- 水彩PNG部品を GPT プラグインで生成 → 部品合成エンジンへ流し込む。
  いまの procedural な波・粒子は、部品が揃うまでの下地として残す。

## 2026-09-25 — 背景を「情報の海」にする（スクロール連動）

参考にした3サイトの型は **固定した一枚の世界がスクロールで姿を変える**。
それを BCNOFNe に落として、地の色ごと夜空にした。

### Added
- `src/components/OceanField.astro` — 背景の世界。canvas 2D 1枚に4つ重ねて描く:
  1. **島影** … スクロールで右から左へ流れる（＝渡っとる証拠）
  2. **うねり** … 薄いバンド3枚。位相が送られて波が動く
  3. **小舟** … 波に乗って上下し、ランタンが灯っとる
  4. **粒子** … データの粒。星みたいに漂って、近いもの同士が細い線でつながる（星座）
- 背景コラージュに**視差**。写真を奥／手前の2束に分けて、奥はゆっくり手前は速く流す。

### Changed
- **ページの地を夜空に**（`html` の固定グラデ）。以降このサイトは常に夜の海。
- コラージュのベールを「白で飛ばす」→「夜に沈める scrim」へ。
  写真が“夜の海に浮かぶ思い出”に見える濃さにした。
- セクションの紙だまりを濃く（0.72 → 0.93）。夜空の上でも本文が白い紙に乗る。

### 設計メモ
- **空はキャンバスで塗らん**。一度 canvas に空を描いたら、手前の水彩コラージュが
  全部隠れて失敗した。空は CSS の地、星と海だけキャンバス、で両立した。
- キャンバスは写真コラージュと**同じ z:-1 で DOM の後ろ**に置く＝写真の上・本文の下。
  本文の所は紙だまりが更に上に乗るけん、海は自然と**港と港の間で濃く見える**。
- 濃さの調整は OceanField の `DAY`/`NIGHT` と CollageBackdrop の
  `.pagecollage__item { opacity }` の2か所だけ。

### 性能
- canvas 1枚・**30fps に間引き**・粒の光は4色スプライトに事前に焼いて drawImage
  （毎フレームの `createRadialGradient` は高い）。
- **スクロールイベントは張らん**（毎フレーム `scrollY` を読むだけ）。視差も同じループ。
- タブが隠れたら描かん。`prefers-reduced-motion` / `save-data` は**1枚だけ描いて終わり**。
- 最初の1枚は rAF を待たずに描く（裏タブ等で rAF が来ん環境がある＝前に踏んだ穴）。

## 2026-09-25 — 機関室の予告欄をスクロール窓に

- トップの「機関室」予告を **新しい 3 本固定 → 新しい 30 本までを窓の中でスクロール**に。窓の高さは約 5 本ぶん（`LOG_WINDOW_ROWS`）、5 本以下の間はスクロール無しで今までどおり。
- スマホで窓の端まで来てもページごと流れ出さん（`overscroll-behavior: contain`）。下端のうっすら霧＋「↕ 窓の中をスクロール…」の一言で続きがあると分かる。最後まで読んだら霧は消える。キーボードでもスクロール可（tabindex）。
- 30 本を超えたらボタンが「機関室に入る（ぜんぶの日誌）」になる。/engine-room/ はページ全体スクロールのまま。
- 確認: 仮の日誌 12 本を一時的に置いて 375px 幅で表示・スクロール・横はみ出し無しを確認（仮の分は削除済み）。


## 2026-09-25 — 機関室「AYN の機関日誌」（Prompt241）

### Added
- **`/engine-room/`（機関室）**: 機関士AI AYN の作業日誌を新しい順に並べるページ。上だけ HUD の計器（紺の海＋金とティールの細線）、日誌は水彩の紙。1 本 = 日付・見出し・佐賀弁 3〜5 行・任意で画像 1 枚・プロジェクト名タグ。**数字は出さん約束**。
- **`worklog` コレクション**（`src/content/worklog/YYYY-MM-DD.md`・1 日 1 枚）と共通読み出し `src/lib/worklog.ts`（日付は常に JST 表示）。
- **`/engine-room/rss.xml`**（手書き RSS 2.0・依存追加なし）。bcnofne-edge の `/feed` がこれを読んでトップの「最新の航海日誌」に ⚙ で流す。
- トップに寄港地 **ENGINE / ENGINE ROOM**（`voyage.ts` に 1 行 → 航路レール・AYN ナビも追従）と、日誌の新しい 3 本の予告欄。
- `BaseLayout` に `head` スロット（ページごとに `<link rel="alternate">` 等を足せる）。
- 最初の 1 本: `2026-09-24`（HUD に 3D の脳が付いた話）。
- 追加の経路: ayn-jarvis の `worklog_publish` だけ（マスターの「よかよ」を通った時に md を 1 枚書いて、その 1 枚だけ commit→push）。手で足してもよか。

## 2026-09-23 — スマホの手触りを磨き込む（世界観は据え置き）

作り直しやなくて、いまの形を完成形に近づけるための調整。

### Changed
- **横スクロールがカルーセルらしくなった**（HScroll）
  - 棚だけ本文の外へこぼして、カードが画面の端から端まで流れる
    （`--hs-gutter` ぶん margin を外へ、padding で中身を本文位置に戻す）
  - 1枚の幅を画面幅から逆算＝**次のカードの覗きが常に 50px 前後**。
    375px で 296px・320px で 241px・414px で 335px、どれも覗き 50±5px
  - スナップ位置を本文の左端に合わせた（`scroll-padding-inline-start`）＝
    1枚目が半端に止まらん。実測で「2枚目が 18px にぴたり着地」を確認
  - 指の端末だけ `mandatory`（きっちり吸い付く）、マウスは `proximity` のまま
- **港の「紙だまり」でリズムを作った**: セクションの中だけ紙を濃く敷いて、
  上下の端に向けて引かせる。結果、**セクションの中＝落ち着いて読める(港) /
  セクションの境目＝背景の写真が見える(航海)** の呼吸が生まれる。
  背景コラージュは一切消しとらん。夜は紙も少し青に寄る。

### Added
- **AYN ナビの初回だけの吹き出し**: 「どこ行くか、聞いてもよかよ」。
  読み込み 2.6 秒後にふわっと出て 6.5 秒で引っ込む。押す／パネルを開く／
  大きくスクロールしたら即消える。`localStorage` に印を付けて **2回目以降は出さん**。
  憶えられん環境（プライベートモード等）では毎回出さん方に倒す。
- **気分で変わる港の光**: MoodPicker が `<html data-mood>` を書いて、
  **Music の港だけ**ごくわずかに色が寄る（opacity 0.16〜0.20・1.2 秒かけて移行）。
  眠りたい=下から藍／夜の航海=紫の月あかり／朝・ドライブ=上からピンク金／
  集中したい=澄んだ水色。「ぜんぶ」で光は引く。
- **船内計器（ShipStatus）**: AYN の港に小さな機関室パネル。水彩 95% / 計器 5%。
  **表示はぜんぶ本物**で、飾りの数字は1つも無い:
    TIDE=いまが昼の海か夜の海か／HARBOR=いまおる港／LOGBOOK=回った港の数。
  VoyageRail の `bcnofne:voyage` と `<html data-tide>` を読んどるだけやけん、
  新しい計測は増やしとらん。JS が動かん時は「—」のまま（嘘を出さん）。

### 地雷メモ
- `min(calc(100vw - x), 250px)` では「スマホは式・タブレット以上は固定」は書けん。
  式は画面が広いほど大きくなるけん、**スマホでも固定値の方が勝つ**
  （それで覗きが 96px になった）。素直にメディアクエリで分ける。
- CSS カスタムプロパティの打ち消しをメディアクエリでやる時は、
  **必ず定義より後ろに置く**。同じ詳細度やけん順番で負ける。
- 表示の切り替えに `requestAnimationFrame` を使わんこと。裏タブや描画エンジンでは
  呼ばれんけん、`opacity:0` のまま居座る。`setTimeout` にする（今回も踏んだ）。

## 2026-09-22 — 出現演出を progressive enhancement 方式に作り直し

前項のタイマー保険を、もっと素直な形に置き換えた。

### Changed
- **本文は既定で見えとる状態**にして、`<html class="reveal-on">` が付いた時だけ
  CSS が伏せるようにした（`has-js` での一律の伏せをやめた）。
  `reveal-on` を付けるのは BaseLayout の head 同期スクリプトで、条件は3つ全部:
    - `IntersectionObserver` がある
    - 動きを減らす設定（prefers-reduced-motion）やない
    - **読み込み時点で画面が見えとる**（`visibilityState === 'visible'`）
  head で判定するけん、一瞬出てから隠れるちらつきは無い。
  JS が落ちても・バンドルが届かんでも本文は読める＝**演出は完全に上乗せ**。
- 3つ目の可視状態チェックが肝。実測で踏んだ不具合が
  「JS も IO も正常、でもコールバックが一度も来ん（非可視で読み込まれた）」
  やったけん、PE だけやと塞がらん。
- 2.5秒タイマーは**最後の1枚として残した**（IO を差し替える拡張や
  変わった描画エンジンまでは読み切れんため）。上の3条件でほぼ出番は無い。
- 5秒の取りこぼし救済は削除（役割が重複したけん）。

### 確認（ビルド成果物・実機）
- 非可視で読み込み → `reveal-on` 付かず・本文 opacity 1・`is-in` 0件
  （＝JS が一切関与せんまま最初から読める）
- `reveal-on` を付けた状態 → opacity 0 + translateY(18px) → `is-in` で
  opacity 1 + transform none。演出は従来どおり

## 2026-09-22 — クローラー到達性の調査と、演出のクローラー安全化

「ChatGPT から bcnofne.com にアクセスできん」の調査。
**結論: サーバー側は一切ブロックしとらんかった**（下の調査結果）。
ただし調査の途中で、今日入れた出現演出に本物の穴が見つかったけん直した。

### Fixed
- `Reveal.astro` — 出現演出は `opacity: 0` で伏せてから IntersectionObserver で
  灯す作り。**IO が呼ばれん環境では本文が見えんままになる**（＝検索エンジンに
  「隠しテキスト」と取られかねん／AI の描画エンジンが空ページと判断し得る）。
  IO が一度でも呼ばれたかを見て、2.5 秒たっても呼ばれんかったら演出を丸ごと
  捨てて全部表示し、港の到着演出（`[data-harbor]`）も同時に復帰させる。
  実機で「IO が動かん条件」を作って before/after を確認済み
  （before: 表示 0 件・見出しの opacity 0 ／ after: 全件表示・opacity 1）。

### Added
- `public/llms.txt` — AI クローラー/ツール向けのサイト要約（llmstxt.org 形式）。
  何を作っとるか・主要ページ・アプリ・チャンネルを機械可読で1枚に。
  「Crypto Ocean は暗号資産サイトやなか」も明記しとる。
- `public/robots.txt` — `User-agent: *` の全許可はそのままに、Googlebot /
  bingbot / GPTBot / OAI-SearchBot / ChatGPT-User / ClaudeBot / PerplexityBot /
  Applebot などを**明示的に許可**。意図がはっきりして、後から塞ぐのも楽になる。

### 調査結果（ブロックは見つからんかった）
- robots.txt: `Allow: /`・sitemap 宣言あり（200）
- 全クローラー UA で **HTTP 200・同一バイト数**（Googlebot / GPTBot /
  OAI-SearchBot / ChatGPT-User / ClaudeBot / bingbot / curl / UA無し）
- GPTBot で連続30リクエスト → **30/30 が 200**（レート制限なし）
- `X-Robots-Tag` なし・`<meta name="robots">` なし
- http→https 301、www→non-www 301、証明書は Let's Encrypt（2026-11-30 まで）
- sitemap-index / sitemap-0 ともに 200、収録4URL すべて到達可
- **Cloudflare はプロキシしとらん**（DNS-only。`server: GitHub.com`・`cf-ray` 無し）
  ＝ WAF も Bot Fight Mode も AI ボット遮断も経路に存在せん
- GitHub Pages: public・https_enforced=true
- 本文は静的 HTML に入っとる（JS 無しでも可読テキスト 3,795 字）
- HEAD / Range / TLS1.2 / Accept ヘッダ無し、どれも正常応答

### 残っとる任意の改善（未実施・要判断）
- **AAAA レコードが無い**（Cloudflare DNS に A×4 のみ）。GitHub Pages は IPv6 も
  配信しとるけん、`2606:50c0:8000::153` 〜 `8003::153` を DNS-only で足すと
  IPv6 優先のクローラーに強くなる。いまは IPv4 で全員届いとるけん急がん。

## 2026-09-22 — 縦長をほどく（横に流す棚）＋ ふわっと出る演出

スマホ幅 375px で **ページ全体の高さ 17,418px → 8,585px（約半分）**。

### Added
- `src/components/HScroll.astro` — 横に流れる「棚」の共通部品。
  スマホはスワイプ、PC はホバーで左右の送りボタン、キーボードは棚ごと
  tabindex=0 で矢印キー。端まで行ったかを JS が `data-at` に書いて、
  端だけ霧をかける（まだ先があると分かる）。1枚の幅は size プリセット
  （card / wide / video / pill）。次の1枚がちょっと覗く幅にしとる。
- `src/components/Reveal.astro` + global.css — 「ふわっと湧く／横から入る」演出。
  `data-reveal="up|left|right"` と `data-reveal-stagger`（子を1枚ずつ 70ms ずらす）。
  IntersectionObserver 1つ・出したら監視を外す。
  reduced-motion / IO 無し / 印刷 では伏せずそのまま出す。さらに保険として
  読み込み 4 秒後、まだ伏せたままで画面に届いとる要素は問答無用で出す
  （演出が一度も動かんより、静かに出とる方がよか）。

### Changed
- Apps: 縦 9:16 の紹介動画を縦積み（1本で 1280px 相当）→ **横に流す動画棚**へ。
  夜の水彩ループも動画棚に合流させて「動画は動画で1か所」に。
- Radio: チャンネル4枚の縦並び → 横の棚。
- Music: 作品8件の grid → 横の棚（件数を右肩に出す）。気分で絞ると先頭へ戻る。
- Social: **SNS 8件をぜんぶ画像つきカード1本の棚に統合**。
  「その他の航路」に落としとった X / Instagram / TikTok / SUZURI も
  note / Bluesky / GitHub / 公式LINE と同じ扱いに上げた（横に流すなら
  格下げして隠す理由が無い）。棚の並びは order で note→Bluesky→GitHub→
  LINE→X→Instagram→TikTok→SUZURI。Litlink は見出し下のピルのまま。
  `tier: more` の受け皿は残しとる＝リンクが増えすぎた時の逃がし先。
- Art（水彩の航海記録）: 自前の横スクロールをやめて HScroll に統合。
- 見出し・Featured・About・Contact に出現演出（Featured は本文が左から、
  動画が右から入る。About は絵が左・文が右）。
- 使われんようになった `.feature` レイアウト CSS を global.css から削除。

### 地雷メモ
- IntersectionObserver も setTimeout も、**非表示のタブ／ペインでは止まる**。
  「演出が効かん」時はまず画面が見えとるかを疑う（ここで一度ハマった）。

## 2026-09-22 — 航海をもう一段ふかく（日誌スタンプ・潮・霧）
前の「一隻の船」化の続き。演出は増やさず、深さを足した。

### Added
- **航海日誌スタンプ**: 寄った港を localStorage(`bcnofne_logbook`) に憶えて、
  航路の点と AYN ナビのスタンプが灯る。全部回ると AYN が一度だけ労う。
  VoyageRail が `bcnofne:voyage` (CustomEvent) を投げ、AynNavigator が拾う
  ＝共有モジュールを持たん疎結合。localStorage が死んどっても落とさん。
- **時刻連動の海(tide)**: 22〜6時は `<html data-tide="night">`。紙の白を少しだけ
  青へ寄せて、背景の霧も青紫に沈む。ダークモードにはせん（本文のコントラストを守る）。
  BaseLayout の head で決めるけんちらつかん。1分ごとに VoyageRail が見直す。
- **港ごとの霧(depth/fog)**: 沖へ出るほど背景がうっすら霞む。VoyageRail が
  港が変わった時だけ `<html data-depth="0..5">` を書き換え、CSS が 1.6s かけて
  霧レイヤーの opacity だけ動かす（合成のみ・再レイアウトせん）。
- **AYN に直接聞く窓口の口**（※2026-09-22 マスター判断で【見送り】・空のまま）:
  公開サイトから家の Jarvis へ口を開けると、プロンプトインジェクションと
  「誰でも無限に叩ける＝LLM コストが全部こっち持ち」の2つが避けられん、が理由。
  口だけ残しとる: `AynNavigator.astro` の `ASK_ENDPOINT` に
  bcnofne-edge のオリジンを入れると、パネルに入力欄が生えて `POST /ask {q}` →
  `{answer}` を吹き出しに出す。**空のあいだは入力欄ごと出さん**（いまは空）。
  家の Jarvis を直で公開せず、必ず Worker を挟む前提で書いとる。
- `.claude/launch.json` に `bcnofne-hub-preview`（`astro preview` :4332）。
  dev サーバーが別セッションに掴まれとる時に、**ビルド成果物で**確認するため。

### 地雷メモ
- `--fog: calc(var(--depth) / 5)` のような**入れ子の var を opacity に渡すと無効値**に
  なって `opacity:1` に落ちる＝霧が全開になる。各段に素の数値を直書きすること。
- dev サーバーが別セッションの古いモジュールを配っとることがある。
  スタイルだけ効かん時は `npm run build` → `astro preview` で確かめる。

## 2026-09-22 — サイトを「一隻の船」にする（航海体験化）
既存の水彩・夜の海・AYN・青〜紫〜ピンクはそのまま。UI 側を航海に寄せた。

### Added
- `src/lib/voyage.ts` — 寄港地マップの正本（PORT / APPS / RADIO / MUSIC / SOCIAL / AYN）。
  航路レール・到着演出・AYN ナビの3つがここを見る。港を増やす時はここ＋Section の id。
- `src/components/VoyageRail.astro` — 画面端の細い航路。PC(>=1240px)は左端の縦航路に
  寄港地の点＋小さな船が航跡を引いて進む／狭い画面は最上部 2px の航跡線＋到着時だけ
  左上に港名が一瞬出る。scroll は rAF で間引き、現在地と到着演出は
  IntersectionObserver 1つで兼用（監視を二重に持たん）。
- `src/components/AynNavigator.astro` — 右下の小さな AYN（AYN ● ONLINE）。押すと
  「今日はどこ行くと？」＋行き先一覧。**いまはサイト内ナビだけ**。将来 LLM を繋ぐ用に
  `window.AYN_NAV = { open, close, say, setStatus }` を公開しとる。
  Esc / 外側クリックで閉じる・開いたら先頭にフォーカス。スマホは丸だけ（文字なし）。
- `src/components/Featured.astro` — FEATURED PROJECT 枠（いまは Angleon）。
  出すものは `src/content/apps/*.md` の `featured: true` 1本で決まる＝**差し替えは .md だけ**。
- `src/components/MoodPicker.astro` — 「いま、どんな気分？」で音楽を絞る舵輪。
  眠りたい／夜の航海／朝・ドライブ／集中したい。作品側のタグは music の `moods:`。
  タグ無し＝常設（どの気分でも出る）。集中は Work Radio へ案内。
- `src/components/ScenesStrip.astro` — 水彩の航海記録（Art）。使っとらんかった
  `src/assets/scenes/*.jpg` 8枚を横スクロールの帯に。1枚 15〜31KB に最適化される。
- `src/components/LazyVideos.astro` — 動画の遅延読み込み（見える手前で src を入れ、
  画面外では一時停止）。save-data / reduced-motion では自動再生せず controls を出す。
- Hero に「積荷マニフェスト」（Apps / Radio / Music / Art / AI）。初見の人が3秒で
  何を作っとる場所か分かる行。スマホでは見出しの直下に順番を上げる。
- Section に `harbor` prop ＝ 到着演出（ARRIVING / APPS HARBOR）。`.arrival` の CSS は
  About でも使うけん global.css に置いた。
- BaseLayout の head に `<html class="has-js">` を付ける1行。到着演出を
  「JS がある時だけ伏せる」ためのちらつき防止。

### Changed
- `src/content.config.ts` — apps に `featured` / `hook` / `demo` / `demoPoster` / `extraLinks`、
  music に `moods`、social に `tier`（pinned / primary / more）を追加。全部 default 付き＝
  既存の .md はそのまま通る。
- Apps 港: Angleon を Featured に昇格、扶養メーター・ShiftWake は「Other Apps」に。
- Music 港: MoodPicker を一覧の上に。一覧自体は残す（消しとらん）。
- Social 港: 「航海日誌・リンク」に改名。Litlink をピル、note / Bluesky / GitHub / 公式LINE を
  カード、X / Instagram / TikTok / SUZURI は `<details>`「その他の航路」に畳んだ。
  **リンクは1つも消しとらん**。YouTube は Radio 港への案内ピルを置いた。
- VoyagerCounter と About に Crypto Ocean の注記（＝AI・アプリ・音楽・創作が流れる情報の海。
  暗号資産の専門サイトやなか）を追加。
- ホームの動画4本を `autoplay preload="metadata"` から遅延読み込みへ。
  **初回表示で動画 0 バイト**（以前は約 11MB が即読み込み）。Angleon の 6.5MB を足しても初速は軽い。

### 地雷メモ
- `<script define:vars>` は Astro が hoist せん＝その場で即実行される。下にある DOM を
  触るなら DOMContentLoaded を待つこと（MoodPicker で踏んだ）。
- `hidden` 属性は author style（`display:block` 等）に負ける。`[hidden]{display:none!important}` を明示。
- 航路レールの現在地ラベルは 1240px 未満だと本文にかぶる。だから PC 表示は >=1240px だけ。

## 2026-09-22 — Angleon 需要検証 LP（Prompt231 フェーズ1）
- `src/pages/angleon/index.astro` — `/angleon/`：ヒーロー（無音ツアー動画 540p 20s・LINE CTA）／ミニ体験（`public/angleon/play.html`＝Angleon HTML 版の 3 枚軽量ビルド・275KB・iframe）／なぜ出る／使い道 4／実績（曲 3 曲 9/29）／事前登録（LINE 主・メール任意→bcnofne-edge `/waitlist`、未実装のうちは「準備中」表示）／CTA 計測 beacon（`/angleon/hit`）
- `src/pages/angleon/privacy/index.astro` — 事前登録のプライバシーポリシー
- `public/og/og-angleon.jpg`・`src/assets/app-angleon-icon.png`・`public/media/angleon_promo.mp4`（6.5MB）＋poster
- `BaseLayout` に `ogImage` prop を追加（ページ別 OGP）


All notable changes to this project.
形式は [Keep a Changelog](https://keepachangelog.com/ja/1.0.0/) を緩く踏襲。

## [0.19.0] - 2026-09-17

### Added
- Prompt166 Phase2: `src/components/Feed.astro` 「最新の航海日誌」を SNS セクション先頭に配線。
  bcnofne-edge `/feed?limit=8`（YouTube×3ch / AI RADIO / note / Bluesky を時系列統合）を
  取得して媒体バッジ＋タイトル＋日付で8件表示。末尾に「RSSで購読する」（`/feed?format=rss`）。
  取得失敗時は枠ごと非表示（CLS配慮）。JS生成の要素にはAstroのスコープ属性が付かんため
  `<style is:global>`＋`.feedwrap` 配下限定で当てとる（地雷）。

## [0.18.0] - 2026-07-19

### Added
- Prompt193 C-2: `src/content/channels/youtube-work-radio.md` を追加。作業用BGM
  チャンネル「AYN Work Radio」（@AYNWorkRadio）への導線カード。Sleep Radio /
  BCNOFNe Radio と並ぶ（order:12）。画像は既存 `assets/sns/art-youtube-work.png`
  を流用。dev server（astro dev）で3チャンネルカードの並びとリンク
  （`https://www.youtube.com/@AYNWorkRadio`）を確認済み。

## [0.17.0] - 2026-07-09

### Added
- Prompt178: 新規ページ `/shortcuts`（AYNにまかせんしゃい — ショートカット集）。
  台帳 `bcnofne-edge/src/shortcuts.json` を正本に、Worker `/shortcuts` API を
  クライアント取得してカード一覧描画（タイトル/説明/カテゴリ/安全バッジ/QR/使用回数）。
  取得失敗時はカードを出さずCLSを避け、案内文のみ表示。
- `scripts/gen_shortcut_qr.py` + `scripts/make_qr.py`: 台帳から `public/qr/<slug>.png` を一括生成。
  QRの中身は `go.bcnofne.com/<slug>`（計測を通すためiCloud直リンクにしない）。`ocr` のQRを同梱。

## [0.16.0] - 2026-07-07

### Added
- 「つくったアプリ」に新アプリ **ShiftWake（シフト自動アラーム / iOS）** のカードを追加。
  App Store: /jp/app/id6785128543・基本無料・icon=app-shiftwake-icon.png・order 20。
- ShiftWake の縦型プロモ動画を Apps セクションに追加（`media/shiftwake_promo.mp4` 720x1280/約3.6MB・
  poster=shiftwake_promo_poster.jpg）。プロモ動画枠を複数本対応（縦積み＋3px区切り）に。

## [0.15.0] - 2026-07-03

### Added
- 「聴く・眠る」に新チャンネル **BCNOFNe Radio（@BCNOFNeRadio）** のカードを追加。
  アイコンはYouTubeアバターから取得(art-bcnofne-radio.png)。order 15(Sleep Radioの次)。

## [0.14.0] - 2026-07-03

### Added
- Prompt166 Phase3: お問い合わせフォーム(Contact.astro)を index に配線・公開。
  送信先=bcnofne-edge /contact(→Discord ops通知)、honeypotでbot対策。
- Prompt166 Phase2: 動的OGPカードをビルド時生成(satori→sharp)。/og/<slug>.png を静的出力。
  手書きフォント(Yomogi/Yusei Magic)＋AYN円形ポートレート。default/apps/listen/music/sns の5枚。
  Cloudflare Workerのフォント上限を回避するためビルド時(Node)生成。

### Changed
- OGP既定画像を軽量化: 水彩1枚 og-default.png(1.5MB) → og-default.jpg(約200KB, JPEG q85)。
  一部SNSの画像サイズ上限/表示遅延に配慮。SEO.astro の既定を .jpg に変更。

## [0.13.0] - 2026-07-03

### Changed
- サイトフォントを手書き風に変更: 本文=Yomogi(ゆる丸手書き) / 見出し=Yusei Magic(マーカー風)。
  Google Fonts。単一ウェイトのため見出しは font-weight 400 に調整(擬似ボールド回避)。

## [0.12.0] - 2026-07-03

### Added
- Prompt166 Phase1 サイト表示: 「聴く・眠る」に最新YouTube動画(/latest)の1行リンク(LatestVideo)、
  カウンターを国別あいさつ対応(/greeting)＝日本語/英語で文面切替。
- Prompt166 Phase4: ブランド短縮リンク go.bcnofne.com/<slug>（Cloudflare Workers
  カスタムドメイン + SLUGS map、未知slugはトップへ302）。yt/x/note/github/app/radio 等を定義。

## [0.11.0] - 2026-07-03

### Changed
- 航海者カウンターのバックエンドを bcnofne-voyager → 統合Worker bcnofne-edge の
  `/counter` に切替（Prompt166 Phase1）。同一IP12h重複抑制はサーバ側でも実施。
- 旧 bcnofne-voyager Worker は削除（bcnofne-edge に統合）。

## [0.10.0] - 2026-07-03

### Added
- 訪問者カウンター「きみは N 人目の航海者ばい」を Hero 直後に追加(VoyagerCounter.astro)。
  - バックエンド: Cloudflare Worker `bcnofne-voyager` + KV(初訪問だけ番号を払い出し)。
    エンドポイント https://bcnofne-voyager.aynbcnofne.workers.dev。コード=~/bcnofne/bcnofne-counter。
  - 初訪問はカウントアップ演出+紫グロー、2回目以降はlocalStorageの自分の番号を表示。
  - API不通時は番号を出さず挨拶だけにフォールバック(CLSゼロ・高さ固定)。
  - 絵文字ルールに配慮し錨はSVG。CORSはbcnofne.com/localhostのみ許可。

## [0.9.2] - 2026-07-03

### Changed
- 「朝へ、きみを乗せて。」のリンクをSpotify直リンク→HyperFollow(nHzSSjhrGud)に差し替え
  （マスター提供・実在確認済み）。全アルバムカードがHyperFollowで統一。

### Fixed
- HTTPS化完了。GitHub Pagesの証明書発行が1時間以上stuck(https_certificate=null)だったため、
  カスタムドメインを一旦外して再設定→authorization_pending→approved。Enforce HTTPS ON。
  https://bcnofne.com が有効に。

## [0.9.1] - 2026-07-03

### Added
- 抜けていたアルバム「朝へ、きみを乗せて。」(おでかけEP 3枚目)のカードを追加。
  Spotifyディスコグラフィで配信済みを確認(6枚全部そろった)。
  リンクはSpotifyアルバム(3uO5Vqtv0Lr2xuielmgICM)を使用。※HyperFollowリンクが
  ローカル未記録のため。判明したら他カード同様HyperFollowへ差し替え可。

## [0.9.0] - 2026-07-03

### Added
- Appsセクション(扶養メーターの隣)に扶養メーターの縦型プロモ動画を埋め込み。
  - ソース: ayn-promo-video の out/fuyo_meter_9x16.mp4(1080x1920/34s/24MB)を
    Web用に 720x1280・CRF28・faststart 再エンコード → public/media/fuyo_promo.mp4(3.99MB)。
  - ポスター画像(webp 60KB)付き。autoplay muted loop playsinline controls preload=metadata。
    音声はナレ入りのためミュート自動再生、コントロールで音声ON可。
  - 従来の朝シーン(ayn-morning)は撤去。

## [0.8.0] - 2026-07-03

### Added
- マスター描き下ろしのロゴ入りAYNアート5枚を各カードに採用:
  TikTok / Instagram / X / Litlink（SNSカードの夜シーンを差し替え）、
  AI RADIO（Apple Podcasts）カードにAI RADIOバナーアート（ずんだもん入り）。
  → SNS系カードは全てサービス専用の描き下ろしで統一。

## [0.7.0] - 2026-07-03

### Added
- 音楽配信セクションを全アルバム表示に拡張（5枚・新しい順）:
  灯りの霧航(最新・M49paRV8QZE) / 海の灯りの子守唄 / 夜凪ノ子守唄 /
  きょうも、しゅっぱつ。 / 明日へ向かうコンパス。全カードにジャケット画像(600px webp)。
  HyperFollowリンクは全件WebFetchで実在確認済み。
- コンパスのジャケットは公式HyperFollowから取得（マスター承認済み）。
  他はPhotosの配信時取込分＋マスター提供EPアートを使用。

### Changed
- 旧「最新アルバム」カード(hyperfollow-latest.md)を廃止し、アルバム別カードに分割。
- Spotifyアーティストカードは画像なしの導線として最後尾に移動。

## [0.6.1] - 2026-07-03

### Changed
- 背景コラージュをもっと見せる調整（マスター指示）: 白ベール 62-72%→46-56%、
  Hero紺グラデ 58-72%→42-58%。可読性はPC/実画面で確認。

## [0.6.0] - 2026-07-03

### Changed
- コラージュ背景をHero限定からページ全体に拡張（CollageBackdrop.astro 新設）。
  - 固定(fixed)最背面レイヤーに18枚を散らし、スクロール中ずっと「机の上の写真」が
    背後に見える構成。座標は直書き配列で管理。
  - 白ベール(62〜72%)で全ページの可読性を確保。Heroは半透明紺グラデ(55〜72%)に変更し
    写真が透けるように。セクションの帯背景も半透明化。
  - 全画面backdrop-filterは重いので不使用（不透明度のみ）。すりガラスはHeroパネルと
    カードなど小面積に限定。
  - モバイル11枚・回転緩和・横スクロール無し検証済み。Hero専用コラージュは廃止。

## [0.5.0] - 2026-07-03

### Added
- Heroトップ背景を「YouTube動画制作アセットを斜めに散りばめたコラージュ」に刷新。
  - 素材: ayn-sleep-radio の動画用メインビジュアル20枚（現行10+直近アーカイブ10、
    HDD assets_images 由来）を幅560px webp化（計451KB、ファーストビュー予算内）。
  - 配置: 固定シード生成の座標を COLLAGE 配列に直書き（再シャッフル無し・微調整可）。
    ランダム回転±18°・大中小ミックス・白フチ+影の「プリント写真」風。
  - 読みやすさ: 水彩系グラデスクリム(55〜72%)+blur、本文はすりガラスパネルで
    コントラスト確保。z-index階層(コラージュ0/スクリム1/本文2)+isolation。
  - モバイル: 12枚に減量・回転55%に緩和・overflow hiddenで横スクロール無し。
  - a11y/性能: aria-hidden・alt空・lazyload・CLSゼロ(絶対配置+寸法指定)。

## [0.4.0] - 2026-07-03

### Added
- マスター描き下ろしの SNSロゴ入りAYN水彩アートをカードに採用:
  YouTube / LINE / Bluesky / SUZURI（差し替え）、note / GitHub（カード新規追加）。
- OGP画像を「Crypto Ark: BCNOFNe」横長バナーに差し替え（1200×630）。
- favicon を船×月の丸エンブレムに差し替え（favicon.png 192px、apple-touch-icon 180px）。
- Card サムネイルの縦横比を画像から自動判定（正方形アートは切り抜かず全体表示）。

### Changed
- v0.3.0 の夜シーンサムネイルは全カードから一旦撤去（別用途で後日指示予定、
  `src/assets/scenes/` に温存）。

## [0.3.0] - 2026-07-03

### Added
- 全カードに横長サムネイル画像（`image` frontmatter）を追加。マスター提供の
  夜の水彩AYNシーン10枚＋「灯りの霧航」EPジャケを channels / music / social の
  11カードに割り当て（iCloud写真経由で受領、`src/assets/scenes/`）。
- Card コンポーネントに 16:9 サムネイル表示（hoverでゆっくりズーム）。
- スキーマ全コレクションに `image` フィールド（任意）を追加。

## [0.2.0] - 2026-07-03

### Added
- 各セクション見出しに丸いAYN表情アイコンを追加（Apps=ok / 聴く・眠る=night /
  Music=excited / SNS=smile。BaitoPayApp のAYN表情立ち絵を流用）。
- 大きな水彩シーンをセクションに配置: Apps=朝の「Welcome aboard」、
  聴く・眠る=夜の「おやすみー！」。カード＋シーンの横並びレイアウト（`.feature`）。
- Section コンポーネントに `avatar` prop、global.css に `.feature` 応答レイアウトを追加。

### Changed
- テキスト主体だったカード群に水彩ビジュアルを添え、AYNの世界観を前面に。

## [0.1.0] - 2026-07-03

### Added
- Astro による BCNOFNe 公式ハブサイトの初版をスキャフォールド（Prompt165）。
- Content Collections（`apps` / `channels` / `music` / `social`）で
  「Markdown1枚追加＝カード1枚追加」の構造を実装。
- セクション: Hero / Apps / 聴く・眠る(YouTube・AI RADIO) / Music / SNS / About AYN / Footer。
- 初期コンテンツ:
  - Apps: 扶養メーター（App Store id6781950133・無料）
  - Channels: AYN Sleep Radio(YouTube) / AI RADIO(Apple Podcasts)
  - Music: 最新アルバム HyperFollow / Spotify アーティスト
  - Social: Litlink / X / TikTok / Instagram / Bluesky / LINE / SUZURI
- 水彩×航海テーマの配色・タイポグラフィ（`src/styles/global.css`）。
- AYN水彩ビジュアル（KeyVisual/Profile）を `src/assets/` に取り込み、Astro Image で最適化。
- SEO: title/description/OGP/Twitter Card、JSON-LD（Organization/Person/WebSite）、
  `@astrojs/sitemap`、`robots.txt`、favicon(SVG)、OGP画像(1200×630)。
- GitHub Pages 自動デプロイ（`.github/workflows/deploy.yml`）。
- ドキュメント: README（更新手順・早見表・デプロイ手順）、docs/ADD_CONTENT.md。
- 独自ドメイン **bcnofne.com** で公開する構成に確定（`astro.config.mjs`
  `site=https://bcnofne.com` / `base=/`、`public/CNAME`）。`SITE_URL`/`BASE_PATH`
  環境変数で GitHub PagesプロジェクトURLや他ホストにも切替可能。

### Fixed
- 扶養メーターのApp Store URLを `apps.apple.com/jp/app/id6781950133` に修正
  （国コード無しの `/app/id...` は404になるため）。App公開・無料・Financeを実機確認。

### Verified
- 全外部リンクの生存を確認: 扶養メーター / AI RADIO(Podcast) / HyperFollow(海の灯りの子守唄)
  / Spotify(BCNOFNe〜ボクのフネ〜) / Litlink / YouTube。

### Notes
- レスポンシブ（モバイル最優先）・アクセシビリティ（skip link / alt / focus-visible /
  prefers-reduced-motion）対応。
- ローカルで `npm run build` 成功・プレビュー表示確認済み。
- 2026-07-03 公開作業: リポ `Aynyan2828/bcnofne-hub` 作成・push、GitHub Pages 有効化
  （Source=GitHub Actions）、カスタムドメイン `bcnofne.com` 設定、デプロイ成功。
- 未実施: DNS設定（マスター作業。A/AAAA/CNAMEレコード）→ 反映後に Enforce HTTPS。

## 2026-09-17 — Hero に「動く AYN」

- Hero のキービジュアルを ayn-jarvis のリグ(パーツ WebP 7 枚 + rig.json + rig.js、計 216KB)に置き換え。
  まばたき・呼吸・髪揺れ、タップで一言喋る(吹き出し＋口パク)。JS 無効/`prefers-reduced-motion`/読み込み失敗時は従来の静止画。
- 素材の更新: `~/bcnofne/ayn-jarvis` で `scripts/build_rig.py --size 640 --format webp --no-psd --out ~/bcnofne/bcnofne-hub/public/ayn-rig`
  ＋ `cp hud/rig.js public/ayn-rig/`。
- 2026-11-14 海図帳：構図・光・天気の棚を検品の指摘で直した（レンズの番号の呼び方・数えん棚の断り・CP-11 の言い回し・CP-08 に胸元の防止文）
- 2026-11-15 海図帳：数える仕組みの説明文を、言い切らないふつうのサイトの書き方に差し替え（Cloudflare Web Analytics と Cloudflare のプライバシーポリシーを明記・マスター OK 09:56）
