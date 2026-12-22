/**
 * 航海タブの海（three.js）。タブを開いた時にだけ読み込まれる。
 *
 * 版画の海を紙に見立てて斜め上から見る。港のシンボルは紙に刷られて寝とって、
 * 船が桟橋に近づくと折り目からパタンと起き上がる。
 *
 * 操船（キーボードなし）
 *  - マウス：動かした先の海の一点が行き先。船はそこまで進んで止まる。海の外に出たら減速して止まる
 *  - 指：タップ（click）だけ。スワイプはページのスクロールに任せる（touch-action を触らん）
 */
import {
  AmbientLight, BackSide, BoxGeometry, CanvasTexture, Color, CylinderGeometry,
  DirectionalLight, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, PCFSoftShadowMap,
  PerspectiveCamera, Plane, PlaneGeometry, Raycaster, RepeatWrapping, Scene, SRGBColorSpace, Texture,
  TextureLoader, Vector2, Vector3, WebGLRenderer,
} from 'three';
import seaImg from '../assets/voyage/sea.webp';
import planksImg from '../assets/voyage/planks.webp';
import lightImg from '../assets/voyage/light.webp';
import phoneImg from '../assets/voyage/phone.webp';
import radioImg from '../assets/voyage/radio.webp';
import guitarImg from '../assets/voyage/guitar.webp';
import signalImg from '../assets/voyage/signal.webp';
import engineImg from '../assets/voyage/engine.webp';
import helmImg from '../assets/voyage/helm.webp';
import aynLighthouse from '../assets/voyage/ayn_lighthouse.webp';
import aynPhone from '../assets/voyage/ayn_phone.webp';
import aynRadio from '../assets/voyage/ayn_radio.webp';
import aynGuitar from '../assets/voyage/ayn_guitar.webp';
import aynSignal from '../assets/voyage/ayn_signal.webp';
import aynEngine from '../assets/voyage/ayn_engine.webp';
import aynHelm from '../assets/voyage/ayn_helm.webp';
import buoyR from '../assets/voyage/buoy_r.webp';
import buoyB from '../assets/voyage/buoy_b.webp';
import { buildShip, loadShipArt, type ShipArt } from './voyageShip';

/** 港のシンボルと、その横に立つあゆにゃん（ayn）。増やす時はここに足して、src/lib/voyage.ts の sea.symbol で指す */
const SYMBOLS = {
  lighthouse: { img: lightImg, height: 5.2, ayn: aynLighthouse },
  phone: { img: phoneImg, height: 5, ayn: aynPhone },
  radio: { img: radioImg, height: 5, ayn: aynRadio },
  guitar: { img: guitarImg, height: 5, ayn: aynGuitar },
  signal: { img: signalImg, height: 5, ayn: aynSignal },
  engine: { img: engineImg, height: 5, ayn: aynEngine },
  helm: { img: helmImg, height: 5, ayn: aynHelm },
} as const;

export interface SeaPort { id: string; x: number; y: number; symbol: keyof typeof SYMBOLS; label: string; large?: boolean }
export interface SeaOptions {
  canvas: HTMLCanvasElement;
  ports: SeaPort[];
  /** 動きを減らす設定。起き上がりを一瞬で済ませて、波の揺れも止める */
  reduced: () => boolean;
  /** 粒が港に集まりきって、絵が起き上がる瞬間 */
  onRise?: () => void;
  /** シンボルが立ち上がった直後 */
  onArrive: (id: string) => void;
  /** 船の位置（海図の 0〜1）と向き（度。0=右、時計回り） */
  onPose: (x: number, y: number, deg: number) => void;
  /** 画面の外にある港の方向（近い順。角度は画面の上での向き）と、船の画面の上での場所（0〜1） */
  onBearings?: (list: { id: string; angle: number }[], ship: { x: number; y: number }) => void;
  onState?: (s: SeaState) => void;
  /** 前に寄った所から始める（カードのリンクで別のページへ行って、戻るで帰ってきた時）。port はその時着いとった港 */
  from?: { x: number; y: number; h: number; port?: string } | null;
}
export type SeaState = 'sailing' | 'docking' | 'card';

