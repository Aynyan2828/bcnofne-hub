/**
 * 航海タブの粒の演出。Bridge アプリの HoloFX（粒が渦を巻いて中心へ吸い込まれ、光って、バッと広がる）と
 * 同じ動き・同じ時間を、海の上に重ねた 2D の画布で描く。
 *
 *  gather … 船とまわりの海から、粒が渦を巻いて港へ吸い込まれる（着港した瞬間）
 *  burst  … 港の足もとが光って、粒が上へ吹き上がる（絵が起き上がる瞬間）
 *  spread … 港からカードの形へ粒が広がる（カードが現れる）
 *  absorb … カードが粒に崩れて、港へ吸い込まれる（閉じる）
 *
 * 行き先は毎コマ聞き直す（着港の間もカメラが動くけん）。動いとらん間は何も描かん。
 */
export interface Pt { x: number; y: number }
export interface Box { x: number; y: number; w: number; h: number }
type At = () => Pt;

const COLORS = ['#abdcff', '#5cc8f2', '#ffc247', '#fff6dc'];
interface Grain { a: number; b: number; size: number; delay: number; swirl: number; color: string }
interface Play { start: number; dur: number; grains: Grain[]; at: (g: Grain, p: number) => Pt; alpha: (p: number) => number; flash: (t: number) => number; core: At }

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const rnd = Math.random;

