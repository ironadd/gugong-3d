import { gatehouse, wallRuns } from './gates.js';
import {
  Vector3,
  CanvasTexture,
  RepeatWrapping,
  SRGBColorSpace,
  MeshStandardMaterial,
  DoubleSide,
  MeshBasicMaterial,
  Matrix4,
  Quaternion,
  Euler,
  BufferAttribute,
  BoxGeometry,
  PlaneGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  TubeGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  SphereGeometry,
  Shape,
  ShapeGeometry,
  Vector2,
  ExtrudeGeometry,
  Mesh,
  CircleGeometry,
  ConeGeometry,
  LatheGeometry,
  IcosahedronGeometry,
  Color,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createHeightMap } from './navigation.js';
import { finishRoof, columnLine, details, distribute } from './architecture.js';
import { northGateZ, southGateZ, cornerX } from './places.js';
export function createCity(scene, createCanvas = () => document.createElement('canvas')) {
  const terrain = createHeightMap(),
    Vec = Vector3;
  let noiseSeed = 43217;
  const surfaceNoise = () => (noiseSeed = (noiseSeed * 16807) % 2147483647) / 2147483647;
  function canvasTexture(i, e, t, n = true) {
    let r = createCanvas();
    ((r.width = i), (r.height = e), t(r.getContext('2d'), i, e));
    let s = new CanvasTexture(r);
    return (
      (s.wrapS = s.wrapT = RepeatWrapping),
      n && (s.colorSpace = SRGBColorSpace),
      (s.anisotropy = 4),
      s
    );
  }
  var yellowTiles = canvasTexture(64, 64, (i, e, t) => {
      let n = i.createLinearGradient(0, 0, e, 0);
      (n.addColorStop(0, '#8d5f0e'),
        n.addColorStop(0.12, '#d9a232'),
        n.addColorStop(0.42, '#ffd86e'),
        n.addColorStop(0.7, '#e2a834'),
        n.addColorStop(0.9, '#a8730f'),
        n.addColorStop(1, '#7d520b'),
        (i.fillStyle = n),
        i.fillRect(0, 0, e, t),
        (i.fillStyle = 'rgba(80,45,0,.28)'),
        i.fillRect(0, t - 5, e, 5));
    }),
    greenTiles = canvasTexture(64, 64, (i, e, t) => {
      let n = i.createLinearGradient(0, 0, e, 0);
      (n.addColorStop(0, '#1f4a2a'),
        n.addColorStop(0.4, '#5fa86a'),
        n.addColorStop(0.75, '#3d8150'),
        n.addColorStop(1, '#173a20'),
        (i.fillStyle = n),
        i.fillRect(0, 0, e, t),
        (i.fillStyle = 'rgba(0,30,0,.3)'),
        i.fillRect(0, t - 5, e, 5));
    }),
    doorTexture = canvasTexture(128, 128, (i, e, t) => {
      ((i.fillStyle = '#6e1a13'), i.fillRect(0, 0, e, t));
      for (let n = 0; n < 2; n++) {
        let r = 8 + n * 58,
          s = 54;
        ((i.fillStyle = '#a3302a'),
          i.fillRect(r, 6, s, t - 10),
          (i.strokeStyle = '#e0b04f'),
          (i.lineWidth = 2),
          i.strokeRect(r + 4, 10, s - 8, 70),
          i.save(),
          i.beginPath(),
          i.rect(r + 5, 11, s - 10, 68),
          i.clip(),
          (i.strokeStyle = 'rgba(240,200,110,.85)'),
          (i.lineWidth = 1.3));
        for (let a = -10; a < 20; a++)
          (i.beginPath(),
            i.moveTo(r + a * 7, 11),
            i.lineTo(r + a * 7 + 68, 79),
            i.stroke(),
            i.beginPath(),
            i.moveTo(r + a * 7 + 68, 11),
            i.lineTo(r + a * 7, 79),
            i.stroke());
        (i.restore(), (i.strokeStyle = '#d9a441'), i.strokeRect(r + 6, 88, s - 12, 28));
      }
    }),
    em = canvasTexture(128, 32, (i, e, t) => {
      ((i.fillStyle = '#1f4f68'),
        i.fillRect(0, 0, e, t),
        (i.fillStyle = '#2f7f5d'),
        i.fillRect(0, 0, e, 13));
      for (let n = 0; n < 4; n++)
        ((i.fillStyle = n % 2 ? '#2f6aa3' : '#348a63'), i.fillRect(n * 32 + 4, 14, 24, 14));
      ((i.fillStyle = '#e8b54d'),
        i.fillRect(0, 12, e, 2),
        i.fillRect(0, 29, e, 3),
        (i.fillStyle = '#f0c86a'));
      for (let n = 0; n < 8; n++) (i.beginPath(), i.arc(n * 16 + 8, 6, 3, 0, 7), i.fill());
    }),
    pavingTexture = canvasTexture(256, 256, (i, e, t) => {
      ((i.fillStyle = '#b9ad97'), i.fillRect(0, 0, e, t));
      let n = i.getImageData(0, 0, e, t);
      for (let r = 0; r < n.data.length; r += 4) {
        let s = (surfaceNoise() - 0.5) * 18;
        ((n.data[r] += s), (n.data[r + 1] += s), (n.data[r + 2] += s));
      }
      (i.putImageData(n, 0, 0), (i.strokeStyle = 'rgba(120,105,85,.35)'), (i.lineWidth = 1.5));
      for (let r = 0; r < 8; r++) {
        (i.beginPath(), i.moveTo(0, r * 32), i.lineTo(e, r * 32), i.stroke());
        for (let s = 0; s < 4; s++) {
          let a = s * 64 + (r % 2) * 32;
          (i.beginPath(), i.moveTo(a, r * 32), i.lineTo(a, r * 32 + 32), i.stroke());
        }
      }
    }),
    standard = (i) =>
      new MeshStandardMaterial(
        Object.assign(
          {
            roughness: 0.85,
            metalness: 0,
            envMapIntensity: 0.45,
          },
          i,
        ),
      ),
    materials = {
      roof: standard({
        map: yellowTiles,
        roughness: 0.42,
        metalness: 0.05,
        side: DoubleSide,
        envMapIntensity: 0.9,
      }),
      roofG: standard({
        map: greenTiles,
        roughness: 0.42,
        metalness: 0.05,
        side: DoubleSide,
      }),
      roofUnder: standard({
        color: 2841686,
        roughness: 0.9,
        side: DoubleSide,
      }),
      ridge: standard({
        color: 14261803,
        roughness: 0.4,
        metalness: 0.05,
      }),
      red: standard({
        color: 10693668,
        roughness: 0.8,
      }),
      col: standard({
        color: 0x812114,
        roughness: 0.6,
      }),
      gable: standard({
        color: 9380892,
        roughness: 0.8,
        side: DoubleSide,
      }),
      door: standard({
        map: doorTexture,
        roughness: 0.7,
        emissive: 0,
      }),
      band: standard({
        map: em,
        roughness: 0.8,
      }),
      terrace: standard({ color: 0xb0a99a, roughness: 0.94, envMapIntensity: 0.19 }),
      carving: standard({ color: 0xc9bfb1, map: pavingTexture, roughness: 0.87 }),
      marble: standard({
        color: 0xcfc5b6,
        roughness: 0.65,
      }),
      stone: standard({
        map: pavingTexture,
        roughness: 0.95,
      }),
      cityWall: standard({
        color: 10114374,
        roughness: 0.95,
      }),
      earth: standard({
        color: 9344120,
        roughness: 1,
      }),
      grass: standard({
        color: 7309900,
        roughness: 1,
      }),
      hill: standard({
        color: 6127173,
        roughness: 1,
        flatShading: true,
        envMapIntensity: 0.25,
      }),
      water: standard({
        color: 3895168,
        roughness: 0.12,
        metalness: 0.1,
        envMapIntensity: 1.2,
      }),
      gold: standard({
        color: 15777621,
        roughness: 0.25,
        metalness: 0.85,
      }),
      dark: standard({
        color: 1969931,
        roughness: 1,
      }),
      road: standard({
        color: 7829370,
        roughness: 1,
      }),
      hwall: standard({
        color: 11183773,
        roughness: 1,
      }),
      hroof: standard({
        color: 6975092,
        roughness: 0.9,
      }),
      trunk: standard({
        color: 5914672,
        roughness: 1,
      }),
      leaf: standard({
        color: 16777215,
        roughness: 0.95,
        flatShading: true,
        envMapIntensity: 0.25,
      }),
    },
    pickMaterial = new MeshBasicMaterial({
      visible: false,
    }),
    pieces = {},
    instances = {},
    transform = (i = 0, e = 0, t = 0, n = 0, r = 1, s = 1, a = 1) =>
      new Matrix4().compose(
        new Vec(i, e, t),
        new Quaternion().setFromEuler(new Euler(0, n, 0)),
        new Vec(r, s, a),
      ),
    compose = (i, e) => new Matrix4().multiplyMatrices(i, e),
    identityFrame = new Matrix4();
  function addGeometry(i, e, t) {
    if (t) e.applyMatrix4(t);
    e.computeBoundingBox();
    terrain.include(e.boundingBox);
    if (e.index) e = e.toNonIndexed();
    for (let n of Object.keys(e.attributes))
      ['position', 'normal', 'uv'].includes(n) || e.deleteAttribute(n);
    (e.attributes.uv ||
      e.setAttribute('uv', new BufferAttribute(new Float32Array(e.attributes.position.count * 2), 2)),
      e.attributes.normal || e.computeVertexNormals(),
      (pieces[i] || (pieces[i] = [])).push(e));
  }
  var instance = (i, e) => (instances[i] || (instances[i] = [])).push(e);
  function box(i, e, t, n, r, s, a, o, l = 0) {
    let c = new BoxGeometry(s, a, o);
    if (l) {
      let h = c.attributes.uv,
        d = [o, o, s, s, s, s];
      for (let u = 0; u < 24; u++) h.setX(u, (h.getX(u) * d[u >> 2]) / l);
    }
    (c.translate(t, n + a / 2, r), addGeometry(i, c, e));
  }
  function beam(i, e, t, n, r, s) {
    let a = new Vec().subVectors(n, t),
      o = a.length();
    if (o < 0.001) return;
    let l = a.divideScalar(o),
      c = new Vec().crossVectors(l, new Vec(0, 1, 0)).normalize(),
      h = new Vec().crossVectors(c, l),
      d = new Matrix4().makeBasis(l, h, c);
    (d.setPosition(
      t
        .clone()
        .add(n)
        .multiplyScalar(0.5)
        .addScaledVector(h, r / 2),
    ),
      addGeometry(i, new BoxGeometry(o, r, s), compose(e, d)));
  }
  function balustrade(i, e, t, n = [], r = 1.15, s = 0.72, a = 2.3) {
    let o = e.length,
      l = t ? o : o - 1;
    for (let c = 0; c < l; c++) {
      let h = e[c],
        d = e[(c + 1) % o],
        u = Math.max(1, Math.round(h.distanceTo(d) / a));
      for (let p = 0; p < u; p++) {
        let g = h.clone().lerp(d, p / u),
          y = h.clone().lerp(d, (p + 1) / u),
          _ = g.clone().add(y).multiplyScalar(0.5);
        n.some((f) => Math.abs(_.x - f[0]) < f[2] && Math.abs(_.z - f[1]) < f[3]) ||
          (beam('marble', i, g, y, s, 0.22),
          instance('post', compose(i, transform(g.x, g.y, g.z, 0, 1, r, 1))),
          p === u - 1 && instance('post', compose(i, transform(y.x, y.y, y.z, 0, 1, r, 1))));
      }
    }
  }
  function facade(i, e, t, n, r, s) {
    let a = new PlaneGeometry(e, t),
      o = a.attributes.uv;
    for (let l = 0; l < o.count; l++) o.setX(l, o.getX(l) * s);
    (a.translate(0, n + t / 2, r), addGeometry('door', a, i));
  }
  function roofProfile(i) {
    let e = i.a,
      t = i.b,
      n = i.H,
      r = i.p ?? 1.6,
      s = i.lift ?? t * 0.12,
      a = i.k ?? 1,
      o = i.sg ?? t,
      l = i.sMax ?? t,
      c = i.thick ?? Math.max(0.3, t * 0.035),
      h = i.nu ?? 8,
      d = i.nv ?? 10,
      u = (I, R, U) => {
        let B = Math.min(1, I / l),
          O = Math.min(1, Math.abs(R) / e),
          W = Math.min(1, Math.abs(U) / t);
        return n * Math.pow(B, r) + s * Math.pow(O * W, 4) * (1 - B) * (1 - B);
      },
      p = [],
      g = [],
      y = [],
      _ = [],
      f = (I, R) => {
        let U = [],
          B = [],
          O = [],
          W = [];
        for (let H = 0; H <= h; H++) {
          let G = (R * H) / h;
          for (let X = 0; X <= d; X++) {
            let ie = -1 + (2 * X) / d,
              [re, oe, _e] = I(G, ie),
              ee = u(G, re, oe);
            (U.push(re, ee, oe), B.push(re, ee - c, oe), O.push(_e / 1.25, G / 1.25));
          }
        }
        for (let H = 0; H < h; H++)
          for (let G = 0; G < d; G++) {
            let X = H * (d + 1) + G;
            W.push(X, X + d + 1, X + 1, X + 1, X + d + 1, X + d + 2);
          }
        for (let [H, G] of [
          [U, p],
          [B, g],
        ]) {
          let X = new BufferGeometry();
          (X.setAttribute('position', new Float32BufferAttribute(H, 3)),
            X.setAttribute('uv', new Float32BufferAttribute(O, 2)),
            X.setIndex(W),
            X.computeVertexNormals(),
            G.push(X));
        }
      },
      x = Math.min(o, l);
    for (let I of [1, -1])
      (f((R, U) => {
        let B = e - Math.min(R, o) * a;
        return [U * B, I * (t - R), U * B];
      }, l),
        f((R, U) => {
          let B = t - R;
          return [I * (e - R * a), U * B, U * B];
        }, x));
    if (o < l - 1e-6)
      for (let I of [1, -1]) {
        let R = I * (e - o * a) * 0.995,
          U = [],
          B = 6;
        for (let G = 0; G <= B; G++) {
          let X = o + ((l - o) * G) / B;
          U.push([t - X, u(X, R, t - X)]);
        }
        for (let G = B - 1; G >= 0; G--) {
          let X = o + ((l - o) * G) / B;
          U.push([-(t - X), u(X, R, t - X)]);
        }
        let O = u(o, R, t - o) - c,
          W = [];
        for (let G = 0; G < U.length - 1; G++)
          W.push(R, O, 0, R, U[G][1] - c * 0.5, U[G][0], R, U[G + 1][1] - c * 0.5, U[G + 1][0]);
        let H = new BufferGeometry();
        (H.setAttribute('position', new Float32BufferAttribute(W, 3)),
          H.computeVertexNormals(),
          y.push(H));
      }
    let v = i.R ?? Math.max(0.16, t * 0.03),
      m = (I) => _.push(new TubeGeometry(new CatmullRomCurve3(I), 10, v, 4, false));
    for (let I of [1, -1])
      for (let R of [1, -1]) {
        let U = [];
        for (let O = 0; O <= 6; O++) {
          let W = (x * O) / 6,
            H = I * (e - W * a),
            G = R * (t - W);
          U.push(new Vec(H, u(W, H, G) + v * 0.6, G));
        }
        // Ten stylised ceramic figures per hip of the Hall of Supreme Harmony.
        // Use the same spline as the ridge so each body meets the glazed cap.
        if (i.procession) {
          const path = new CatmullRomCurve3(U);
          for (let j = 0; j < 10; j++) {
            const pos = path.getPointAt(0.044 + j * 0.042);
            const body = new SphereGeometry(0.34, 7, 5).scale(1, 0.99, 1.46).rotateY(I * R * 0.78);
            _.push(body.translate(pos.x, pos.y + v + 0.2, pos.z));
            _.push(
              new SphereGeometry(0.22, 6, 4).translate(
                pos.x + 0.22 * I,
                pos.y + v + 0.52,
                pos.z + 0.22 * R,
              ),
            );
            _.push(
              new ConeGeometry(0.116, 0.34, 5).translate(
                pos.x + 0.25 * I,
                pos.y + v + 0.8,
                pos.z + 0.25 * R,
              ),
            );
          }
        }
        if ((m(U), o < l - 1e-6)) {
          let O = I * (e - o * a),
            W = [];
          for (let H = 0; H <= 6; H++) {
            let G = o + ((l - o) * H) / 6,
              X = R * (t - G);
            W.push(new Vec(O, u(G, O, X) + v * 0.6, X));
          }
          m(W);
        }
      }
    let M = l >= t - 1e-6,
      b = u(l, 0, t - l),
      E = e - Math.min(o, l) * a;
    if (M && E > 0.05) {
      _.push(new BoxGeometry(2 * E + v * 2, v * 3.4, v * 2.4).translate(0, b + v * 1.2, 0));
      // Upturned end ornaments instead of square stops.
      for (const sign of [-1, 1]) {
        const curve = new CatmullRomCurve3(
          [
            [0, 1.2],
            [0.8, 3],
            [0.4, 5.4],
            [-1, 6.3],
            [-1.8, 5.8],
          ].map(([x, y]) => new Vec(sign * (E + x * v), b + y * v, 0)),
        );
        _.push(new TubeGeometry(curve, 10, 1.17 * v, 7, false));
        _.push(new SphereGeometry(1.55 * v, 8, 6).translate(sign * E, b + 2.9 * v, 0));
      }
    }
    return {
      top: p,
      under: g,
      gable: y,
      ridge: _,
      topY: b + (M ? v * 2.9 : 0),
    };
  }
  function tiledRoof(i, e, t, n = 'roof') {
    let r = roofProfile(e),
      s = compose(i, transform(0, t, 0));
    finishRoof(r, e, s, addGeometry, 'ridge');
    return (
      r.top.forEach((a) => addGeometry(n, a, s)),
      r.under.forEach((a) => addGeometry('roofUnder', a, s)),
      r.gable.forEach((a) => addGeometry('gable', a, s)),
      r.ridge.forEach((a) => addGeometry('ridge', a, s)),
      t + r.topY
    );
  }
  function finial(i, e, t) {
    (addGeometry(
      'gold',
      new CylinderGeometry(t * 0.35, t * 0.6, t * 1.2, 8).translate(0, e + t * 0.4, 0),
      i,
    ),
      addGeometry('gold', new SphereGeometry(t * 0.7, 10, 8).translate(0, e + t * 1.5, 0), i));
  }
  // Painted boards and coffered friezes occupy the gap between the two roofs.
  function inscription(frame, label, base, depth, width, height) {
    const id = 'tablet-' + label;
    if (!materials[id]) {
      const texture = canvasTexture(512, 192, (ctx, w, h) => {
        ctx.fillStyle = '#24180d';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#0a233d';
        ctx.fillRect(8, 8, w - 16, h - 16);
        ctx.strokeStyle = '#d5a143';
        ctx.lineWidth = 6;
        ctx.strokeRect(12, 12, w - 24, h - 24);
        ctx.lineWidth = 2;
        ctx.strokeRect(22, 22, w - 44, h - 44);
        ctx.font = 'bold 111px KaiTi, STKaiti, serif';
        ctx.fillStyle = '#ffd580';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        Array.from(label)
          .reverse()
          .forEach((glyph, index) => {
            ctx.fillText(glyph, ((index + 1) * w) / (label.length + 1), h * 0.53);
          });
      });
      materials[id] = standard({ map: texture, roughness: 0.65 });
    }
    const h = height * 0.83,
      w = Math.min(h * 2.7, width * 0.31);
    const y = base + height * 0.53,
      z = depth * 0.5;
    box('band', frame, 0, base + 0.06, z + 0.11, width * 0.99, height * 0.94, 0.2, 4.6);
    box('gold', frame, 0, base + 0.04, z + 0.15, width, 0.1, 0.23);
    box('gable', frame, 0, y - h / 2, z + 0.34, w + 0.24, h, 0.32);
    addGeometry(id, new PlaneGeometry(w, h).translate(0, y, z + 0.512), frame);
  }
  function hall(i, e) {
    let t = e.w,
      n = e.d,
      r = e.h,
      s = e.roof || 'wd',
      a = e.bays || Math.max(3, Math.round(t / 5) | 1),
      o = e.ov ?? Math.max(1.6, Math.min(n * 0.2, 6)),
      l = e.det ?? 1,
      c = l ? 8 : 5,
      h = l ? 10 : 6,
      d = e.roofMat || 'roof',
      u = 0;
    if (
      (e.base &&
        (box(e.baseMat || 'marble', i, 0, 0, 0, t + o * 1.5, e.base, n + o * 1.5), (u = e.base)),
      box('red', i, 0, u, 0, t, r, n),
      facade(i, t * 0.97, r * 0.84, u, n / 2 + 0.06, a),
      facade(compose(i, transform(0, 0, 0, Math.PI)), t * 0.97, r * 0.84, u, n / 2 + 0.06, a),
      e.cols !== false)
    ) {
      columnLine(
        {
          frame: i,
          width: t,
          depth: n,
          height: r,
          base: u,
          bays: a,
          radius: Math.max(0.25, r * 0.054),
          back: true,
          ornate: l > 0,
        },
        (key, frame, x, y, z, w, h, depth) =>
          instance(key, compose(frame, transform(x, y, z, 0, w, h, depth))),
      );
    }
    let p = Math.max(0.5, r * 0.16);
    box('band', i, 0, u + r, 0, t + 0.5, p, n + 0.5, 3);
    let g = u + r + p,
      y = t / 2 + o,
      _ = n / 2 + o;
    if (e.dbl) {
      let x = Math.max(1.2, Math.min(n * 0.12, 3.5)),
        v = o + x,
        m = v * 0.5,
        M = g - 0.35;
      tiledRoof(
        i,
        {
          a: y,
          b: _,
          H: m,
          sMax: v,
          lift: _ * 0.07,
          nu: Math.max(4, c - 3),
          nv: h,
        },
        M,
        d,
      );
      let b = t - 2 * x,
        E = n - 2 * x,
        I = r * 0.34,
        R = M + m - 0.25;
      if (e.tablet) inscription(i, e.tablet, R, E, b, I);
      (box('red', i, 0, R, 0, b, I, E),
        box('band', i, 0, R + I, 0, b + 0.5, p, E + 0.5, 3),
        (g = R + I + p),
        (y = b / 2 + o),
        (_ = E / 2 + o));
    }
    let f;
    if (s === 'cj') {
      let x = Math.max(y, _);
      ((f = tiledRoof(
        i,
        {
          a: x,
          b: x,
          H: x * 0.85,
          nu: c,
          nv: h,
          lift: x * 0.12,
        },
        g - 0.35,
        d,
      )),
        finial(i, f, Math.max(0.6, x * 0.08)));
    } else if (s === 'xs')
      f = tiledRoof(
        i,
        {
          a: y,
          b: _,
          H: _ * 0.68,
          k: 1,
          sg: _ * 0.42,
          nu: c,
          nv: h,
        },
        g - 0.35,
        d,
      );
    else {
      let x = Math.max(y - _, y * 0.42);
      f = tiledRoof(
        i,
        {
          a: y,
          b: _,
          H: _ * 0.66,
          procession: e.tablet === '太和殿',
          k: (y - x) / _,
          nu: c,
          nv: h,
        },
        g - 0.35,
        d,
      );
    }
    // Split the broad red facade into bays below the eaves.
    if (l && e.cols !== false) {
      for (const side of [-1, 1]) {
        const z = side * (n * 0.5 + 0.19);
        box('band', i, 0, u + r * 0.851, z, t, r * 0.148, 0.23, 3.75);
        box('gold', i, 0, u + r * 0.836, z, t, 0.09, 0.25);
        for (let k = 0; k < a; k++) {
          const x = -t * 0.5 + ((k + 0.5) * t) / a;
          box('col', i, x, u, z - side * 0.085, 0.12, r * 0.834, 0.105);
        }
      }
    }
    return f;
  }
  function wallPanel(frame, width, depth, height, openings, body = 'red') {
    gatehouse({
      frame,
      width,
      depth,
      height: height - 0.5,
      openings,
      body,
      trim: 'terrace',
      add: addGeometry,
    });
    box('marble', frame, 0, height - 0.5, 0, width + 0.5, 0.6, depth + 0.5);
  }
  function wall(i, e, t, n, r, s = 6.5, a = 1.6) {
    let o = new Vec(e, 0, t),
      l = new Vec(n, 0, r),
      c = new Vec().subVectors(l, o).normalize();
    beam('red', i, o, l, s, a);
    let h = o.clone().addScaledVector(c, -0.4).setY(s),
      d = l.clone().addScaledVector(c, 0.4).setY(s);
    (beam('ridge', i, h, d, 0.45, a + 1.1),
      beam('ridge', i, h.clone().setY(s + 0.45), d.clone().setY(s + 0.45), 0.4, 0.5));
  }
  function gateWall(i, e, t, n, r, s = 7, a = 4, o) {
    let l = n - e,
      c = r - t,
      h = Math.hypot(l, c);
    hall(compose(i, transform((e + n) / 2, 0, (t + r) / 2, Math.atan2(-c, l))), {
      w: h,
      d: s,
      h: a,
      roof: 'wd',
      cols: false,
      bays: Math.round(h / 4),
      det: 0,
      base: 0.5,
      roofMat: o,
    });
  }
  function buildTerrace(i, e, t, n, r) {
    let s = new Shape(e.map(([o, l]) => new Vector2(o, -l))),
      a = new ExtrudeGeometry(s, {
        depth: n,
        bevelEnabled: false,
      });
    (a.rotateX(-Math.PI / 2),
      a.translate(0, t, 0),
      addGeometry('terrace', a, i),
      balustrade(
        i,
        e.map(([o, l]) => new Vec(o, t + n, l)),
        true,
        r,
      ));
  }
  function terraceOutline(i, e, t, n, r, s, a) {
    return [
      [-i / 2, e],
      [i / 2, e],
      [i / 2, t],
      [n / 2, t],
      [n / 2, r],
      [s / 2, r],
      [s / 2, a],
      [-s / 2, a],
      [-s / 2, r],
      [-n / 2, r],
      [-n / 2, t],
      [-i / 2, t],
    ];
  }
  // The central stone ramp and the two stair flights share the same incline.
  function terraceStairs(i, e, t, n, r, s, a) {
    const count = Math.ceil(r / 0.21),
      run = 3.9,
      tread = run / count;
    const frame = compose(i, transform(e, n, t, a));
    const middle = s * 0.27,
      lane = (s - middle) / 2;
    for (const sign of [-1, 1]) {
      for (let step = 0; step < count; step++) {
        const top = (r * (count - step)) / count,
          z = (step + 0.5) * tread;
        box('terrace', frame, (sign * (middle + lane)) / 2, 0, z, lane, top, tread);
        box('marble', frame, (sign * (middle + lane)) / 2, top, z, lane, 0.038, tread);
      }
      for (const x of [s / 2, middle / 2]) {
        beam('marble', frame, new Vec(sign * x, r + 0.06, 0), new Vec(sign * x, 0.06, run), 0.22, 0.26);
      }
      for (let k = 0; k <= 3; k++) {
        const y = r * (1 - k / 3);
        instance('post', compose(frame, transform((sign * s) / 2, y, (k * run) / 3, 0, 1, 1.05, 1)));
      }
      beam(
        'marble',
        frame,
        new Vec((sign * s) / 2, r + 0.84, 0),
        new Vec((sign * s) / 2, 0.84, run),
        0.16,
        0.2,
      );
    }
    beam('carving', frame, new Vec(0, r, 0), new Vec(0, 0.03, run), 0.14, middle);
  }
  function perimeterWall(i, e, t, n, r, s) {
    let l = new Vec(i, 0, e),
      c = new Vec(t, 0, n);
    const gates = [
      [new Vec(0, 0, southGateZ), 63],
      [new Vec(0, 0, northGateZ), 24],
      [new Vec(-cornerX, 0, 200), 20],
      [new Vec(cornerX, 0, 200), 20],
    ];
    (wallRuns(l, c, gates, (start, end) => beam('cityWall', identityFrame, start, end, 10, 8)),
      beam(
        'red',
        identityFrame,
        l.clone().add(new Vec(-r * 3.6, 10, -s * 3.6)),
        c.clone().add(new Vec(-r * 3.6, 10, -s * 3.6)),
        0.9,
        0.6,
      ));
    let h = l.distanceTo(c),
      d = Math.floor(h / 3.2),
      u = Math.atan2(-(n - e), t - i);
    for (let p = 0; p < d; p++) {
      let g = (p + 0.5) / d;
      instance('crenel', transform(i + (t - i) * g + r * 3.6, 10, e + (n - e) * g + s * 3.6, u));
    }
  }
  function cornerTower(i) {
    (box('marble', i, 0, 0, 0, 22, 0.8, 22),
      balustrade(
        i,
        [
          [-11, -11],
          [11, -11],
          [11, 11],
          [-11, 11],
        ].map(([r, s]) => new Vec(r, 0.8, s)),
        true,
        [],
        1,
        0.6,
        2,
      ));
    let e = 0.8;
    box('red', i, 0, e, 0, 11, 7, 11);
    for (let r of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      let s = compose(i, transform(0, 0, 0, r));
      (box('red', s, 0, e, 7, 7, 5.2, 3.2),
        facade(s, 6.6, 4.4, e, 8.66, 3),
        box('band', s, 0, e + 5.2, 7, 7.4, 0.7, 3.6, 3),
        tiledRoof(
          compose(s, transform(0, 0, 6.6, Math.PI / 2)),
          {
            a: 5.2,
            b: 4.7,
            H: 2.9,
            k: 1,
            sg: 1.6,
            nu: 5,
            nv: 6,
            lift: 0.7,
          },
          e + 5.6,
        ));
    }
    (tiledRoof(
      i,
      {
        a: 8.6,
        b: 8.6,
        H: 2.1,
        sMax: 3.8,
        nu: 4,
        nv: 8,
        lift: 0.9,
      },
      e + 7.3,
    ),
      box('red', i, 0, e + 9.1, 0, 9.4, 2.6, 9.4),
      box('band', i, 0, e + 11.7, 0, 9.8, 0.7, 9.8, 3));
    let t = e + 12.1;
    tiledRoof(
      i,
      {
        a: 9.4,
        b: 6.4,
        H: 4.4,
        k: 1,
        sg: 2.5,
        nu: 6,
        nv: 8,
        lift: 1,
      },
      t,
    );
    let n = tiledRoof(
      compose(i, transform(0, 0, 0, Math.PI / 2)),
      {
        a: 9.4,
        b: 6.4,
        H: 4.4,
        k: 1,
        sg: 2.5,
        nu: 6,
        nv: 8,
        lift: 1,
      },
      t,
    );
    finial(i, n - 0.2, 0.9);
  }
  function tree(i, e, t = 1, n = 0, r = 0) {
    (instance('trunk', transform(i, n, e, 0, t, t * 2.6, t)),
      r === 1
        ? instance('cone', transform(i, n + t * 1.6, e, surfaceNoise() * 6, t * 2.2, t * 6.5, t * 2.2))
        : instance('leaf', transform(i, n + t * 3.6, e, surfaceNoise() * 6, t * 2.8, t * 2.4, t * 2.8)));
  }
  var seed = 20261008,
    random = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    hits = [];
  function hotspot(i, e, t, n, r, s, a) {
    let o = new Mesh(new BoxGeometry(r, s, a), pickMaterial);
    (o.position.set(e, t, n), (o.userData.id = i), hits.push(o), scene.add(o));
  }
  function buildCity() {
    addGeometry('earth', new PlaneGeometry(9e3, 9e3).rotateX(-Math.PI / 2).translate(0, -0.6, 0));
    let i = (m, M, b, E, I = 0, R = 'stone') => {
      let U = new PlaneGeometry(b - m, E - M),
        B = U.attributes.uv;
      for (let O = 0; O < B.count; O++)
        B.setXY(O, (B.getX(O) * (b - m)) / 10, (B.getY(O) * (E - M)) / 10);
      (U.rotateX(-Math.PI / 2), U.translate((m + b) / 2, I, (M + E) / 2), addGeometry(R, U));
    };
    (i(-cornerX - 8, northGateZ - 6, cornerX + 8, southGateZ + 6),
      i(-75, southGateZ + 6, 75, 650),
      i(-170, 690, 170, 1300, -0.3, 'stone'),
      addGeometry('road', new PlaneGeometry(5e3, 60).rotateX(-Math.PI / 2).translate(0, -0.45, 724)),
      box('marble', identityFrame, 0, 0, -100, 5, 0.18, 760),
      box('marble', identityFrame, 0, 0, 470, 6, 0.18, 340));
    let e = 8,
      t = 50,
      n = cornerX + 4 + e,
      r = n + t,
      s = northGateZ - 4 - e,
      a = s - t,
      o = southGateZ + 4 + e,
      l = o + t,
      c = (m, M, b, E) =>
        addGeometry(
          'water',
          new PlaneGeometry(Math.abs(b - m), Math.abs(E - M))
            .rotateX(-Math.PI / 2)
            .translate((m + b) / 2, -0.25, (M + E) / 2),
        );
    (c(-r, a, r, s), c(n, s, r, o), c(-r, s, -n, o), c(-r, o, -70, l), c(70, o, r, l));
    for (let m of [
      [-r, a, r, a],
      [-r, a, -r, l],
      [r, a, r, l],
      [-r, l, -70, l],
      [70, l, r, l],
    ])
      beam('cityWall', identityFrame, new Vec(m[0], -0.6, m[1]), new Vec(m[2], -0.6, m[3]), 0.9, 1.2);
    for (let m = a - 8; m < l + 8; m += 13) (tree(r + 7, m, 1.1), tree(-r - 7, m, 1.1));
    for (let m = -r; m < r; m += 13) (tree(m, a - 7, 1.1), Math.abs(m) > 80 && tree(m, l + 7, 1.1));
    (perimeterWall(-cornerX, southGateZ, cornerX, southGateZ, 0, 1),
      perimeterWall(-cornerX, northGateZ, cornerX, northGateZ, 0, -1),
      perimeterWall(cornerX, northGateZ, cornerX, southGateZ, 1, 0),
      perimeterWall(-cornerX, northGateZ, -cornerX, southGateZ, -1, 0));
    for (let [m, M] of [
      [cornerX, southGateZ],
      [-cornerX, southGateZ],
      [cornerX, northGateZ],
      [-cornerX, northGateZ],
    ])
      (cornerTower(transform(m, 10, M)),
        hotspot(
          M < 0 ? (m < 0 ? 'jiaolou' : 'northeast') : m < 0 ? 'southwest' : 'southeast',
          m,
          20,
          M,
          24,
          22,
          24,
        ));
    wallPanel(transform(0, 0, southGateZ), 126, 36, 12, [
      [0, 6, 8.5],
      [-14, 5, 7.5],
      [14, 5, 7.5],
    ]);
    for (let m of [-1, 1])
      (box('red', identityFrame, m * 50.5, 0, southGateZ + 57, 25, 12, 78),
        box('marble', identityFrame, m * 50.5, 11.5, southGateZ + 57, 25.5, 0.6, 78.5),
        hall(transform(m * 50.5, 12, southGateZ + 55.5, Math.PI / 2), {
          w: 53,
          d: 10,
          h: 4.5,
          roof: 'wd',
          bays: 13,
          det: 0,
          cols: false,
        }),
        hall(transform(m * 50.5, 12, southGateZ + 22), {
          w: 13,
          d: 13,
          h: 5,
          roof: 'cj',
          dbl: true,
          bays: 3,
        }),
        hall(transform(m * 50.5, 12, southGateZ + 89), {
          w: 13,
          d: 13,
          h: 5,
          roof: 'cj',
          dbl: true,
          bays: 3,
        }));
    (hall(transform(0, 12, southGateZ), {
      tablet: '午門',
      w: 60,
      d: 24,
      h: 7.5,
      roof: 'wd',
      dbl: true,
      bays: 9,
      base: 0.6,
    }),
      hotspot('wumen', 0, 18, southGateZ + 38, 128, 36, 116));
    let h = (m) => 205 + 18 * (1 - (m / 108) ** 2),
      d = 4.5,
      u = [
        [0, 7],
        [-13, 5],
        [13, 5],
        [-26, 4.5],
        [26, 4.5],
      ];
    {
      let m = [],
        M = [],
        b = [];
      for (let R = -108; R <= 108.01; R += 4) {
        let U = (-36 * R) / 11664,
          B = Math.hypot(1, U),
          O = -U / B,
          W = 1 / B,
          H = h(R);
        (M.push(new Vec(R + O * d, 0.25, H + W * d)), b.push(new Vec(R - O * d, 0.25, H - W * d)));
      }
      for (let R = 0; R < M.length - 1; R++) {
        let U = M[R],
          B = M[R + 1],
          O = b[R],
          W = b[R + 1];
        m.push(U.x, 0.2, U.z, O.x, 0.2, O.z, B.x, 0.2, B.z, B.x, 0.2, B.z, O.x, 0.2, O.z, W.x, 0.2, W.z);
      }
      let E = new BufferGeometry();
      (E.setAttribute('position', new Float32BufferAttribute(m, 3)),
        E.computeVertexNormals(),
        addGeometry('water', E));
      let I = u.map(([R, U]) => [R, 0, U / 2 + 0.6, 999]);
      (balustrade(identityFrame, M, false, I), balustrade(identityFrame, b, false, I));
    }
    for (let [m, M] of u) {
      let b = new Shape(),
        E = (R) => 0.4 + 2.6 * (1 - (R / 9) ** 2);
      (b.moveTo(-9, 0), b.lineTo(-1.8, 0), b.absarc(0, 0, 1.8, Math.PI, 0, true), b.lineTo(9, 0));
      for (let R = 9; R >= -9; R -= 1.5) b.lineTo(R, E(R));
      let I = new ExtrudeGeometry(b, {
        depth: M,
        bevelEnabled: false,
        curveSegments: 6,
      });
      (I.translate(0, 0, -M / 2),
        I.rotateY(Math.PI / 2),
        addGeometry('marble', I, transform(m, 0, h(m))));
      for (let R of [-1, 1]) {
        let U = [];
        for (let B = -8.5; B <= 8.6; B += 2.125) U.push(new Vec(m + R * (M / 2 - 0.15), E(B), h(m) + B));
        balustrade(identityFrame, U, false, [], 1.1, 0.7, 2.2);
      }
    }
    hotspot('jinshui', 0, 2, 215, 220, 6, 34);
    for (let m of [-1, 1])
      (gateWall(identityFrame, m * 110, 280, m * 110, 238),
        gateWall(identityFrame, m * 110, 212, m * 110, 165),
        hall(transform(m * 110, 0, 225, (-m * Math.PI) / 2), {
          w: 18,
          d: 10,
          h: 5,
          roof: 'xs',
          bays: 5,
          base: 1,
          det: 0,
        }));
    (hall(transform(0, 0, 152), {
      tablet: '太和門',
      w: 46,
      d: 20,
      h: 7.5,
      roof: 'xs',
      dbl: true,
      bays: 9,
      base: 3,
    }),
      terraceStairs(identityFrame, 0, 165, 0, 3, 14, 0),
      terraceStairs(identityFrame, 0, 139, 0, 3, 14, Math.PI));
    for (let m of [-1, 1])
      (box('gold', identityFrame, m * 12, 3, 166, 1.6, 1, 2.4),
        box('gold', identityFrame, m * 12, 4, 166, 1.2, 1.8, 1.6));
    hotspot('taihemen', 0, 12, 152, 48, 26, 28);
    for (let m of [-1, 1])
      (gateWall(identityFrame, m * 26, 152, m * 102, 152),
        gateWall(identityFrame, m * 110, 144, m * 110, 77),
        gateWall(identityFrame, m * 110, 43, m * 110, -112),
        hall(transform(m * 110, 0, 152), {
          w: 14,
          d: 12,
          h: 5.5,
          roof: 'xs',
          dbl: true,
          bays: 3,
          base: 1,
          det: 0,
        }),
        hall(transform(m * 110, 0, -120), {
          w: 14,
          d: 12,
          h: 5.5,
          roof: 'xs',
          dbl: true,
          bays: 3,
          base: 1,
          det: 0,
        }),
        hall(transform(m * 110, 0, 60, (-m * Math.PI) / 2), {
          w: 28,
          d: 13,
          h: 6.5,
          roof: 'wd',
          dbl: true,
          bays: 7,
          base: 2,
        }),
        hotspot(m > 0 ? 'tirenge' : 'hongyige', m * 110, 12, 60, 18, 24, 32),
        wall(identityFrame, m * 56, -122, m * 103, -122));
    for (let m = 0; m < 3; m++) {
      let M = 4 * m,
        b = 2.6 * m,
        E = 38 - M,
        I = -114 + M;
      (buildTerrace(
        identityFrame,
        terraceOutline(124 - 2 * M, E, -26, 84 - 2 * M, -68, 104 - 2 * M, I),
        b,
        2.6,
        [
          [0, E, 8, 1.5],
          [0, I, 8, 1.5],
        ],
      ),
        terraceStairs(identityFrame, 0, E, b, 2.6, 14, 0),
        terraceStairs(identityFrame, 0, I, b, 2.6, 14, Math.PI));
    }
    let p = 7.8;
    hall(transform(0, p, 0), {
      tablet: '太和殿',
      w: 62,
      d: 32,
      h: 9,
      roof: 'wd',
      dbl: true,
      bays: 11,
      base: 0.8,
    });
    for (const sign of [-1, 1]) {
      const frame = transform(sign * 22, p, 26);
      box('marble', frame, 0, 0, 0, 2.42, 0.45, 2.42);
      const profile = [
        [0.65, 0.46],
        [0.75, 0.59],
        [0.85, 0.7],
        [1.05, 1.18],
        [0.96, 1.64],
        [0.81, 1.91],
        [0.96, 2.02],
        [0.75, 2.02],
        [0.65, 1.66],
        [0, 1.36],
      ];
      addGeometry(
        'gold',
        new LatheGeometry(
          profile.map(([x, y]) => new Vector2(x, y)),
          24,
        ),
        frame,
      );
      for (const side of [-1, 1]) {
        const handle = new CatmullRomCurve3([
          new Vec(0.92 * side, 1.62, 0),
          new Vec(1.36 * side, 1.38, 0),
          new Vec(0.98 * side, 1.05, 0),
        ]);
        addGeometry('gold', new TubeGeometry(handle, 8, 0.11, 6), frame);
      }
    }
    (hall(transform(0, p, -47), {
      w: 20,
      d: 20,
      h: 6.5,
      roof: 'cj',
      bays: 5,
      base: 0.6,
    }),
      hall(transform(0, p, -90), {
        tablet: '保和殿',
        w: 48,
        d: 22,
        h: 7.5,
        roof: 'xs',
        dbl: true,
        bays: 9,
        base: 0.6,
      }),
      hotspot('taihedian', 0, 20, 0, 66, 30, 44),
      hotspot('zhonghedian', 0, 16, -47, 26, 20, 26),
      hotspot('baohedian', 0, 18, -90, 54, 24, 30));
    for (let m of [-1, 1])
      (wall(identityFrame, m * 17, -145, m * 75, -145),
        wall(identityFrame, m * 75, -145, m * 75, northGateZ + 4),
        wall(identityFrame, m * 10, -276, m * 75, -276, 5.5));
    (hall(transform(0, 0, -148), {
      w: 30,
      d: 13,
      h: 6,
      roof: 'xs',
      bays: 5,
      base: 1.6,
    }),
      terraceStairs(identityFrame, 0, -140.7, 0, 1.6, 10, 0),
      hotspot('qianqingmen', 0, 8, -148, 32, 16, 16),
      buildTerrace(identityFrame, terraceOutline(64, -175, -218, 32, -244, 60, -272), 0, 2.2, [
        [0, -175, 6, 1.5],
      ]),
      terraceStairs(identityFrame, 0, -175, 0, 2.2, 10, 0),
      hall(transform(0, 2.2, -198), {
        tablet: '乾清宮',
        w: 48,
        d: 22,
        h: 8,
        roof: 'wd',
        dbl: true,
        bays: 9,
        base: 0.6,
      }),
      hall(transform(0, 2.2, -231), {
        w: 14,
        d: 14,
        h: 5.5,
        roof: 'cj',
        bays: 3,
        base: 0.5,
      }),
      hall(transform(0, 2.2, -258), {
        tablet: '坤寧宮',
        w: 44,
        d: 18,
        h: 6.5,
        roof: 'wd',
        dbl: true,
        bays: 9,
        base: 0.5,
      }),
      hall(transform(0, 0, -277), {
        w: 14,
        d: 7,
        h: 4.5,
        roof: 'xs',
        bays: 3,
        det: 0,
      }),
      hotspot('qianqinggong', 0, 14, -198, 52, 26, 30),
      hotspot('jiaotaidian', 0, 10, -231, 16, 16, 16),
      hotspot('kunninggong', 0, 12, -258, 48, 22, 24),
      i(-70, -334, -8, -283, 0.12, 'grass'),
      i(8, -334, 70, -283, 0.12, 'grass'),
      hall(transform(0, 0, -312), {
        w: 20,
        d: 12,
        h: 5,
        roof: 'wd',
        dbl: true,
        bays: 5,
        base: 1.5,
      }));
    for (let m of [-1, 1])
      (hall(transform(m * 45, 0, -300), {
        w: 10,
        d: 10,
        h: 4,
        roof: 'cj',
        dbl: true,
        bays: 3,
        base: 1,
      }),
        hall(transform(m * 50, 0, -325), {
          w: 16,
          d: 8,
          h: 4,
          roof: 'xs',
          bays: 3,
          det: 0,
        }));
    for (let m = 0; m < 46; m++) {
      let M = (random() * 2 - 1) * 66,
        b = -287 - random() * 45;
      Math.abs(M) < 15 ||
        (Math.abs(Math.abs(M) - 45) < 8 && Math.abs(b + 300) < 8) ||
        tree(M, b, 0.8 + random() * 0.4, 0, random() < 0.6 ? 1 : 0);
    }
    (hotspot('yuhuayuan', 0, 5, -310, 140, 10, 52),
      wallPanel(transform(0, 0, northGateZ), 48, 24, 12, [
        [0, 5.5, 8],
        [-12, 5, 7],
        [12, 5, 7],
      ]),
      hall(transform(0, 12, northGateZ), {
        w: 36,
        d: 15,
        h: 6,
        roof: 'wd',
        dbl: true,
        bays: 7,
        base: 0.6,
      }),
      hotspot('shenwumen', 0, 16, northGateZ, 50, 32, 26));
    for (let m of [-1, 1]) {
      let M = transform(m * cornerX, 0, 200, Math.PI / 2);
      (wallPanel(M, 40, 22, 11, [
        [0, 5, 7],
        [-10, 4.5, 6],
        [10, 4.5, 6],
      ]),
        hall(compose(M, transform(0, 11, 0)), {
          w: 30,
          d: 13,
          h: 5.5,
          roof: 'wd',
          dbl: true,
          bays: 7,
          base: 0.5,
        }));
    }
    for (let m of [-1, 1])
      for (let M of [100, 140])
        for (let b of [-175, -215, -255]) {
          let E = m * M,
            I = 18;
          (wall(identityFrame, E - I, b - I, E + I, b - I, 4.5, 1.2),
            wall(identityFrame, E - I, b - I, E - I, b + I, 4.5, 1.2),
            wall(identityFrame, E + I, b - I, E + I, b + I, 4.5, 1.2),
            wall(identityFrame, E - I, b + I, E - 3, b + I, 4.5, 1.2),
            wall(identityFrame, E + 3, b + I, E + I, b + I, 4.5, 1.2),
            hall(transform(E, 0, b - 6), {
              w: 20,
              d: 9,
              h: 4.5,
              roof: 'xs',
              bays: 5,
              base: 0.8,
              det: 0,
            }),
            hall(transform(E, 0, b + 9), {
              w: 15,
              d: 7,
              h: 4,
              roof: 'xs',
              bays: 3,
              base: 0.6,
              det: 0,
            }));
        }
    (hotspot('liugong', 120, 6, -215, 80, 12, 118), hotspot('liugong', -120, 6, -215, 80, 12, 118));
    for (let [m, M, b, E] of [
      [168, -110, 228, -110],
      [168, -110, 168, -330],
      [-228, -20, -168, -20],
      [-168, -20, -168, -110],
      [-228, -110, -168, -110],
    ])
      wall(identityFrame, m, M, b, E);
    (hall(transform(198, 0, -150), {
      w: 34,
      d: 16,
      h: 6.5,
      roof: 'wd',
      dbl: true,
      bays: 9,
      base: 1.6,
    }),
      hall(transform(198, 0, -190), {
        w: 30,
        d: 14,
        h: 6,
        roof: 'xs',
        bays: 7,
        base: 1,
      }),
      hall(transform(198, 0, -228), {
        w: 24,
        d: 12,
        h: 5,
        roof: 'xs',
        bays: 5,
        base: 0.8,
        det: 0,
      }),
      hotspot('ningshougong', 198, 8, -175, 56, 16, 110));
    for (let m = 0; m < 30; m++)
      tree(175 + random() * 50, -250 - random() * 80, 0.8 + random() * 0.5, 0, random() < 0.5 ? 1 : 0);
    (hall(transform(-198, 0, -62), {
      w: 30,
      d: 15,
      h: 6.5,
      roof: 'wd',
      dbl: true,
      bays: 7,
      base: 1.4,
    }),
      hotspot('cininggong', -198, 8, -62, 34, 16, 20));
    for (let m of [-150, -200, -250])
      hall(transform(-198, 0, m), {
        w: 26,
        d: 11,
        h: 5,
        roof: 'xs',
        bays: 5,
        base: 0.8,
        det: 0,
      });
    hall(transform(198, 0, -40), {
      w: 30,
      d: 14,
      h: 6,
      roof: 'wd',
      dbl: true,
      bays: 7,
      base: 1.2,
    });
    for (let m of [-1, 1]) {
      let M = m * 170;
      (wall(identityFrame, M - 35, 70, M + 35, 70),
        wall(identityFrame, M - 35, 70, M - 35, 185),
        wall(identityFrame, M + 35, 70, M + 35, 185),
        wall(identityFrame, M - 35, 185, M - 8, 185),
        wall(identityFrame, M + 8, 185, M + 35, 185),
        hall(transform(M, 0, 145), {
          w: 30,
          d: 15,
          h: 6,
          roof: 'wd',
          bays: 7,
          base: 1.5,
        }),
        hall(transform(M, 0, 105), {
          w: 24,
          d: 12,
          h: 5,
          roof: 'xs',
          bays: 5,
          base: 1,
          det: 0,
        }),
        hall(transform(M, 0, 185), {
          w: 14,
          d: 7,
          h: 4.5,
          roof: 'xs',
          bays: 3,
          det: 0,
        }),
        hotspot(m > 0 ? 'wenhuadian' : 'wuyingdian', M, 9, 140, 34, 18, 36));
      for (let b = 0; b < 10; b++) tree(M + (random() * 2 - 1) * 30, 78 + random() * 14, 0.9);
    }
    for (let m of [145, 172, 199])
      hall(transform(m, 0, 255), {
        w: 18,
        d: 9,
        h: 4.5,
        roof: 'xs',
        bays: 5,
        base: 0.6,
        det: 0,
        roofMat: 'roofG',
      });
    for (let m of [-145, -172, -199])
      hall(transform(m, 0, 255), {
        w: 18,
        d: 9,
        h: 4.5,
        roof: 'xs',
        bays: 5,
        base: 0.6,
        det: 0,
      });
    for (let m = 0; m < 60; m++) {
      let M = (130 + random() * 95) * (random() < 0.5 ? -1 : 1),
        b = -100 + random() * 150;
      (Math.abs(Math.abs(M) - 198) < 20 && Math.abs(b + 50) < 16) || tree(M, b, 0.8 + random() * 0.5);
    }
    for (let m of [-1, 1])
      (wall(identityFrame, m * 62, 400, m * 62, 628, 7, 2),
        gateWall(identityFrame, m * 54, 500, m * 54, 620, 7, 3.6),
        gateWall(identityFrame, m * 54, 404, m * 54, 452, 7, 3.6));
    (wallPanel(transform(0, 0, 470), 66, 26, 11, [
      [0, 5.5, 8],
      [-13, 5, 7],
      [13, 5, 7],
    ]),
      hall(transform(0, 11, 470), {
        tablet: '端門',
        w: 46,
        d: 18,
        h: 6.5,
        roof: 'wd',
        dbl: true,
        bays: 9,
        base: 0.6,
      }),
      hotspot('duanmen', 0, 16, 470, 66, 32, 28),
      wallPanel(transform(0, 0, 640), 116, 30, 12, [
        [0, 6, 9],
        [-15, 5, 8],
        [15, 5, 8],
        [-30, 4.5, 7],
        [30, 4.5, 7],
      ]),
      hall(transform(0, 12, 640), {
        tablet: '天安門',
        w: 58,
        d: 22,
        h: 7.5,
        roof: 'xs',
        dbl: true,
        bays: 9,
        base: 0.6,
      }));
    for (let m of [-1, 1]) wall(identityFrame, m * 58, 640, m * 560, 640, 8, 3);
    for (let m of [-1, 1])
      addGeometry('marble', new CylinderGeometry(0.8, 0.9, 12, 8).translate(m * 30, 6, 668));
    hotspot('tiananmen', 0, 18, 640, 116, 36, 32);
    let g = (m, M, b, E, I, R, U) => U * Math.exp(-(((m - b) / I) ** 2 + ((M - E) / R) ** 2)),
      y = -540,
      _ = (m, M) =>
        g(m, M, 0, y, 42, 52, 38) +
        g(m, M, 0, y, 170, 75, 10) +
        g(m, M, 70, y - 2, 34, 42, 24) +
        g(m, M, -70, y - 2, 34, 42, 24) +
        g(m, M, 140, y + 4, 32, 38, 15) +
        g(m, M, -140, y + 4, 32, 38, 15);
    {
      let m = new PlaneGeometry(440, 220, 66, 34);
      m.rotateX(-Math.PI / 2);
      let M = m.attributes.position;
      for (let b = 0; b < M.count; b++) {
        let E = M.getX(b),
          I = M.getZ(b) + y;
        (M.setY(b, Math.max(0, _(E, I) - 1.2) - 0.5 + (random() - 0.5) * 0.8), M.setZ(b, I));
      }
      (m.computeVertexNormals(), addGeometry('hill', m));
    }
    for (let [m, M, b, E] of [
      [-240, -425, 240, -425],
      [-240, -425, -240, -660],
      [240, -425, 240, -660],
      [-240, -660, 240, -660],
    ])
      wall(identityFrame, m, M, b, E, 5, 1.6);
    for (let [m, M, b] of [
      [0, 9, 1],
      [70, 7, 1],
      [-70, 7, 1],
      [140, 6, 0],
      [-140, 6, 0],
    ]) {
      let E = _(m, y) - 1.6;
      (box('marble', identityFrame, m, E - 1, y, M + 4, 1.5, M + 4),
        hall(transform(m, E + 0.5, y), {
          w: M,
          d: M,
          h: M * 0.45,
          roof: 'cj',
          dbl: !!b,
          bays: 3,
        }));
    }
    for (let m = 0; m < 260; m++) {
      let M = (random() * 2 - 1) * 225,
        b = y + (random() * 2 - 1) * 105,
        E = _(M, b) - 1.2;
      [0, 70, -70, 140, -140].some((I) => Math.hypot(M - I, b - y) < 11) ||
        tree(M, b, 1 + random() * 0.6, Math.max(0, E) - 0.6, random() < 0.35 ? 1 : 0);
    }
    hotspot('jingshan', 0, 20, y, 440, 40, 220);
    let f = (m, M, b, E, I) => {
      let R = new CircleGeometry(1, 40);
      (R.rotateX(-Math.PI / 2),
        R.scale(b, 1, E),
        R.rotateY(I),
        R.translate(m, -0.3, M),
        addGeometry('water', R));
    };
    (f(-470, -600, 120, 190, 0.25), f(-445, 140, 70, 260, -0.05));
    {
      let m = new ConeGeometry(55, 24, 14, 3);
      (m.translate(-470, 11.5, -620), addGeometry('hill', m));
      let M = [
        [0, 0],
        [9, 0],
        [9, 4],
        [7, 4],
        [7, 7],
        [8.5, 9],
        [8.6, 15],
        [6, 18],
        [2.4, 19],
        [2.4, 21],
        [2, 28],
        [1.2, 34],
        [2.8, 35],
        [0, 37],
      ].map(([b, E]) => new Vector2(b, E));
      (addGeometry('marble', new LatheGeometry(M, 16).translate(-470, 23, -620)),
        addGeometry('gold', new SphereGeometry(1.4, 8, 6).translate(-470, 60.5, -620)));
      for (let b = 0; b < 70; b++) {
        let E = random() * 6.28,
          I = 12 + random() * 40;
        tree(-470 + Math.cos(E) * I, -620 + Math.sin(E) * I, 1.1, Math.max(0, 23 * (1 - I / 55)) - 0.5);
      }
      hotspot('baita', -470, 30, -620, 40, 60, 40);
    }
    let x = (m, M) =>
        (((m + 470) * Math.cos(0.25) - (M + 600) * Math.sin(0.25)) / 130) ** 2 +
          (((m + 470) * Math.sin(0.25) + (M + 600) * Math.cos(0.25)) / 200) ** 2 <
          1 || ((m + 445) / 80) ** 2 + ((M - 140) / 270) ** 2 < 1,
      v = (m, M) =>
        (Math.abs(m) < 375 && M > -470 && M < 420) ||
        (Math.abs(m) < 80 && M > -420 && M < 700) ||
        (Math.abs(m) < 255 && M < -415 && M > -675) ||
        (M > 626 && M < 765) ||
        (Math.abs(m) < 185 && M > 680) ||
        x(m, M);
    for (let m = -26; m <= 26; m++)
      for (let M = -30; M <= 32; M++) {
        if (m % 6 === 0 || M % 7 === 0) continue;
        let b = m * 26,
          E = M * 26;
        if (v(b, E) || Math.hypot(b, E + 30) > 820) continue;
        if (random() < 0.16) {
          tree(b + (random() - 0.5) * 12, E + (random() - 0.5) * 12, 1 + random() * 0.5);
          continue;
        }
        let I = 18 + random() * 4,
          R = 3.2 + random() * 0.8,
          U = (B, O, W, H, G) => {
            (instance('house', transform(B, 0, O, G, W, R, H)),
              instance('hroof', transform(B, R, O, G, W + 0.8, 2.2, H + 1)));
          };
        (U(b, E - I / 2 + 3.5, I, 7, 0),
          random() < 0.85 && U(b, E + I / 2 - 3, I * 0.9, 6, 0),
          random() < 0.75 && U(b - I / 2 + 3, E, I * 0.55, 5.5, Math.PI / 2),
          random() < 0.75 && U(b + I / 2 - 3, E, I * 0.55, 5.5, Math.PI / 2),
          random() < 0.3 && tree(b, E, 0.8));
      }
  }
  function batchScene() {
    let i = new Set(['earth', 'stone', 'water', 'door', 'dark', 'road', 'grass', 'hill']);
    for (let [n, r] of Object.entries(pieces)) {
      let s = mergeGeometries(r, false);
      s.computeBoundingSphere();
      delete pieces[n];
      let a = new Mesh(s, materials[n]);
      a.name = n;
      ((a.castShadow = !i.has(n)), (a.receiveShadow = true), (a.matrixAutoUpdate = false), scene.add(a));
    }
    let e = {
      post: [new BoxGeometry(0.32, 1, 0.32).translate(0, 0.5, 0), materials.marble],
      col: [new CylinderGeometry(1, 1, 1, 8).translate(0, 0.5, 0), materials.col],
      crenel: [new BoxGeometry(1.7, 1.5, 0.9).translate(0, 0.75, 0), materials.cityWall],
      trunk: [new CylinderGeometry(0.22, 0.34, 1, 5).translate(0, 0.5, 0), materials.trunk],
      leaf: [new IcosahedronGeometry(1, 0), materials.leaf],
      cone: [new ConeGeometry(1, 1, 6).translate(0, 0.5, 0), materials.leaf],
      house: [new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), materials.hwall],
      hroof: [
        (() => {
          let n = new Shape([new Vector2(-0.5, 0), new Vector2(0.5, 0), new Vector2(0, 0.5)]);
          return new ExtrudeGeometry(n, {
            depth: 1,
            bevelEnabled: false,
          })
            .translate(0, 0, -0.5)
            .rotateY(Math.PI / 2);
        })(),
        materials.hroof,
      ],
      ...details(materials, 'marble'),
    };
    distribute(scene, e, instances, terrain, {
      unlit: ['house', 'hroof'],
      unshaded: ['leaf', 'cone'],
      tint(key) {
        if (!['leaf', 'cone'].includes(key)) return;
        return new Color().setHSL(
          0.23 + random() * 0.1,
          0.35 + random() * 0.2,
          key === 'cone' ? 0.12 + random() * 0.05 : 0.17 + random() * 0.08,
        );
      },
    });
  }

  buildCity();
  batchScene();
  return { terrain, materials, hits, doorTexture };
}