// 海の広さ（海図の縦横比もこれ）
export const SEA_W = 66;
export const SEA_H = 42;
export const START = { x: 0.5, y: 0.56 };
const LARGE = 1.18;        // large: true の港の大きさ

const PITCH = (44 * Math.PI) / 180;
const FOV = 32;
const PRINTED = new Color('#3f6db0'); // 寝とる間の色（海と同じ版で刷った青い絵に見せる）
const UPRIGHT = new Color('#ffffff');
const VMAX = 7.6;         // 船の最高速（単位/秒）
const TURN = 2.8;         // 向き直る速さの上限（rad/秒）
const ENTER = 3.6;        // 桟橋からこの距離に入ったら着港
const LEAVE = 6.6;        // ここまで離れたら「一度出た」扱い
export const GATHER = 0.5; // 着いてから、粒が港に集まりきるまで（秒）
const AYN_H = 4, AYN_X = -2.75; // 港に立つあゆにゃんの背丈と、桟橋からの横の離れ（右は海図の裏に入るけん左）
const PIER = 4.4;         // 桟橋の長さ（港の中心から手前へ）
const PAPER = '#faf0d6';
const INK = '#0c1030';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const damp = (k: number, dt: number) => 1 - Math.exp(-k * dt);

/** 画布に描いた絵をテクスチャにする */
function draw(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  paint(c.getContext('2d')!);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** 版画の彫り跡（先が細る線を並べる） */
function hatch(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, n: number, len: number) {
  g.fillStyle = INK;
  for (let i = 0; i < n; i++) {
    const yy = y + ((i + 0.5) * h) / n;
    const l = len * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.4)));
    g.beginPath();
    g.moveTo(x, yy - h / n / 4); g.lineTo(x + w * l, yy); g.lineTo(x, yy + h / n / 4);
    g.fill();
  }
}

