/**
 * 航路（Voyage）の寄港地マップ — サイト全体で1か所だけの正本。
 *
 * ここを直せば
 *   - 画面端の航路レール（VoyageRail.astro）
 *   - 到着演出（Section.astro の data-harbor）
 *   - AYN ナビゲーション（AynNavigator.astro）
 * がまとめて追従する。港を増やす時は STATIONS に1行足して、
 * index.astro の Section に同じ id を付けるだけばい。
 */
export interface Station {
  /** セクションの id（= アンカー）。既存URL（#about 等）は変えない。 */
  id: string;
  /** 航路レールに出す短い英字ラベル */
  code: string;
  /** 到着時に一瞬出る港の名前 */
  harbor: string;
  /** AYN ナビに出す日本語の行き先名 */
  label: string;
  /** AYN ナビの一言 */
  note: string;
  /** 港の入口と「航海」タブに出す港名（英語ページは英語） */
  name?: string;
  /** 「航海」タブの海図での場所（左上 0,0 〜 右下 1,1）と、起き上がる絵（voyageSea.ts の SYMBOLS） */
  sea?: { x: number; y: number; symbol: string };
}

export const STATIONS: Station[] = [
  { id: 'top', code: 'PORT', harbor: 'HOME PORT', label: '出航前の港へもどる', note: 'いちばん上ばい' },
  { id: 'apps', code: 'APPS', harbor: 'APPS HARBOR', label: 'アプリを見る', note: 'iPhone アプリ',
    name: 'アプリの港', sea: { x: 0.27, y: 0.31, symbol: 'phone' } },
  { id: 'listen', code: 'RADIO', harbor: 'RADIO HARBOR', label: '眠る・作業する', note: '睡眠BGM／作業BGM／ラジオ',
    name: '聴く港', sea: { x: 0.73, y: 0.31, symbol: 'radio' } },
  { id: 'music', code: 'MUSIC', harbor: 'MUSIC HARBOR', label: '音楽を聴く', note: '気分から選べるばい',
    name: '音の港', sea: { x: 0.36, y: 0.68, symbol: 'guitar' } },
  { id: 'sns', code: 'SOCIAL', harbor: 'SIGNAL HARBOR', label: '航海日誌を見る', note: 'SNS・note の更新',
    name: '便りの港', sea: { x: 0.64, y: 0.68, symbol: 'signal' } },
  { id: 'engine', code: 'ENGINE', harbor: 'ENGINE ROOM', label: '機関室をのぞく', note: 'AYN の機関日誌',
    name: 'フネの心臓部', sea: { x: 0.89, y: 0.62, symbol: 'engine' } },
  { id: 'about', code: 'AYN', harbor: "AYN'S HARBOR", label: 'ぼくのことを知る', note: '機関士AI AYN と水彩の世界',
    name: 'ぼくの港', sea: { x: 0.11, y: 0.62, symbol: 'helm' } },
];

/**
 * 英語ページ（/en）の航路。日本語版と同じ作りで、港の並びだけ外国の人向け
 * （言葉の要らん BGM が先・英語のニュースレターが主役・機関日誌は日本語だけやけん無し）。
 * id は /en の Section の id と揃える。
 */
export const STATIONS_EN: Station[] = [
  { id: 'top', code: 'PORT', harbor: 'HOME PORT', label: 'Back to the home port', note: 'The top of the page' },
  { id: 'listen', code: 'RADIO', harbor: 'RADIO HARBOR', label: 'Sleep & focus music', note: 'Free BGM on YouTube',
    name: 'Sleep & Focus', sea: { x: 0.73, y: 0.31, symbol: 'radio' } },
  { id: 'music', code: 'MUSIC', harbor: 'MUSIC HARBOR', label: 'Listen to the songs', note: 'Original English songs',
    name: 'Music', sea: { x: 0.38, y: 0.69, symbol: 'guitar' } },
  { id: 'log', code: 'LOG', harbor: "SHIP'S LOG", label: "Read the Ship's Log", note: 'Weekly build log in English',
    name: 'Ship’s Log', sea: { x: 0.7, y: 0.67, symbol: 'signal' } },
  { id: 'apps', code: 'APPS', harbor: 'APPS HARBOR', label: 'See the apps', note: 'Small iOS apps',
    name: 'Apps', sea: { x: 0.27, y: 0.31, symbol: 'phone' } },
  { id: 'about', code: 'AYN', harbor: "AYN'S HARBOR", label: 'Meet AYN', note: 'The engineer and her ship',
    name: 'Meet AYN', sea: { x: 0.11, y: 0.62, symbol: 'helm' } },
];

export const stationsFor = (lang: 'ja' | 'en' = 'ja'): Station[] => (lang === 'en' ? STATIONS_EN : STATIONS);
