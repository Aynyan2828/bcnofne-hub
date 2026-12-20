/**
 * ガラスの弦（左端の縦の航路に並ぶ、さわるとギターが鳴るガラスの棒）の本体。
 * GlassStrings.astro から「広い画面で・手が空いた時」にだけ読み込まれる。
 *
 * 元の発想: Codrops「Endless Interactive Glass Xylophone」(Sujen Phea, MIT)。
 * らせん・巡回・ガラス風の見せ方の考え方だけを借り、コードと音は書き起こし。
 */
import {
  CapsuleGeometry, Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh,
  Matrix4, Euler, Quaternion, Vector3, OrthographicCamera, Scene, ShaderMaterial, WebGLRenderer,
} from 'three';
import { SONG as ROKUGEN } from './glassSongs/rokugen';
import { SONG as MIDNIGHT } from './glassSongs/midnight';

/** クリスマスの時期（見とる人の時計で 12/1〜12/25）。期間を変える時はここだけ */
const XMAS = { month: 12, from: 1, to: 25 };
/** ふだんは「6弦と僕の船」、クリスマスの時期だけ「Midnight Volume」。
    確かめる時は URL に ?intro=xmas か ?intro=default を付ける */
export const songFor = (d: Date, force: string | null = null) => {
  const xmas = d.getMonth() + 1 === XMAS.month && d.getDate() >= XMAS.from && d.getDate() <= XMAS.to;
  return (force === 'xmas' || (xmas && force !== 'default')) ? MIDNIGHT : ROKUGEN;
};
const SONG = songFor(new Date(), new URLSearchParams(location.search).get('intro'));

const PER_TURN = 20;        // らせん 1 周の本数（音の並びもこれで 1 周＝継ぎ目なし）
/** 棒の間・太さの半分・長さ（px）。広い画面用と、端に細く出すスマホ用 */
const SIZES = {
  wide: { GAP: 25, RADIUS: 8.5, LENGTH: 74 },
  slim: { GAP: 17, RADIUS: 5.6, LENGTH: 34 },
};
const RESTART_MS = 20000;   // これだけ手が止まったら、次は曲の頭から
const TILT = 0.2;           // らせんに沿う傾き
const REACH = 0.66;         // 画面の高さのうち、棒がはっきり見えて触れる割合

/** 鳴らす順番の n 番目の音の高さ → 色（低い音は青、高い音は桃） */
const hueOf = (step: number) => {
  const top = SONG.cuts[step][1];
  return (0.53 + ((top - 48) / 38) * 0.45) % 1;
};

/* ── ギターの音：ソロギターの録音 1 番ぶんを、1 音ずつの切れ目で鳴らす ──
   音のファイルは、音を入れた人だけが読む（約 650KB）。切れ目は scripts/make_glass_song.py が出す */
export class Guitar {
  private ctx = new AudioContext();
  private out: GainNode;
  private room: ConvolverNode;
  private buf: AudioBuffer | null = null;
  private zero = 0; // ファイルの中で、曲が始まる秒
  private loading: Promise<void> | null = null;
  private voices: { src: AudioBufferSourceNode; gain: GainNode }[] = [];
  on = false;