export function mountFx(canvas: HTMLCanvasElement) {
  const g2 = canvas.getContext('2d')!;
  let plays: Play[] = [], raf = 0, W = 0, H = 0;

  const grains = (n: number, make: () => Partial<Grain>): Grain[] => Array.from({ length: n }, () => ({
    a: rnd(), b: rnd(), size: 0.8 + rnd() * 2, delay: rnd() * 0.18, swirl: (rnd() - 0.5) * 2,
    color: rnd() < 0.24 ? COLORS[2] : rnd() < 0.2 ? COLORS[3] : COLORS[rnd() < 0.5 ? 0 : 1],
    ...make(),
  }));

  const frame = (now: number) => {
    g2.clearRect(0, 0, W, H);
    g2.globalCompositeOperation = 'lighter';
    g2.lineCap = 'round';
    plays = plays.filter((q) => now - q.start < q.dur * 1.12);
    for (const q of plays) {
      const t = (now - q.start) / q.dur;
      if (t < 0) continue;
      for (const g of q.grains) {
        const p = clamp01((t - g.delay) / (1 - g.delay));
        const al = q.alpha(p);
        if (al <= 0.01) continue;
        const now2 = q.at(g, p), old = q.at(g, Math.max(0, p - 0.045)); // 尾を引かせて「ビューン」に見せる
        g2.globalAlpha = al * 0.9;
        g2.strokeStyle = g.color; g2.lineWidth = g.size * 1.5;
        g2.beginPath(); g2.moveTo(old.x, old.y); g2.lineTo(now2.x + 0.01, now2.y); g2.stroke();
      }
      const f = q.flash(t);
      if (f > 0) {
        const c = q.core(), r = 26 + 74 * f;
        const glow = g2.createRadialGradient(c.x, c.y, 0, c.x, c.y, r);
        glow.addColorStop(0, `rgba(255,255,255,${0.95 * f})`);
        glow.addColorStop(0.35, `rgba(150,215,255,${0.5 * f})`);
        glow.addColorStop(1, 'rgba(90,190,240,0)');
        g2.globalAlpha = 1; g2.fillStyle = glow;
        g2.save(); g2.translate(0, c.y * 0.4); g2.scale(1, 0.6); // 海の面に寝かせた光
        g2.beginPath(); g2.arc(c.x, c.y, r, 0, 7); g2.fill(); g2.restore();
      }
    }
    g2.globalAlpha = 1;
    if (plays.length) raf = requestAnimationFrame(frame);
    else { g2.clearRect(0, 0, W, H); raf = 0; }
  };

  const play = (q: Omit<Play, 'start'>) => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (canvas.width !== Math.round(W * d) || canvas.height !== Math.round(H * d)) { canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); }
    g2.setTransform(d, 0, 0, d, 0, 0);
    plays.push({ ...q, start: performance.now() });
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const turn = (c: Pt, dx: number, dy: number, ang: number): Pt => ({
    x: c.x + dx * Math.cos(ang) - dy * Math.sin(ang), y: c.y + dx * Math.sin(ang) + dy * Math.cos(ang),
  });

  return {
    gather(core: At, ship: At, ms: number) {
      const s0 = ship(), R = Math.max(220, Math.min(W || canvas.clientWidth, H || canvas.clientHeight) * 0.75);
      play({
        dur: ms, core, grains: grains(420, () => ({ delay: rnd() * 0.3, size: 0.8 + rnd() * 1.8 })),
        at: (g, p) => {
          const c = core(), pull = 1 - p * p * p;
          if (g.b < 0.3) { // 船から飛んでいく粒
            const sx = s0.x + (g.a - 0.5) * 70, sy = s0.y + (g.b / 0.3 - 0.5) * 50;
            return turn(c, (sx - c.x) * pull, (sy - c.y) * pull, g.swirl * p * 0.9);
          }
          const a = g.a * Math.PI * 2, r = R * (0.25 + g.b * 0.8) * pull;
          return { x: c.x + Math.cos(a + p * 2.6) * r, y: c.y + Math.sin(a + p * 2.6) * r * 0.6 };
        },
        alpha: (p) => clamp01(p * 5) * clamp01((1 - p) * 8),
        flash: (t) => clamp01(1 - Math.abs(t - 0.97) / 0.16),
      });
    },
    burst(core: At) {
      const reach = Math.min(canvas.clientHeight * 0.55, 380);
      play({
        dur: 750, core, grains: grains(320, () => ({ delay: rnd() * 0.08 })),
        at: (g, p) => { // 上へ扇に吹き上がって、少し落ちる
          const c = core(), e = 1 - (1 - p) ** 3, a = -Math.PI / 2 + (g.a - 0.5) * 2.5, r = reach * (0.2 + g.b) * e;
          return { x: c.x + Math.cos(a) * r * 0.9, y: c.y + Math.sin(a) * r + 70 * p * p };
        },
        alpha: (p) => clamp01(p * 10) * (1 - clamp01((p - 0.4) / 0.6)),
        flash: (t) => clamp01(1 - t / 0.3),
      });
    },
    spread(core: At, box: Box) {
      play({
        dur: 700, core, grains: grains(420, () => onBox()),
        at: (g, p) => {
          const c = core(), e = 1 - (1 - p) ** 3;
          return turn(c, (box.x + g.a * box.w - c.x) * e, (box.y + g.b * box.h - c.y) * e, g.swirl * (1 - e) * 1.1);
        },
        alpha: (p) => clamp01(p * 8) * (1 - clamp01((p - 0.55) / 0.45)),
        flash: () => 0,
      });
    },
    absorb(box: Box, core: At) {
      play({
        dur: 620, core, grains: grains(460, () => onBox()),
        at: (g, p) => {
          const c = core(), pull = 1 - p * p * p, puff = Math.sin(Math.min(p, 0.5) * Math.PI) * 18;
          const q = turn(c, (box.x + g.a * box.w - c.x) * pull, (box.y + g.b * box.h - c.y) * pull, g.swirl * p * 1.2);
          return { x: q.x + g.swirl * puff, y: q.y - puff * 0.6 };
        },
        alpha: (p) => clamp01(p * 20) * clamp01((1 - p) * 7),
        flash: (t) => clamp01(1 - Math.abs(t - 0.95) / 0.15),
      });
    },
    stop() { plays = []; },
  };

  /** カードの縁を濃くした、カードの上の場所（枠から崩れる・枠から組み上がる感じ） */
  function onBox() {
    let a = rnd(), b = rnd();
    if (rnd() < 0.45) { if (rnd() < 0.5) a = rnd() < 0.5 ? rnd() * 0.05 : 1 - rnd() * 0.05; else b = rnd() < 0.5 ? rnd() * 0.04 : 1 - rnd() * 0.04; }
    return { a, b };
  }
}
