import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// 共通のカードフィールド。新コンテンツ＝Markdown1枚追加でカードが増える。
const cardBase = {
  title: z.string(),
  summary: z.string(),
  url: z.string().url(),
  category: z.string().optional(),
  order: z.number().default(100),
  status: z.enum(['active', 'draft', 'hidden']).default('active'),
  cta: z.string().optional(), // ボタン文言（未指定なら既定文言）
  // /apps.json 用。アプリ側 BCNOFNeLinksView(currentAppID:) と突き合わせる識別子。
  appId: z.string().optional(),
  // /apps.json 用の短い一言（未指定なら summary を使う）。
  tagline: z.string().optional(),
  taglineEn: z.string().optional(),
  // 「航海」タブの専用の港（任意）。書いたカードだけ、大きい目印つきで海に単独で立つ（今は Hakobune だけ）。
  // ふつうのカードは書かんでよか＝APPS HARBOR などの港の棚に自動で並ぶ（港の場所は src/lib/voyage.ts）。
  harbor: z
    .object({
      x: z.number().min(0.08).max(0.92), // 海図の左=0 〜 右=1
      y: z.number().min(0.12).max(0.85), // 海図の上=0 〜 下=1
      symbol: z.enum(['lighthouse']).default('lighthouse'), // 起き上がる紙の絵（src/lib/voyageSea.ts の SYMBOLS）
    })
    .optional(),
};

// アプリ：アイコン画像つき
const apps = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/apps' }),
  schema: ({ image }) =>
    z.object({
      ...cardBase,
      // 値段の表記は決まった言葉だけ。書き忘れ・ほかの言葉は組む時に止まる（2026-12-31）。
      // 旧：z.string().default('無料') 〜2026-12-31。課金のあるアプリが「無料」と出る間違いが 2 回あった（扶養メーター・SubScope）。
      price: z.enum(['基本無料', '制作中', '近日公開'], {
        errorMap: () => ({ message: 'price は「基本無料」「制作中」「近日公開」のどれか。アプリ内課金があるアプリは「基本無料」（「無料」とは書かん）' }),
      }),
      platform: z.string().default('iOS'),
      icon: image().optional(),
      image: image().optional(), // カード上部のサムネイル（横長推奨）
      // ── Featured Project（Apps 港の主役）────────────────────────────
      // featured: true にした物が大きな FEATURED PROJECT 枠に出る（2026-12-11 から複数可、order 順）。
      // 主役を差し替えたい時は、古い方の featured を消して新しい方に true を付けるだけ。
      featured: z.boolean().default(false),
      // 主役枠の2〜3行キャッチ（改行で分ける）。未指定なら summary を使う。
      hook: z.string().optional(),
      // 主役枠のデモ動画（public/ 配下の絶対パス。例: /media/angleon_promo.mp4）
      demo: z.string().optional(),
      demoPoster: z.string().optional(),
      // 主役枠に置く YouTube ショートの動画 ID と表紙の絵（あれば demo より先に出す）
      youtube: z.string().optional(),
      youtubePoster: image().optional(),
      // 動画の題・表紙の説明・再生ボタンを下寄せ（2026-12-18 Hakobune）
      youtubeTitle: z.string().optional(),
      youtubeAlt: z.string().optional(),
      youtubePlayLow: z.boolean().optional(),
      // 主役枠の追加ボタン（デモ・制作記録・事前登録など）
      extraLinks: z
        .array(z.object({ label: z.string(), url: z.string() }))
        .default([]),
    }),
});

// チャンネル（YouTube / AI RADIO）
const channels = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/channels' }),
  schema: ({ image }) =>
    z.object({
      ...cardBase,
      handle: z.string().optional(),
      image: image().optional(),
    }),
});

// 音楽配信（各DSP）
const music = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/music' }),
  schema: ({ image }) =>
    z.object({
      ...cardBase,
      service: z.string().optional(),
      image: image().optional(),
      // 音楽の種類。カードを並べる棚を分けるのに使う。
      //   ep     … EP・アルバム（既定）。Spotify のアーティストページもここ
      //   single … 単曲リリース。EP と混ざると EP が埋もれるので別の棚に出す
      // 既存の .md は kind を書いとらんので全部 ep 扱い（表示は変わらん）。
      kind: z.enum(['ep', 'single']).default('ep'),
      // シングル棚の並び（2026-11-01）。並べ方は src/lib/singles.ts。
      //   pinned: true … 棚のいちばん左に固定（今は「6弦と僕の船」）
      //   released     … 配信日。書いた曲は「固定曲」と「書いとらん既存曲」の間に新しい順で入る
      //                  ＝新曲は md に released を書いて足すだけで、order を考えんでよか
      pinned: z.boolean().default(false),
      released: z.coerce.date().optional(),
      // 歌の言語（2026-11-01）。英語ページ /en/ のシングル棚には en の曲だけ出す。
      // 日本語ページには ja も en も全部出る。書かんかったら ja。
      lang: z.enum(['ja', 'en']).default('ja'),
      // 英語ページで出す紹介文（未指定なら summary を使う）
      summaryEn: z.string().optional(),
      // 「今どんな気分？」で絞り込むためのタグ。
      // 未指定（空）＝どの気分でも出る常設カード（Spotify のような入口）。
      moods: z
        .array(z.enum(['sleep', 'night', 'morning', 'focus']))
        .default([]),
    }),
});

// SNS リンク
const social = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/social' }),
  schema: ({ image }) =>
    z.object({
      ...cardBase,
      handle: z.string().optional(),
      image: image().optional(),
      // 表示の強さ。pinned=見出し横のピル / primary=大きなカード / more=「その他の航路」の中。
      tier: z.enum(['pinned', 'primary', 'more']).default('more'),
    }),
});

// AYN の機関日誌（/engine-room/）。1 日 1 枚 = src/content/worklog/YYYY-MM-DD.md。
// ayn-jarvis が下書き→マスターの「よかよ」でだけ追加される（手で足してもよか）。
// 数字（DL 数・売上・コミット数など）は書かん約束。中身の話だけ。
const worklogSchema = ({ image }: { image: () => any }) =>
    z.object({
      date: z.coerce.date(),
      title: z.string(), // 一行見出し（RSS・トップの航海日誌にはこれが出る）
      projects: z.array(z.string()).default([]), // 許可リストのプロジェクト名タグ
      image: image().optional(),
      imageAlt: z.string().optional(),
      status: z.enum(['active', 'draft', 'hidden']).default('active'),
    });

const worklog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/worklog' }),
  schema: worklogSchema,
});

// 英語版の機関日誌（/en/engine-room/）。日本語版と同じ日付で src/content/worklog-en/YYYY-MM-DD.md。
const worklogEn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/worklog-en' }),
  schema: worklogSchema,
});

export const collections = { apps, channels, music, social, worklog, worklogEn };