  constructor() {
    this.out = this.ctx.createGain();
    this.out.gain.value = 0.55;
    const comp = this.ctx.createDynamicsCompressor();
    this.out.connect(comp).connect(this.ctx.destination);
    // うすい響き：ゆっくりなでて次の音まで間があいても、プツッと切れて聞こえんように
    const sr = this.ctx.sampleRate, len = Math.floor(sr * 1.3);
    const ir = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) { lp += 0.35 * (Math.random() * 2 - 1 - lp); d[i] = lp * Math.exp((-i / sr) * 4.5); }
    }
    this.room = this.ctx.createConvolver();
    this.room.buffer = ir;
    const wet = this.ctx.createGain();
    wet.gain.value = 0.28;
    this.room.connect(wet).connect(comp);
  }

  /** 指でさわり始めた時などに、先に読み始めておく */
  load() {
    this.loading ??= (async () => {
      const res = await fetch(SONG.src);
      if (!res.ok) throw new Error(`音が読めん: ${res.status}`);
      const buf = await this.ctx.decodeAudioData(await res.arrayBuffer());
      // MP3 は頭の無音の長さがブラウザで違う。0.1 秒に入れた合図を探して基準にする
      const d = buf.getChannelData(0), n = Math.floor(buf.sampleRate * 0.35);
      let at = 0;
      for (let i = 0; i < n; i++) if (Math.abs(d[i]) > Math.abs(d[at])) at = i;
      this.zero = at / buf.sampleRate + 0.4;
      this.buf = buf;
    })().catch((e) => { this.loading = null; throw e; });
    return this.loading;
  }
  /** ★iPhone は「指を離した時・押した時」の中で resume を呼ばんと音が出ん（読み込みを待つ前に呼ぶ） */
  async enable() {
    const awake = this.ctx.resume();
    await this.load();
    await awake;
    this.on = true;
  }
  disable() {
    this.on = false;
    for (const v of this.voices) v.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
  }
  /** 曲の step 番目の 1 音を鳴らす */
  play(step: number) {
    if (!this.on || !this.buf || this.ctx.state !== 'running') return;
    const from = SONG.cuts[step][0];
    const dur = (SONG.cuts[step + 1]?.[0] ?? SONG.end) - from;
    const now = this.ctx.currentTime, tail = 0.07;
    const src = this.ctx.createBufferSource();
    src.buffer = this.buf;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + 0.004);
    gain.gain.setValueAtTime(1, now + dur);
    gain.gain.linearRampToValueAtTime(0, now + dur + tail);
    src.connect(gain);
    gain.connect(this.out); gain.connect(this.room);
    const v = { src, gain };
    this.voices.push(v);
    if (this.voices.length > 12) {
      const old = this.voices.shift()!;
      old.gain.gain.cancelScheduledValues(now);
      old.gain.gain.setTargetAtTime(0, now, 0.03);
      old.src.stop(now + 0.2);
    }
    src.onended = () => { this.voices = this.voices.filter((x) => x !== v); };
    src.start(now, this.zero + from, dur + tail);
  }
}

/* ── 見た目 ── */
const VERT = /* glsl */ `
  uniform float uHalf;
  attribute vec3 aTint; attribute float aGlow;
  varying vec3 vN; varying vec3 vTint; varying float vGlow; varying float vAxis;
  void main() {
    vN = normalize(mat3(instanceMatrix) * normal);
    vTint = aTint; vGlow = aGlow; vAxis = position.y / uHalf;
    gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0);
  }`;
const FRAG = /* glsl */ `
  varying vec3 vN; varying vec3 vTint; varying float vGlow; varying float vAxis;
  void main() {
    vec3 n = normalize(vN);
    float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 1.7);
    // 空と海の映り込み（上は白い空・下は紺がかった海）
    vec3 sky = mix(vec3(0.42, 0.50, 0.80), vec3(0.97, 0.98, 1.0), smoothstep(-0.7, 0.75, n.y));
    // うすい虹（縁ほど強い）
    vec3 film = 0.5 + 0.5 * cos(6.2832 * (rim * 0.9 + vAxis * 0.35 + vec3(0.0, 0.33, 0.67)));
    vec3 col = mix(sky, film, 0.10 + 0.22 * rim);
    col = mix(col, vec3(0.36, 0.40, 0.74), rim * 0.45);
    col = mix(col, vTint, vGlow * 0.78);
    float spec = pow(max(dot(n, normalize(vec3(-0.35, 0.75, 0.6))), 0.0), 42.0);
    float a = clamp(0.30 + rim * 0.5 + vGlow * 0.45, 0.0, 0.94);
    col += spec * 0.9; a = max(a, spec * 0.95);
    gl_FragColor = vec4(min(col, 1.0) * a, a);
  }`;

