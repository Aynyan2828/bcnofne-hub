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
import { INTRO } from './rokugenIntro';
import { MIDNIGHT } from './midnightIntro';

/** クリスマスの時期（見とる人の時計で 12/1〜12/25）。期間を変える時はここだけ */
const XMAS = { month: 12, from: 1, to: 25 };
/** ふだんは「6弦と僕の船」、クリスマスの時期だけ「Midnight Volume」。
    確かめる時は URL に ?intro=xmas か ?intro=default を付ける */
export const songFor = (d: Date, force: string | null = null) => {
  const xmas = d.getMonth() + 1 === XMAS.month && d.getDate() >= XMAS.from && d.getDate() <= XMAS.to;
  return (force === 'xmas' || (xmas && force !== 'default')) ? { notes: MIDNIGHT, bells: true } : { notes: INTRO, bells: false };
};
const SONG = songFor(new Date(), new URLSearchParams(location.search).get('intro'));

const PER_TURN = 20;        // らせん 1 周の本数（音の並びもこれで 1 周＝継ぎ目なし）
/** 棒の間・太さの半分・長さ（px）。広い画面用と、端に細く出すスマホ用 */
const SIZES = {
  wide: { GAP: 25, RADIUS: 8.5, LENGTH: 74 },
  slim: { GAP: 17, RADIUS: 5.6, LENGTH: 34 },
};
const RESTART_MS = 4000;    // これだけ手が止まったら、次は曲の頭から
const TILT = 0.2;           // らせんに沿う傾き
const SCROLL_TO_PHASE = 1 / 70; // 何 px スクロールで 1 本ぶん進むか

/** 鳴らす順番の n 番目の音の高さ → 色（低い音は青、高い音は桃） */
const hueOf = (step: number) => {
  const top = SONG.notes[step][1][SONG.notes[step][1].length - 1];
  return (0.53 + ((top - 48) / 38) * 0.45) % 1;
};

/* ── ギターの音（Karplus-Strong：はじいた弦の計算。音のファイルは使わん） ── */
export class Guitar {
  private ctx: AudioContext;
  private out: GainNode;
  private bufs = new Map<number, AudioBuffer>();
  private voices: { src: AudioBufferSourceNode; gain: GainNode }[] = [];
  on = false;

  constructor() {
    this.ctx = new AudioContext();
    this.out = this.ctx.createGain();
    this.out.gain.value = 0.4;
    // 胴鳴り：低い所を少しふくらませ、高い所を丸める
    const body = this.ctx.createBiquadFilter();
    body.type = 'peaking'; body.frequency.value = 190; body.Q.value = 0.9; body.gain.value = 5;
    const soft = this.ctx.createBiquadFilter();
    soft.type = 'lowpass'; soft.frequency.value = 4800;
    const comp = this.ctx.createDynamicsCompressor();
    this.out.connect(body).connect(soft).connect(comp).connect(this.ctx.destination);
  }

  private buffer(midi: number) {
    const hit = this.bufs.get(midi);
    if (hit) return hit;
    const sr = this.ctx.sampleRate;
    const f = 440 * 2 ** ((midi - 69) / 12);
    const len = Math.floor(sr * 2.6);
    const buf = this.ctx.createBuffer(1, len, sr);
    const y = buf.getChannelData(0);
    const period = sr / f - 0.5;             // 平均化フィルタの遅れ 0.5 を引く
    const N = Math.floor(period);
    const frac = period - N;
    // はじく音：角を丸めたノイズ＋はじく位置（弦長の 1/6）の櫛
    const ex = new Float32Array(N + 1);
    let lp = 0;
    for (let i = 0; i <= N; i++) { lp += 0.45 * (Math.random() * 2 - 1 - lp); ex[i] = lp; }
    const pick = Math.max(1, Math.round(N / 6));
    for (let i = 0; i <= N; i++) y[i] = ex[i] - ex[(i - pick + N + 1) % (N + 1)];
    const decay = 0.001 ** (1 / (f * 3.2)); // 約 3.2 秒で -60dB
    for (let i = N + 2; i < len; i++) {
      const a = y[i - N] * (1 - frac) + y[i - N - 1] * frac;
      const b = y[i - N - 1] * (1 - frac) + y[i - N - 2] * frac;
      y[i] = decay * 0.5 * (a + b);
    }
    let peak = 0;
    for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(y[i]));
    const fade = Math.floor(sr * 0.3);
    for (let i = 0; i < len; i++) y[i] *= (0.8 / peak) * Math.min(1, (len - i) / fade, (i + 1) / 40);
    if (SONG.bells && midi >= 78) {
      // Midnight Volume の高い旋律はグロッケン：ギターにうすく鐘の音を重ねる
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const bell = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 2.4) + 0.35 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 7);
        y[i] = y[i] * 0.5 + bell * 0.34 * Math.min(1, (len - i) / fade, (i + 1) / 60);
      }
    }
    this.bufs.set(midi, buf);
    return buf;
  }

  /** ★iPhone は「指を離した時・押した時」の中で呼ばんと音が出ん */
  async enable() {
    this.on = true;
    await this.ctx.resume();
    for (const [, notes] of SONG.notes) notes.forEach((m) => this.buffer(m)); // 先に作っておく＝なでた時に遅れん
  }
  disable() {
    this.on = false;
    for (const v of this.voices) v.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
  }
  /** 曲の step 番目を鳴らす（和音は低い弦から少しずらして、はじいた感じに） */
  play(step: number, level = 1) {
    const notes = SONG.notes[step][1];
    notes.forEach((m, k) => this.note(m, k * 0.012, level / Math.sqrt(notes.length)));
  }
  private note(midi: number, when: number, level: number) {
    if (!this.on || this.ctx.state !== 'running') return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffer(midi);
    const gain = this.ctx.createGain();
    gain.gain.value = level;
    src.connect(gain).connect(this.out);
    const v = { src, gain };
    this.voices.push(v);
    if (this.voices.length > 14) {
      const old = this.voices.shift()!;
      old.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
      old.src.stop(this.ctx.currentTime + 0.2);
    }
    src.onended = () => { this.voices = this.voices.filter((x) => x !== v); };
    src.start(this.ctx.currentTime + when);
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
  let phase = scrollY * SCROLL_TO_PHASE, target = phase;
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
    wake();
  };
  new ResizeObserver(resize).observe(canvas);

  addEventListener('scroll', () => {
    if (still.matches) return;
    target = scrollY * SCROLL_TO_PHASE;
    wake();
  }, { passive: true });
  document.addEventListener('visibilitychange', wake);

  /* どの棒からさわっても、さわった順に前奏が 1 音ずつ進む。
     手が止まったら頭へ戻る＝次に来た人も最初から聞ける */
  let step = 0, lastHit = -1e9;
  const strike = (i: number) => {
    const now = performance.now();
    if (now - lastHit > RESTART_MS) step = 0;
    lastHit = now;
    struck.set(i, { at: now, hue: hueOf(step) });
    getGuitar()?.play(step, 0.8 + Math.random() * 0.2);
    step = (step + 1) % SONG.notes.length;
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
