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

const PER_TURN = 20;        // らせん 1 周の本数（音の並びもこれで 1 周＝継ぎ目なし）
const GAP = 25;             // 棒と棒の間（px）
const RADIUS = 8.5;         // 棒の太さの半分（px）
const LENGTH = 74;          // 棒の長さ（px・両端の丸み込み）
const TILT = 0.2;           // らせんに沿う傾き
const SCROLL_TO_PHASE = 1 / 70; // 何 px スクロールで 1 本ぶん進むか

/** G メジャーペンタ（開放弦の響きに寄せた 11 音）。行って戻る並びで 20 本 */
const MIDI = [43, 47, 50, 52, 55, 57, 59, 62, 64, 67, 69];
const noteOf = (i: number) => {
  const k = ((i % PER_TURN) + PER_TURN) % PER_TURN;
  return k <= 10 ? k : PER_TURN - k;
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

  private buffer(n: number) {
    const hit = this.bufs.get(n);
    if (hit) return hit;
    const sr = this.ctx.sampleRate;
    const f = 440 * 2 ** ((MIDI[n] - 69) / 12);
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
    this.bufs.set(n, buf);
    return buf;
  }

  async enable() { await this.ctx.resume(); this.on = true; }
  disable() {
    this.on = false;
    for (const v of this.voices) v.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
  }
  play(bar: number, when = 0, level = 1) {
    if (!this.on || this.ctx.state !== 'running') return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffer(noteOf(bar));
    const gain = this.ctx.createGain();
    gain.gain.value = level;
    src.connect(gain).connect(this.out);
    const v = { src, gain };
    this.voices.push(v);
    if (this.voices.length > 12) {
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
  attribute vec3 aTint; attribute float aGlow;
  varying vec3 vN; varying vec3 vTint; varying float vGlow; varying float vAxis;
  void main() {
    vN = normalize(mat3(instanceMatrix) * normal);
    vTint = aTint; vGlow = aGlow; vAxis = position.y / ${(LENGTH / 2).toFixed(1)};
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

export function mountGlassStrings(canvas: HTMLCanvasElement, getGuitar: () => Guitar | null) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const cam = new OrthographicCamera(0, 1, 0, -1, -200, 200);

  const MAX = 100;
  const geo = new CapsuleGeometry(RADIUS, LENGTH - RADIUS * 2, 8, 18);
  const tint = new InstancedBufferAttribute(new Float32Array(MAX * 3), 3).setUsage(DynamicDrawUsage);
  const glowAttr = new InstancedBufferAttribute(new Float32Array(MAX), 1).setUsage(DynamicDrawUsage);
  geo.setAttribute('aTint', tint);
  geo.setAttribute('aGlow', glowAttr);
  const mat = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, premultipliedAlpha: true });
  const mesh = new InstancedMesh(geo, mat, MAX);
  mesh.frustumCulled = false;
  scene.add(mesh);

  let W = 0, H = 0, count = 0;
  let phase = scrollY * SCROLL_TO_PHASE, target = phase;
  /** 棒の通し番号 → はじいた時刻。番号は無限に続くけん、巡回しても光が飛び移らん */
  const struck = new Map<number, number>();
  const m = new Matrix4(), q = new Quaternion(), e = new Euler(0, 0, 0, 'YXZ');
  const p = new Vector3(), one = new Vector3(1, 1, 1), c = new Color();
  const lay = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.PI / 2);
  const angle = (i: number) => (i / PER_TURN) * Math.PI * 2;

  const draw = (now: number) => {
    const first = Math.floor(phase) - 1;
    for (let k = 0; k < count; k++) {
      const i = first + k;
      const y = (i - phase) * GAP;
      const t0 = struck.has(i) ? (now - struck.get(i)!) / 1000 : 9;
      const t = t0 < 0 ? 9 : t0; // 順番待ち（ジャランの途中）はまだ光らせん
      const swing = still.matches ? 0 : Math.sin(t * 34) * Math.exp(-t * 4.2) * 0.16;
      e.set(0, angle(i), TILT + swing);
      q.setFromEuler(e).multiply(lay);
      m.compose(p.set(W / 2, -y, 0), q, one);
      mesh.setMatrixAt(k, m);
      glowAttr.setX(k, Math.exp(-t * 1.5));
      c.setHSL((0.53 + noteOf(i) * 0.043) % 1, 0.82, 0.66);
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
    for (const [i, t] of struck) if (now - t > 3500) struck.delete(i);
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

  const strike = (i: number, when = 0) => {
    struck.set(i, performance.now() + when * 1000);
    getGuitar()?.play(i, when, 0.75 + Math.random() * 0.25);
    wake();
  };

  /* 当たり判定は計算だけ。canvas は pointer-events:none のままやけん、
     後ろの航路の点やリンクは今までどおり押せる */
  const barAt = (x: number, y: number) => {
    const i = Math.round(y / GAP + phase);
    const half = Math.max(RADIUS, Math.abs(Math.cos(angle(i))) * (LENGTH / 2)) + 3;
    return Math.abs(x - W / 2) <= half ? i : null;
  };
  let px = -1, py = -1, inside: number | null = null;
  const move = (ev: PointerEvent) => {
    if (!W) return;
    const r = canvas.getBoundingClientRect();
    const x = ev.clientX - r.left, y = ev.clientY - r.top;
    if (x > W + 60 && (px > W + 60 || px < 0)) { px = x; py = y; inside = null; return; }
    if (px < 0) { px = x; py = y; }
    // 速くなでても抜けんよう、前の位置からの線の上を細かく見る
    const steps = Math.min(120, Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 6)));
    let n = 0;
    for (let s = 1; s <= steps; s++) {
      const hit = barAt(px + ((x - px) * s) / steps, py + ((y - py) * s) / steps);
      if (hit !== null && hit !== inside) strike(hit, Math.min(n++ * 0.018, 0.25));
      inside = hit;
    }
    px = x; py = y;
  };
  addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { px = -1; inside = null; });

  resize();
  return {
    /** 音を入れた時の合図：画面の真ん中あたりをジャランと鳴らす */
    strum() {
      const mid = Math.round(phase + H / GAP / 2 - 5);
      for (let k = 0; k < 6; k++) strike(mid + k * 2, k * 0.045);
    },
  };
}