export function mountGlassStrings(canvas: HTMLCanvasElement, getGuitar: () => Guitar | null, touch: HTMLElement) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const cam = new OrthographicCamera(0, 1, 0, -1, -200, 200);

  const MAX = 160;
  const slimNow = () => canvas.clientWidth < 60;
  let { GAP, RADIUS, LENGTH } = slimNow() ? SIZES.slim : SIZES.wide;
  const makeGeo = () => new CapsuleGeometry(RADIUS, LENGTH - RADIUS * 2, 8, 18);
  let geo = makeGeo();
  const tint = new InstancedBufferAttribute(new Float32Array(MAX * 3), 3).setUsage(DynamicDrawUsage);
  const glowAttr = new InstancedBufferAttribute(new Float32Array(MAX), 1).setUsage(DynamicDrawUsage);
  const dress = () => { geo.setAttribute('aTint', tint); geo.setAttribute('aGlow', glowAttr); };
  dress();
  const mat = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { uHalf: { value: LENGTH / 2 } }, transparent: true, premultipliedAlpha: true });
  const mesh = new InstancedMesh(geo, mat, MAX);
  mesh.frustumCulled = false;
  scene.add(mesh);

  let W = 0, H = 0, count = 0;
  /** ページの一番上から一番下までで、ちょうど曲の音の数だけ棒が通る（1 本＝1 音） */
  const phaseAt = () => {
    if (still.matches) return 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) * Math.max(0, SONG.cuts.length - (H * REACH) / GAP) : 0;
  };
  let phase = 0, target = 0;
  /** 棒の通し番号 → はじいた時刻。番号は無限に続くけん、巡回しても光が飛び移らん */
  const struck = new Map<number, { at: number; hue: number }>();
  const m = new Matrix4(), q = new Quaternion(), e = new Euler(0, 0, 0, 'YXZ');
  const p = new Vector3(), one = new Vector3(1, 1, 1), c = new Color();
  const lay = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.PI / 2);
  const angle = (i: number) => (i / PER_TURN) * Math.PI * 2;

  const draw = (now: number) => {
    const first = Math.floor(phase) - 1;
    for (let k = 0; k < count; k++) {
      const i = first + k;
      const y = (i - phase) * GAP;
      const t = struck.has(i) ? (now - struck.get(i)!.at) / 1000 : 9;
      const swing = still.matches ? 0 : Math.sin(t * 34) * Math.exp(-t * 4.2) * 0.16;
      e.set(0, angle(i), TILT + swing);
      q.setFromEuler(e).multiply(lay);
      m.compose(p.set(W / 2, -y, 0), q, one);
      mesh.setMatrixAt(k, m);
      glowAttr.setX(k, Math.exp(-t * 1.5));
      c.setHSL(struck.get(i)?.hue ?? 0.6, 0.82, 0.66);
      tint.setXYZ(k, c.r, c.g, c.b);
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    glowAttr.needsUpdate = true; tint.needsUpdate = true;
    renderer.render(scene, cam);
  };

  /* 動く物がある間だけ描く。止まったら 1 枚も描かん（電池のため） */
  let raf = 0, last = 0;
  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    phase += (target - phase) * (1 - Math.exp(-dt * 7));
    if (Math.abs(target - phase) < 0.002) phase = target;
    for (const [i, v] of struck) if (now - v.at > 3500) struck.delete(i);
    if (phase !== target) under();
    draw(now);
    if (phase !== target || struck.size) wake();
  };
  const wake = () => {
    if (raf || document.hidden || !W) return;
    raf = requestAnimationFrame(frame);
  };

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w === W && h === H) return;
    W = w; H = h;
    if (!W) return;
    const size = slimNow() ? SIZES.slim : SIZES.wide;
    if (size.LENGTH !== LENGTH) { // 画面の回転・幅の変更
      ({ GAP, RADIUS, LENGTH } = size);
      geo.dispose(); geo = makeGeo(); dress();
      mesh.geometry = geo; mat.uniforms.uHalf.value = LENGTH / 2;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    cam.right = W; cam.bottom = -H; cam.updateProjectionMatrix();
    count = Math.min(MAX, Math.ceil(H / GAP) + 4);
    phase = target = phaseAt();
    wake();
  };
  new ResizeObserver(resize).observe(canvas);

  addEventListener('scroll', () => {
    if (still.matches) return;
    target = phaseAt();
    wake();
  }, { passive: true });
  document.addEventListener('visibilitychange', wake);

  /* どの棒からさわっても、さわった順に曲が 1 音ずつ進む。棒の数は曲の音の数と同じ＝
     ページの上から下まで全部さわると 1 番が通しで鳴る。しばらく手が止まったら頭へ戻る */
  let step = 0, lastHit = -1e9;
  const strike = (i: number) => {
    const now = performance.now();
    if (now - lastHit > RESTART_MS) step = 0;
    lastHit = now;
    struck.set(i, { at: now, hue: hueOf(step) });
    getGuitar()?.play(step);
    step = (step + 1) % SONG.cuts.length;
    wake();
  };

  /* 当たり判定は計算だけ。canvas は pointer-events:none のままやけん、
     後ろの航路の点やリンクは今までどおり押せる */
  const barAt = (x: number, y: number) => {
    const i = Math.round(y / GAP + phase);
    const half = Math.max(RADIUS, Math.abs(Math.cos(angle(i))) * (LENGTH / 2)) + 3;
    if (slimNow()) return x <= W + 10 ? i : null; // 指は太いけん、細い帯のどこでも当たりにする
    return Math.abs(x - W / 2) <= half ? i : null;
  };
  let px = -1, py = -1, inside: number | null = null;
  /* 速くなでて 1 コマに何本も通った時は、少しずつずらして順に鳴らす */
  const line: number[] = [];
  let timer = 0;
  const next = () => {
    const i = line.shift();
    if (i === undefined) { timer = 0; return; }
    strike(i);
    timer = window.setTimeout(next, 45);
  };
  const queue = (i: number) => {
    if (line.length < 6) line.push(i);
    if (!timer) next();
  };
  const move = (ev: PointerEvent) => {
    if (!W) return;
    // 指の時は、端の帯から始めたなぞりだけ（本文のスクロールでは鳴らさん）
    if (ev.pointerType === 'touch' && !touching) return;
    const r = canvas.getBoundingClientRect();
    const x = ev.clientX - r.left, y = ev.clientY - r.top;
    if (x > W + 60 && (px > W + 60 || px < 0)) { px = x; py = y; inside = null; return; }
    if (px < 0) { px = x; py = y; }
    // 速くなでても抜けんよう、前の位置からの線の上を細かく見る
    const steps = Math.min(120, Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 6)));
    for (let s = 1; s <= steps; s++) {
      const hit = barAt(px + ((x - px) * s) / steps, py + ((y - py) * s) / steps);
      if (hit !== null && hit !== inside) queue(hit);
      inside = hit;
    }
    px = x; py = y;
  };
  /* マウスを棒の上に置いたままスクロールすると、流れてくる棒が順に鳴る */
  const under = () => {
    if (px < 0 || touching) return;
    const hit = barAt(px, py);
    if (hit !== null && hit !== inside) queue(hit);
    inside = hit;
  };
  let touching = false;
  addEventListener('pointermove', move, { passive: true });
  touch.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType === 'mouse') return;
    touching = true; px = -1; inside = null;
    move(ev);
  });
  const lift = () => { if (touching) { touching = false; px = -1; inside = null; } };
  addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
  document.documentElement.addEventListener('pointerleave', () => { px = -1; inside = null; });

  resize();
  return {
    /** 音を入れた合図：曲の頭の音を真ん中の棒で 1 つ鳴らす（続きはさわった人が鳴らす） */
    hello() { lastHit = -1e9; strike(Math.round(phase + H / GAP / 2)); },
  };
}
