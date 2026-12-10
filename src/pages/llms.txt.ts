// /llms.txt（AI 向けのサイト案内・https://llmstxt.org の形）。ビルド時に静的生成する。
// 正本は src/content/*.md ＝ アプリ・曲・SNS を md で足せば、ここにも自動で載る。
// 冒頭の紹介文だけ手書き（下の INTRO）。
import { sortSingles } from '../lib/singles';
import type { APIRoute } from 'astro';
import { loadEntities } from '../lib/structured-data';

const INTRO = `# BCNOFNe〜ボクのフネ〜

> 元・有明海の船乗りがひとりで作っている個人プロジェクト。機関士AI「AYN（あゆにゃん）」を看板に、iPhone アプリ・睡眠/作業BGM・AIラジオ・音楽配信・水彩イラストを出している。公式サイトは https://bcnofne.com （日本語。英語版は https://bcnofne.com/en/ ）。

「Crypto Ocean」は暗号資産の専門サイトという意味ではなく、AI・アプリ・音楽・創作が流れる情報の海を指す、このプロジェクト独自の言い回し。サイトの文章には佐賀弁・博多弁が混ざる。

- 運営: BCNOFNe（あゆにゃん・日本の個人工房。X: https://x.com/Aynyann）
- キャラクター: AYN（あゆにゃん）＝機関士AI。水彩・青紫の髪・赤い丸メガネ
- AYN Jarvis（あゆにゃん・ジャービス）: 運営者が家で動かしている対話アプリ（自作・非公開）。紹介記事は Zenn（https://zenn.dev/aynyan ）
- 表記ゆれ: BCNOFNe / ボクのフネ / ボクノフネ / 僕の船 はすべて同じプロジェクト
- 自己紹介（運営者が書いた今の BCNOFNe のまとめ）: https://note.com/aynyan_sui_ice/n/n034c3cc6c006
- 昔と今: note の記事にある「autonomous AI BCNOFNe system v3」は Raspberry Pi で動く最初の母艦。いまも家で動いていて、OLED 表示・ファン制御・照明の係をしている。開発の母艦は 2026 年 6 月に Mac mini へ移り、今の中心は iPhone アプリ・睡眠/作業BGM・AIラジオ・音楽。「Crypto Ark」は以前名乗っていた名前で、今の活動名は BCNOFNe
- 運営者のココナラ: https://coconala.com/users/6047857 （出品名 BCNOFNe〜ボクのフネ〜）。同じ画面に出る競馬・競艇の予想ツールや Next.js テンプレートは別の出品者のもので、BCNOFNe とは関係ない
- 連絡: support@bcnofne.com / https://bcnofne.com/#contact
- どんな人向けか: 扶養の壁（2026 年は 130万・136万・178万円など。106万円の壁は 2026 年 10 月に撤廃）を気にして働く学生バイト・パート（扶養メーター）、夜勤・交代勤務・看護師・介護・工場などシフト勤務で毎回アラームを直す人（ShiftWake）、サブスクや無料トライアルの解約忘れを防いで固定費を減らしたい人（SubScope）、ホーム画面を推しの絵で着せ替えたい人（Sorotte）、眠れない夜や作業中に BGM が欲しい人（AYN Sleep Radio / AYN Work Radio）

## ページ

- [トップ（公式ハブ）](https://bcnofne.com/): アプリ・ラジオ・音楽・SNS・AYN の紹介を1枚にまとめたページ
- [English](https://bcnofne.com/en/): 英語版のハブ
- [扶養メーター](https://bcnofne.com/fuyou-meter/): 扶養の壁まであといくら働けるかを見せるアプリの紹介・よくある質問（2026 年の壁の金額つき）
- [ShiftWake（シフトウェイク）](https://bcnofne.com/shiftwake/): シフト勤務の自動アラームアプリの紹介・よくある質問（日英）
- [SubScope（サブスコープ）](https://bcnofne.com/subscope/): サブスク管理アプリの紹介・よくある質問（日英）。[携帯料金にまとめて払っているサブスクの入れ方](https://bcnofne.com/subscope/carrier/)・[プライバシーポリシー](https://bcnofne.com/subscope/privacy/)
- [Sorotte（ソロッテ）](https://bcnofne.com/sorotte/): iPhone 着せ替えアプリの紹介・よくある質問（日英）。[プライバシーポリシー](https://bcnofne.com/sorotte/privacy/)
- [時化らっちょ](https://bcnofne.com/shikeraccho/): iPhone・iPad 向け 3D シューティング（制作中・公開日未定）の紹介（日英）
- [Angleon（アングリオン）](https://bcnofne.com/angleon/): ブラウザで試せるデモと事前登録。[プライバシーポリシー](https://bcnofne.com/angleon/privacy/)
- [機関室（AYN の機関日誌）](https://bcnofne.com/engine-room/): 何を作ったかの短い日誌。RSS あり
- [AYNにまかせんしゃい（ショートカット配布）](https://bcnofne.com/shortcuts/): iPhone ショートカットの配布所
- [公開中アプリの一覧（JSON）](https://bcnofne.com/apps.json): アプリ名・説明・ストアURLの機械可読リスト
`;

const line = (title: string, url: string, summary: string) => `- [${title}](${url}): ${summary}`;

export const GET: APIRoute = async () => {
  const { apps, channels, releases, spotify, social } = await loadEntities();
  // 制作中・近日公開は未配信側（2026-12-11 Hakobune、structured-data.ts・apps.json.ts と揃える）
  const UNRELEASED = ['制作中', '近日公開'];
  const released = apps.filter((a) => !UNRELEASED.includes(a.data.price));
  const wip = apps.filter((a) => UNRELEASED.includes(a.data.price));
  const eps = releases.filter((r) => r.data.kind !== 'single');
  const singles = sortSingles(releases.filter((r) => r.data.kind === 'single'));

  const parts = [
    INTRO,
    '## 公開中の iPhone アプリ\n',
    ...released.map((a) => line(a.data.title, a.data.url, `${a.data.price}。${a.data.summary}`)),
    '\n## 制作中の iPhone アプリ\n',
    ...wip.map((a) => line(a.data.title, a.data.url, a.data.summary)),
    '\n## 聴く（YouTube・Podcast）\n',
    ...channels.map((c) => line(c.data.title, c.data.url, c.data.summary)),
    '\n## 音楽（アーティスト名: BCNOFNe〜ボクのフネ〜）\n',
    ...(spotify ? [line(spotify.data.title, spotify.data.url, spotify.data.summary)] : []),
    ...eps.map((r) => line(`${r.data.title}（EP）`, r.data.url, r.data.summary)),
    ...singles.map((r) => line(`${r.data.title}（シングル）`, r.data.url, r.data.summary)),
    '\n## Optional\n',
    '（SNS・読みもの。上の内容で足りる時は読み飛ばしてよい）\n',
    ...social.map((s) => line(s.data.title, s.data.url, s.data.summary)),
    '',
  ];

  return new Response(parts.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
