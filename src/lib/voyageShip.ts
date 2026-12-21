/**
 * 航海タブの船。BCNOFNe のロゴの船（へさきの反った、屋根つきの船）を版画のおもちゃにした物。
 *
 * 絵は ChatGPT に描かせた設計図（真横・真後ろ）から切り出して、立体の面に横から映して貼る。
 * 下の表は設計図の座標（幅 1500 の時の px）。絵を描き直したら、ここと make_voyage_assets.py の切り出し枠を直す。
 */
import {
  BackSide, BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, DoubleSide,
  Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, SphereGeometry,
  SRGBColorSpace, Texture, TubeGeometry, Vector3,
} from 'three';
import sideImg from '../assets/voyage/ship_side.webp';
import sternImg from '../assets/voyage/ship_stern.webp';
import sailImg from '../assets/voyage/ship_sail.webp';
import wallImg from '../assets/voyage/ship_wall.webp';

export interface ShipArt { side: Texture; stern: Texture; sail: Texture; wall: Texture }
export const loadShipArt = async (load: (src: string) => Promise<Texture>): Promise<ShipArt> => {
  const [side, stern, sail, wall] = await Promise.all([sideImg, sternImg, sailImg, wallImg].map((i) => load(i.src)));
  return { side, stern, sail, wall };
};

const INK = '#0c1030', NAVY = '#17406f', RED = '#e2231a', GOLD = '#e59a22', WOOD = '#d98b2b';
const K = 0.0072;                       // 設計図 1px の大きさ
const X = (px: number) => (px - 262) * K; // 前が +x
const Y = (py: number) => (672 - py) * K; // 672 が水面
const SIDE = { x: 30, y: 425, w: 460, h: 275 }; // ship_side.webp が設計図のどこか

/** 船体の輪切り：[前後, 船べり, 船底, 半分の幅] */
const RIBS = [
  [40, 499, 545, 0.52], [58, 505, 598, 0.6], [92, 513, 658, 0.68], [150, 522, 688, 0.76], [230, 528, 694, 0.8],
  [310, 524, 692, 0.75], [368, 509, 688, 0.62], [418, 480, 664, 0.42], [454, 447, 618, 0.22], [477, 432, 540, 0.05],
];
const BULGE = [1, 1.05, 1.02, 0.86, 0.45]; // 船べりから船底までのふくらみ