export async function mountSea(o: SeaOptions) {
  const { canvas } = o;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene();
  scene.background = new Color('#141a3e');
  const camera = new PerspectiveCamera(FOV, 1, 1, 120);

  const loader = new TextureLoader();
  const load = async (src: string): Promise<Texture> => {
    const t = await loader.loadAsync(src);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  // 港の札は手書き文字。使う字だけ先に読んでおく（読めんでも端末の字で出す）
  const font = document.fonts
    ? document.fonts.load('64px "Yusei Magic"', o.ports.map((p) => p.label).join('')).catch(() => []) : null;
  const kinds = [...new Set(o.ports.map((p) => p.symbol))];
  let sea: Texture, planks: Texture, red: Texture, blue: Texture, symbols: Texture[], figures: Texture[], shipArt: ShipArt;
  try {
    [sea, planks, red, blue, symbols, figures, shipArt] = await Promise.all([
      load(seaImg.src), load(planksImg.src), load(buoyR.src), load(buoyB.src),
      Promise.all(kinds.map((k) => load(SYMBOLS[k].img.src))),
      Promise.all(kinds.map((k) => load(SYMBOLS[k].ayn.src))),
      loadShipArt(load),
    ]);
    await font;
  } catch (err) {
    renderer.dispose();
    throw err;
  }

  scene.add(new AmbientLight('#dfe8ff', 2.1));
  const sun = new DirectionalLight('#fff0d0', 2.0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 });
  sun.shadow.bias = -0.0015;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  /* ── 紙と海 ── */
  const flat = (w: number, h: number, mat: MeshLambertMaterial | MeshBasicMaterial, y: number) => {
    const me = new Mesh(new PlaneGeometry(w, h), mat);
    me.rotation.x = -Math.PI / 2; me.position.y = y;
    return me;
  };
  // 船が行ける範囲より広く刷っておく（画面の隅に海の切れ目を見せん）
  const PW = SEA_W + 33, PH = SEA_H + 33;
  sea.wrapS = sea.wrapT = RepeatWrapping;
  sea.repeat.set(PW / 11, PH / 11);
  const water = flat(PW, PH, new MeshLambertMaterial({ map: sea }), 0);
  water.receiveShadow = true;
  scene.add(water);

  /* ── 紙の立て札（下端が折り目） ── */
  const plate = (map: Texture, height: number) => {
    const img = map.image as { width: number; height: number };
    const geo = new PlaneGeometry((height * img.width) / img.height, height);
    geo.translate(0, height / 2, 0);
    const me = new Mesh(geo, new MeshLambertMaterial({ map, alphaTest: 0.5, side: DoubleSide }));
    me.castShadow = true;
    return me;
  };
  for (const [map, x, z] of [[red, -5.5, 2.5], [blue, 7.5, -1.5], [red, 23.5, -14], [blue, -24.5, -13], [red, 1.5, 15], [blue, -19, 16.5], [red, 18, 16]] as [Texture, number, number][]) {
    const b = plate(map, 1.5);
    b.position.set(x, 0, z); b.rotation.x = -0.12;
    scene.add(b);
  }

  /* ── 港 ── */
  const wood = planks.clone();
  wood.wrapS = wood.wrapT = RepeatWrapping;
  wood.repeat.set(0.45, 1); wood.needsUpdate = true;
  const ports = o.ports.map((p) => {
    const g = new Group();
    const px = (p.x - 0.5) * SEA_W, pz = (p.y - 0.5) * SEA_H;
    const s = p.large ? LARGE : 1;
    g.position.set(px, 0, pz); g.scale.setScalar(s);
    const map = symbols[kinds.indexOf(p.symbol)];
    const h = SYMBOLS[p.symbol].height;
    // 切り抜いた跡（紙の白）。シンボルが起きると下から見える
    // 紙の立て札 1 枚ぶん：寝とる絵（flap）と、起きた跡の紙の白（hole）
    const popup = (map: Texture, h: number, x: number, y: number, z: number) => {
    const hole = plate(map, h);
    hole.material = new MeshBasicMaterial({
      map, alphaTest: 0.5, side: DoubleSide, color: '#ffffff',
    });
    (hole.material as MeshBasicMaterial).onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight = vec3(0.95, 0.86, 0.66);\n#include <opaque_fragment>');
    };
    hole.castShadow = false;
    hole.rotation.x = -Math.PI / 2; hole.position.set(x, y, z);
    const flap = plate(map, h);
    flap.position.set(x, y + 0.012, z);
    g.add(hole, flap);
    return { flap, up: 0, vel: 0 };
    };
    const sym = popup(map, h, 0, 0.012, 0);
    const ayn = popup(figures[kinds.indexOf(p.symbol)], AYN_H, AYN_X, 0.036, 1.1);

    // 桟橋
    const dark = new MeshBasicMaterial({ color: INK, side: BackSide });
    const deckGeo = new BoxGeometry(1.5, 0.18, PIER);
    const deck = new Mesh(deckGeo, new MeshLambertMaterial({ map: wood }));
    deck.position.set(0, 0.42, PIER / 2 + 0.1);
    deck.castShadow = deck.receiveShadow = true;
    const edge = new Mesh(deckGeo, dark);
    edge.position.copy(deck.position); edge.scale.set(1.08, 1.5, 1.03);
    g.add(edge, deck);
    const postMat = new MeshLambertMaterial({ color: '#e59a22' });
    const postGeo = new CylinderGeometry(0.13, 0.13, 0.95, 10);
    for (const z of [1, 2.5]) for (const s of [-1, 1]) {
      const post = new Mesh(postGeo, postMat);
      post.position.set(0.78 * s, 0.35, z); post.castShadow = true;
      const ring = new Mesh(postGeo, dark);
      ring.position.copy(post.position); ring.scale.set(1.35, 1.06, 1.35);
      g.add(ring, post);
    }
    // 桟橋の先の門札（名前はサイトの港の名前・カードの題名から）
    const gateGeo = new CylinderGeometry(0.1, 0.12, 1.5, 10);
    for (const s of [-1, 1]) {
      const post = new Mesh(gateGeo, postMat);
      post.position.set(1.12 * s, 0.7, PIER - 0.16); post.castShadow = true;
      const ring = new Mesh(gateGeo, dark);
      ring.position.copy(post.position); ring.scale.set(1.4, 1.03, 1.4);
      g.add(ring, post);
    }
    const board = draw(768, 208, (c) => {
      c.fillStyle = INK; c.fillRect(0, 0, 768, 208);
      c.fillStyle = PAPER; c.fillRect(14, 14, 740, 180);
      c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle';
      let size = 132;
      const set = () => { c.font = `${size}px "Yusei Magic", "Hiragino Maru Gothic ProN", sans-serif`; };
      set();
      while (c.measureText(p.label).width > 690 && size > 40) { size -= 4; set(); }
      c.fillText(p.label, 384, 110);
    });
    const sign = new Mesh(new BoxGeometry(3.3, 0.9, 0.08), new MeshLambertMaterial({ map: board }));
    sign.position.set(0, 1.75, PIER - 0.05); sign.rotation.x = -0.3; sign.castShadow = true;
    g.add(sign);
    scene.add(g);
    return { ...p, px, pz, s, sym, ayn, want: 0, armed: true };
  });

  /* ── 船・泡・航跡・行き先の印 ── */
  const { ship, trim } = buildShip(shipArt);
  scene.add(ship);
  const ringTex = (paint: (g: CanvasRenderingContext2D) => void) => draw(256, 256, paint);
  const foam = flat(4.3, 2.5, new MeshBasicMaterial({
    transparent: true, depthWrite: false,
    map: ringTex((g) => {
      g.translate(128, 128); g.lineWidth = 9; g.strokeStyle = PAPER; g.fillStyle = 'rgba(8,30,74,.55)';
      g.beginPath();
      for (let i = 0; i <= 60; i++) {
        const a = (i / 60) * Math.PI * 2, r = 104 + Math.sin(a * 9) * 7;
        g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath(); g.fill(); g.stroke();
    }),
  }), 0.02);
  const foamPivot = new Group(); foamPivot.add(foam); scene.add(foamPivot);

  const mark = flat(1.7, 1.7, new MeshBasicMaterial({
    transparent: true, depthWrite: false,
    map: ringTex((g) => {
      g.strokeStyle = INK; g.lineWidth = 30; g.beginPath(); g.arc(128, 128, 92, 0, 7); g.stroke();
      g.strokeStyle = PAPER; g.lineWidth = 14; g.setLineDash([46, 26]); g.beginPath(); g.arc(128, 128, 92, 0, 7); g.stroke();
      g.setLineDash([]); g.fillStyle = INK; g.beginPath(); g.arc(128, 128, 22, 0, 7); g.fill();
      g.fillStyle = '#ffd23e'; g.beginPath(); g.arc(128, 128, 13, 0, 7); g.fill();
    }),
  }), 0.025);
  mark.visible = false;
  scene.add(mark);

  const wakeTex = ringTex((g) => {
    g.strokeStyle = PAPER; g.lineCap = 'round';
    for (const [r, w] of [[92, 13], [58, 8]]) { g.lineWidth = w; g.beginPath(); g.arc(150, 128, r, 1.9, 4.38); g.stroke(); }
  });
  const wakes = Array.from({ length: 12 }, () => {
    const me = flat(1, 1, new MeshBasicMaterial({ map: wakeTex, transparent: true, depthWrite: false, opacity: 0 }), 0.018);
    const piv = new Group(); piv.add(me); scene.add(piv);
    return { piv, mat: me.material as MeshBasicMaterial, life: 0 };
  });
  let wakeNext = 0, wakeGap = 0;

  /* ── 状態 ── */
  const pos = new Vector2((START.x - 0.5) * SEA_W, (START.y - 0.5) * SEA_H);
  let heading = -1.2;           // 0 = 右、プラスで時計回り（画面から見て）
  let spin = 0, speed = 0, dist = 0;
  let target: Vector2 | null = null;
  let state: SeaState = 'sailing';
  let docked: (typeof ports)[number] | null = null;
  let lastDock: (typeof ports)[number] | null = null;
  let dockT = 0;
  const look = new Vector2(pos.x + 1, pos.y - 3); // 出航の時は、北の灯台の門札まで見せる
  let viewW = 20, viewD = 20, aspect = 1;
  if (o.from && Number.isFinite(o.from.x) && Number.isFinite(o.from.y)) {
    pos.set(clamp(o.from.x, -SEA_W / 2, SEA_W / 2), clamp(o.from.y, -SEA_H / 2, SEA_H / 2));
    heading = Number.isFinite(o.from.h) ? o.from.h : heading;
    look.set(pos.x, pos.y);
    // 着いとった港は絵を立てたまま、カードは開かん（一度離れて入り直したら開く）
    const p = ports.find((q) => q.id === o.from!.port);
    if (p) { p.armed = false; p.want = 1; p.sym.up = p.ayn.up = 1; lastDock = p; }
  }

  const setState = (s: SeaState) => { state = s; o.onState?.(s); };

  /** 桟橋とあゆにゃんの立つ所（港の中心から手前・左への長四角）までの距離と、いちばん近い点 */
  const toPier = (p: (typeof ports)[number], v: Vector2) => {
    const z = clamp(v.y, p.pz, p.pz + PIER * p.s);
    const x = clamp(v.x, p.px + (AYN_X + 0.5) * p.s, p.px);
    return { d: Math.hypot(v.x - x, v.y - z), x, z };
  };
  /** 桟橋・岩にめり込まんように押し出す。海の端からも出さん */
  const reach = (p: (typeof ports)[number]) => 3 * p.s; // 船の半分の長さ＋札の幅。向きを変えても札に刺さらん
  /** 行き先への向き。間に桟橋がある時は、引っかからんよう縁に沿って回り込む */
  let side = 0; // 回り込む向き。途中で左右に迷わんよう、離れるまで変えん
  const around = (ux: number, uz: number, d: number) => {
    for (const p of ports) {
      const q = toPier(p, pos), nx = (pos.x - q.x) / (q.d || 1), nz = (pos.y - q.z) / (q.d || 1);
      const into = -(ux * nx + uz * nz);
      if (q.d > reach(p) + 1.2) continue;
      if (into < 0.05 || d < 1.6) { side = 0; return Math.atan2(uz, ux); }
      if (!side) side = -nz * ux + nx * uz >= 0 ? 1 : -1;
      const out = q.d < reach(p) + 0.3 ? 0.25 : 0;
      return Math.atan2(nx * side + nz * out, -nz * side + nx * out);
    }
    side = 0;
    return Math.atan2(uz, ux);
  };
  const keepOut = (v: Vector2) => {
    for (const p of ports) {
      const { d, x, z } = toPier(p, v);
      const r = reach(p);
      if (d >= r) continue;
      const nx = d > 0.001 ? (v.x - x) / d : 0, nz = d > 0.001 ? (v.y - z) / d : 1;
      v.set(x + nx * r, z + nz * r);
    }
    v.x = clamp(v.x, -SEA_W / 2 + 1.6, SEA_W / 2 - 1.6);
    v.y = clamp(v.y, -SEA_H / 2 + 1.6, SEA_H / 2 - 1.6);
  };

  /* ── 入力 ── */
  const ray = new Raycaster(), ndc = new Vector2(), hit = new Vector3();
  const ground = new Plane(new Vector3(0, 1, 0), 0);
  const aim = (e: MouseEvent) => {
    if (state !== 'sailing') return;
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (!ray.ray.intersectPlane(ground, hit)) return;
    const v = new Vector2(hit.x, hit.z);
    keepOut(v);
    target = v;
  };
  let finger = false; // 直前に触れたのが指かどうか（click だけでは分からん端末がある）
  const onDown = (e: PointerEvent) => { finger = e.pointerType === 'touch'; };
  const onMove = (e: PointerEvent) => { if (e.pointerType !== 'touch') aim(e); };
  const onLeave = (e: PointerEvent) => { if (e.pointerType !== 'touch') target = null; };
  const onClick = (e: MouseEvent) => { if (finger) aim(e); };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('click', onClick);

  /* ── 大きさ ── */
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    aspect = w / h;
    viewW = clamp(9.2 * aspect + 3.6, 10.5, 21);
    viewD = viewW / (2 * Math.tan((FOV * Math.PI) / 360) * aspect);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(fit);
  ro.observe(canvas);
  fit();

  /* ── 1 コマ ── */
  const placeCamera = (dt: number) => {
    const depth = viewW / aspect / Math.sin(PITCH); // 画面の縦に入る海の奥行き
    let gx = look.x, gz = look.y;
    if (state !== 'sailing' && docked) {
      // カードに隠れん所に港を置く（横長＝カードは左、縦長＝カードは下）
      const wide = canvas.clientWidth > 720;
      gx = docked.px - (wide ? Math.max(2.6, viewW * 0.125) : 0.9) * docked.s;
      gz = docked.pz + (wide ? 1 - (docked.s - 1) * 4 : depth * 0.27 - (docked.s - 1) * 4);
    } else {
      // 横長（PC）：真ん中あたりでは画面を動かさん＝船がポインターの真下まで来られる
      // 縦長（スマホ）は画面が狭いけん、いつも船を真ん中に置いて景色の方を動かす（マスター 2026-12-22。
      // 旧：真ん中の遊びの中は画面を止め、港のそばでは港を真ん中に寄せる 〜2026-12-21）
      const tall = aspect < 1;
      if (tall) { gx = pos.x; gz = pos.y - depth * 0.07; } // 帆の背丈ぶん少し上を見て、船体を真ん中に
      else {
        const dx = viewW * 0.2, dz = depth * 0.16;
        gx = clamp(gx, pos.x - dx, pos.x + dx);
        gz = clamp(gz, pos.y - dz, pos.y + dz);
      }
    }
    const lx = Math.max(0, SEA_W / 2 + 1.6 - viewW / 2), lz = Math.max(0, SEA_H / 2 + 2 - depth / 2);
    // 海の紙は行ける範囲より広く刷ってあるけん、縦長は端でも止めん（船が端で真ん中から外れんように）
    if (state === 'sailing' && aspect >= 1) { gx = clamp(gx, -lx, lx); gz = clamp(gz, -lz, lz); }
    const k = dt < 0 ? 1 : damp(state === 'sailing' ? 3.2 : 2.6, dt);
    look.x += (gx - look.x) * k;
    look.y += (gz - look.y) * k;
    camera.position.set(look.x, Math.sin(PITCH) * viewD, look.y + Math.cos(PITCH) * viewD);
    camera.lookAt(look.x, 0, look.y);
    sun.position.set(look.x - 9, 16, look.y + 9);
    sun.target.position.set(look.x, 0, look.y);
  };

  /** 門札が画面に見えとるか（見えとる港に、方向の札は要らん） */
  const boardShown = (p: (typeof ports)[number]) => {
    hit.set(p.px, 1.75 * p.s, p.pz + PIER * p.s).project(camera);
    return hit.z < 1 && Math.abs(hit.x) < 0.85 && Math.abs(hit.y) < 0.97;
  };
  /** 画面に入っとらん港を、近い順に。海の縁の札（港の方向）に使う */
  const bearings = () => {
    const depth = viewW / aspect / Math.sin(PITCH);
    return ports
      .map((p) => ({ id: p.id, dx: p.px - look.x, dz: p.pz + (PIER / 2) * p.s - look.y, d: toPier(p, pos).d, shown: boardShown(p) }))
      .filter((p) => Math.abs(p.dx) > viewW * 0.42 || Math.abs(p.dz) > depth * 0.46)
      .filter((p) => !p.shown)
      .sort((a, b) => a.d - b.d)
      .map((p) => ({ id: p.id, angle: Math.atan2(p.dz * Math.sin(PITCH), p.dx) }));
  };

  const step = (dt: number, t: number) => {
    const calm = o.reduced();
    /* 操船 */
    let want = 0;
    let turn = 0;
    if (state === 'sailing' && target) {
      const dx = target.x - pos.x, dz = target.y - pos.y, d = Math.hypot(dx, dz);
      if (d < 0.35) target = null;
      else {
        const err = wrap(around(dx / d, dz / d, d) - heading);
        turn = clamp(err * 4.2, -TURN, TURN);
        // 近づいたら落とす。向きが合うまでは出力を絞る（行き先の周りを回り続けん）
        want = Math.min(VMAX, d * 1.9) * clamp(Math.cos(err), 0.12, 1);
      }
    }
    spin += (turn - spin) * damp(9, dt);
    heading = wrap(heading + spin * dt);
    speed += (want - speed) * damp(want > speed ? 2.2 : 3.4, dt);
    if (speed < 0.02 && want === 0) speed = 0;
    const step0 = pos.clone();
    if (state !== 'sailing' && docked) {
      // 着いたら船を泊める。横長＝桟橋の右、縦長＝桟橋の先（カードの裏）。門札やあゆにゃんにかぶせん
      const s = docked.s, wide = canvas.clientWidth > 720, k = calm ? 1 : damp(3, dt);
      const past = wide && pos.x > docked.px + s; // 左から来た時は、桟橋の先を回ってから右へ
      pos.x += (docked.px + (wide ? 3.8 * s : 0) - pos.x) * k;
      pos.y += (docked.pz + (past ? 3.2 : PIER + 4.2) * s - pos.y) * k;
      heading = wrap(heading + wrap((wide ? -0.7 : -Math.PI / 2) - heading) * k);
    }
    pos.x += Math.cos(heading) * speed * dt;
    pos.y += Math.sin(heading) * speed * dt;
    keepOut(pos);
    dist += pos.distanceTo(step0);

    /* 港：入る・出る */
    for (const p of ports) {
      const { d } = toPier(p, pos);
      if (d > LEAVE * p.s) { p.armed = true; p.want = 0; }
      if (state === 'sailing' && p.armed && d < ENTER * p.s) {
        p.armed = false;
        docked = lastDock = p; dockT = 0; target = null;
        setState('docking');
      }
      // 起き上がり：ばね（少し行き過ぎて戻る）
      // あゆにゃんは、シンボルが立ちかけてから追いかけて立つ
      for (const [f, to] of [[p.sym, p.want], [p.ayn, p.want && p.sym.up > 0.55 ? 1 : 0]] as const) {
        if (calm) { f.up = p.want; f.vel = 0; }
        else {
          f.vel += ((to - f.up) * 210 - f.vel * 14) * dt; // バンッと立って、少し行き過ぎて戻る
          f.up += f.vel * dt;
          if (f.up < 0) { f.up = 0; f.vel = 0; }
        }
        const up = clamp(f.up, 0, 1);
        (f.flap.material as MeshLambertMaterial).color.lerpColors(PRINTED, UPRIGHT, clamp(f.up * 1.6, 0, 1));
        f.flap.castShadow = f.up > 0.02;
        f.flap.rotation.x = -(Math.PI / 2) * (1 - f.up) - 0.1 * up;
      }
      p.ayn.flap.rotation.z = calm ? 0 : Math.sin(t * 2.4) * 0.03 * clamp(p.ayn.up, 0, 1); // 立っとる間、少し揺れる
    }
    if (state === 'docking' && docked) {
      dockT += dt;
      if (!docked.want && (calm || dockT > GATHER)) { docked.want = 1; if (!calm) o.onRise?.(); }
      if (calm || dockT > GATHER + 0.55) { setState('card'); o.onArrive(docked.id); }
    }

    /* 見た目 */
    const bob = calm ? 0 : Math.sin(t * 1.9) * 0.05;
    ship.position.set(pos.x, 0.12 + bob, pos.y);
    ship.rotation.set(0, -heading, 0);
    if (!calm) { ship.rotateX(clamp(spin * 0.07, -0.16, 0.16) + Math.sin(t * 1.4) * 0.025); ship.rotateZ(speed * 0.008); }
    trim(heading, calm ? 0 : t, speed);
    foamPivot.position.set(pos.x, 0, pos.y);
    foamPivot.rotation.y = -heading;
    mark.visible = !!target;
    if (target) {
      mark.position.x = target.x; mark.position.z = target.y;
      if (!calm) mark.rotation.z = t * 0.6;
    }
    if (dist - wakeGap > 0.95) {
      wakeGap = dist;
      const w = wakes[wakeNext++ % wakes.length];
      w.life = 1;
      w.piv.position.set(pos.x - Math.cos(heading) * 1.3, 0, pos.y - Math.sin(heading) * 1.3);
      w.piv.rotation.y = -heading + Math.PI;
    }
    for (const w of wakes) {
      w.life = Math.max(0, w.life - dt * 0.6);
      w.mat.opacity = w.life * 0.85;
      w.piv.scale.setScalar(1.3 + (1 - w.life) * 1.9);
      w.piv.visible = w.life > 0;
    }
    if (!calm) sea.offset.set(Math.sin(t * 0.5) * 0.006, Math.sin(t * 0.8) * 0.008);
    placeCamera(dt);
    o.onPose(pos.x / SEA_W + 0.5, pos.y / SEA_H + 0.5, (heading * 180) / Math.PI);
    if (state === 'sailing') {
      const list = bearings(); // 先に済ませる（中で hit を使う）
      hit.set(pos.x, 0.8, pos.y).project(camera);
      o.onBearings?.(list, { x: hit.x / 2 + 0.5, y: 0.5 - hit.y / 2 });
    }
  };

  let raf = 0, last = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    // 重い端末でも船が飛ばんよう、1 コマの時間を刻んで進める
    let left = Math.min(0.1, last ? (now - last) / 1000 : 0.016);
    last = now;
    while (left > 0.0001) { const d = Math.min(left, 1 / 60); step(d, now / 1000); left -= d; }
    renderer.render(scene, camera);
  };
  placeCamera(-1);
  step(0.0001, 0);

  /** 海の上の一点が、画布のどこに見えとるか（px） */
  const onScreen = (x: number, y: number, z: number) => {
    hit.set(x, y, z).project(camera);
    return { x: (hit.x / 2 + 0.5) * canvas.clientWidth, y: (0.5 - hit.y / 2) * canvas.clientHeight };
  };

  return {
    /** キーボードのボタンから：その港の桟橋の先へ向かう。もう着いとる港でも、もう一度カードを開く */
    sailTo(id: string) {
      const p = ports.find((q) => q.id === id);
      if (!p || state !== 'sailing') return;
      p.armed = true;
      target = new Vector2(p.px, p.pz + (PIER + 1.6) * p.s);
    },
    /** 今の船の場所・向きと、着いとる港（別のページへ行く前にとっておく） */
    snapshot() { return { x: pos.x, y: pos.y, h: heading, port: ports.find((p) => !p.armed)?.id }; },
    start() { if (!raf) { last = 0; fit(); raf = requestAnimationFrame(loop); } },
    /** 画面から外れた・タブを離れた。行き先も消す */
    stop() { cancelAnimationFrame(raf); raf = 0; target = null; speed = 0; },
    /** 着いとる港の足もと・船の、画面の上での場所（粒の演出の行き先） */
    portSpot() { const p = docked ?? lastDock; return p ? onScreen(p.px, 0.5 * p.s, p.pz) : onScreen(pos.x, 0.5, pos.y); },
    shipSpot() { return onScreen(pos.x, 0.8, pos.y); },
    /** カードを閉じた。同じ港は、一度範囲の外に出るまで開かん（armed が false のまま） */
    resume() { if (state === 'card') { target = null; docked = null; setState('sailing'); } },
  };
}