type P3 = [number, number, number];
function grid(rows: P3[][], uv: (p: P3, r: number, c: number) => [number, number], flip = false): BufferGeometry {
  const pos: number[] = [], uvs: number[] = [], idx: number[] = [], n = rows[0].length;
  rows.forEach((row, r) => row.forEach((p, c) => { pos.push(...p); uvs.push(...uv(p, r, c)); }));
  for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < n - 1; c++) {
    const a = r * n + c, b = a + 1, d = a + n, e = d + 1;
    idx.push(...(flip ? [a, d, b, b, d, e] : [a, b, d, b, e, d]));
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function buildShip(art: ShipArt) {
  const ship = new Group();
  const flat = (color: string) => new MeshLambertMaterial({ color });
  const ink = new MeshBasicMaterial({ color: INK, side: BackSide });
  /** 部品を足す。黒い輪郭は、面を外へ t だけ押し出した裏面 */
  const add = (geo: BufferGeometry, mat: MeshLambertMaterial, t = 0.035, to: Group = ship, at?: P3) => {
    const me = new Mesh(geo, mat);
    me.castShadow = true;
    if (at) me.position.set(...at);
    if (t) {
      const g = geo.clone(), p = g.attributes.position, n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * t, p.getY(i) + n.getY(i) * t, p.getZ(i) + n.getZ(i) * t);
      me.add(new Mesh(g, ink));
    }
    to.add(me);
    return me;
  };
  const paint = (w: number, h: number, fn: (g: CanvasRenderingContext2D) => void) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')!);
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
    return new MeshLambertMaterial({ map: t, side: DoubleSide });
  };

  /* 船体：真横の絵を左右から映す */
  const sideMat = new MeshLambertMaterial({ map: art.side });
  for (const s of [1, -1]) {
    const rows = RIBS.map(([px, top, bot, w]) => BULGE.map((b, i): P3 => [X(px), Y(top + (bot - top) * (i / 4)), w * b * s]));
    add(grid(rows, ([x, y]) => [(x / K + 262 - SIDE.x) / SIDE.w, 1 - (672 - y / K - SIDE.y) / SIDE.h], s < 0), sideMat, 0.045);
  }
  const [spx, stop, sbot, sw] = RIBS[0];
  const back = [0, 1, 2, 3, 4].map((i) => [-1, 1].map((s): P3 => [X(spx), Y(stop + ((sbot + 40 - stop) * i) / 4), sw * BULGE[i] * s]));
  add(grid(back, (_p, r, c) => [c * 0.84 + 0.08, 1 - r / 4], true), new MeshLambertMaterial({ map: art.stern, side: DoubleSide }), 0);

  /* 甲板 */
  const deck = RIBS.map(([px, top, , w]) => [-1, 1].map((s): P3 => [X(px), Y(top) - 0.07, w * 0.97 * s]));
  add(grid(deck, ([x, , z]) => [(x + 1.7) / 3.4, z + 0.5]), paint(256, 128, (g) => {
    g.fillStyle = '#eda33c'; g.fillRect(0, 0, 256, 128);
    g.fillStyle = INK; for (let i = 0; i <= 8; i++) g.fillRect(0, i * 16, 256, 2.5);
  }), 0);

  /* 手すり */
  for (const s of [1, -1]) for (const [from, to] of [[0, 4], [5, 7]]) {
    const pts = RIBS.slice(from, to + 1).map(([px, top, , w]) => new Vector3(X(px), Y(top) + 0.24, w * 0.95 * s));
    add(new TubeGeometry(new CatmullRomCurve3(pts), 14, 0.042, 6), flat(WOOD), 0.022);
    for (const p of pts) add(new CylinderGeometry(0.035, 0.035, 0.26, 6), flat(WOOD), 0.02, ship, [p.x, p.y - 0.12, p.z]);
  }

  /* 反り上がったへさきと、ちょうちん */
  const prow = new CatmullRomCurve3([[425, 485], [452, 440], [468, 390], [480, 350], [496, 328], [512, 334], [514, 350]].map(([x, y]) => new Vector3(X(x), Y(y), 0)));
  const SEG = 26, RAD = 8;
  const neck = new TubeGeometry(prow, SEG, 1, RAD), np = neck.attributes.position, c = new Vector3();
  for (let i = 0; i <= SEG; i++) {
    prow.getPointAt(i / SEG, c);
    const r = 0.23 * (1 - i / SEG) ** 1.1 + 0.055;
    for (let j = 0; j <= RAD; j++) {
      const k = i * (RAD + 1) + j;
      np.setXYZ(k, c.x + (np.getX(k) - c.x) * r, c.y + (np.getY(k) - c.y) * r, (np.getZ(k)) * r * 0.75);
    }
  }
  add(neck, flat(NAVY), 0.035);
  const lamp = new Group();
  lamp.position.set(X(514), Y(350), 0);
  const glow = paint(64, 64, (g) => {
    g.fillStyle = '#ffc247'; g.fillRect(0, 0, 64, 64);
    g.fillStyle = INK; for (let i = 1; i < 6; i++) g.fillRect(0, i * 11 - 1, 64, 2.6);
  });
  glow.emissive.set('#a45a08');
  const ball = new SphereGeometry(0.23, 14, 10);
  add(ball, glow, 0.035, lamp, [0, -0.33, 0]);
  for (const y of [-0.12, -0.54]) add(new CylinderGeometry(0.11, 0.11, 0.07, 10), flat(NAVY), 0.02, lamp, [0, y, 0]);
  ship.add(lamp);

  /* 船室：赤い柱・丸窓の壁 */
  const floor = Y(520), cx = X(246), LX = 0.36, LZ = 0.36, HH = 0.52;
  const wall = new MeshLambertMaterial({ map: art.wall });
  add(new BoxGeometry(LX * 2, HH, LZ * 2), wall, 0.03, ship, [cx, floor + HH / 2, 0]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new CylinderGeometry(0.055, 0.055, HH, 8), flat(RED), 0.025, ship, [cx + 0.55 * sx, floor + HH / 2, 0.44 * sz]);

  /* 反り屋根：四隅が跳ね上がる */
  const roofMat = paint(128, 128, (g) => {
    g.fillStyle = '#1b4a80'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = INK; for (let i = 0; i <= 8; i++) g.fillRect(i * 16 - 2, 0, 4, 128);
    g.fillRect(0, 114, 128, 14);
  });
  const roof = new Group();
  roof.position.set(cx, floor + HH - 0.02, 0);
  for (let q = 0; q < 4; q++) {
    const long = q % 2 === 0; // 0・2 = 横の面、1・3 = 前後の面
    const rows = Array.from({ length: 7 }, (_, i) => {
      const t = i / 6, e = 1 - (1 - t) ** 1.7;
      const hx = 0.86 + (0.2 - 0.86) * e, hz = 0.74 + (0.02 - 0.74) * e;
      return Array.from({ length: 9 }, (_, j): P3 => {
        const u = j / 4 - 1, y = 0.56 * t ** 1.35 + 0.2 * Math.abs(u) ** 3 * (1 - t) ** 2;
        return long ? [u * hx, y, hz] : [hx, y, -u * hz];
      });
    });
    const side = new Group(); side.rotation.y = q >= 2 ? Math.PI : 0;
    add(grid(rows, (_p, r, k) => [k / 8, r / 6]), roofMat, 0.035, side);
    roof.add(side);
  }
  add(new CylinderGeometry(0.05, 0.05, 0.5, 8).rotateZ(Math.PI / 2), flat(NAVY), 0.025, roof, [0, 0.57, 0]);
  add(new SphereGeometry(0.085, 10, 8), flat(NAVY), 0.025, roof, [0.24, 0.62, 0]);
  ship.add(roof);

  /* マストと帆。帆はいつも紋が見える向きへ、風を受けるように回す */
  const mx = X(196);
  add(new CylinderGeometry(0.06, 0.075, 3.15, 9), flat(WOOD), 0.028, ship, [mx, floor + 1.5, 0]);
  add(new SphereGeometry(0.11, 10, 8), flat(GOLD), 0.028, ship, [mx, floor + 3.12, 0]);
  const rig = new Group();
  rig.position.set(mx, floor + 2.82, 0);
  const SW = 2.2, SH = 1.36;
  const cloth = new PlaneGeometry(SW, SH, 12, 8), cp = cloth.attributes.position;
  cloth.translate(0, -SH / 2 - 0.03, 0);
  for (let i = 0; i < cp.count; i++) {
    const u = (cp.getX(i) / SW) * 2, v = -cp.getY(i) / SH;
    cp.setZ(i, 0.1 + 0.36 * Math.sin(Math.min(1, v * 1.05) * Math.PI * 0.75) * (1 - 0.55 * u * u));
  }
  cloth.computeVertexNormals();
  const sail = new Mesh(cloth, new MeshLambertMaterial({ map: art.sail, alphaTest: 0.5, side: DoubleSide }));
  sail.castShadow = true;
  rig.add(sail);
  add(new CylinderGeometry(0.055, 0.055, SW + 0.2, 8).rotateZ(Math.PI / 2), flat(WOOD), 0.026, rig, [0, 0, 0.08]);
  ship.add(rig);

  /* 船尾の赤い旗（後ろへなびく） */
  const fx = X(66);
  add(new CylinderGeometry(0.035, 0.035, 1.15, 8), flat(GOLD), 0.022, ship, [fx, floor + 0.55, 0]);
  const flagGeo = new PlaneGeometry(0.62, 0.4, 8, 1); flagGeo.translate(-0.31, 0, 0);
  const flag = new Mesh(flagGeo, paint(96, 64, (g) => {
    g.fillStyle = RED; g.fillRect(0, 0, 96, 64);
    g.strokeStyle = INK; g.lineWidth = 9; g.strokeRect(0, 0, 96, 64);
  }));
  flag.position.set(fx, floor + 0.92, 0); flag.castShadow = true;
  ship.add(flag);

  ship.scale.setScalar(1.04);

  /** 毎コマの細かい動き：帆の向き・ちょうちんの揺れ・旗のはためき */
  const fp = flagGeo.attributes.position;
  const trim = (heading: number, t: number, speed: number) => {
    rig.rotation.y = heading + 0.3 * Math.cos(heading); // 船の向きを打ち消して、少しだけ進む側へひねる
    lamp.rotation.z = -speed * 0.05 + Math.sin(t * 2.1) * 0.12;
    for (let i = 0; i < fp.count; i++) fp.setZ(i, Math.sin(t * 6 + fp.getX(i) * 7) * 0.09 * -fp.getX(i) * 1.6);
    fp.needsUpdate = true;
  };
  return { ship, trim };
}
