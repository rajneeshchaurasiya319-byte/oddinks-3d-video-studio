// Sets for "The $15 Ferrari Parking Loophole" (shared by lookdev.js and video.js).
import { THREE, V3, rng, canvas, ctex } from 'engine/core.js';
import { addRoom } from 'engine/sets/room.js';
import { addHighway } from 'engine/sets/highway.js';
import { M, flat, box, lacquer } from 'engine/materials.js';
import {
  sign, deskPlate, counter, paper, panel, frame,
  pendant, chair, plant, deskPhone, laptop, counterUnit,
  cashPile, camBox, streetLamp, bin, tree,
} from 'engine/props.js';
import { MOODS } from 'engine/stage.js';

export const LOOK = {
  indoor: { ink: 1.0, inkWidth: [3.6, 1.6], inkCrease: [48, 62], inkId: 0.6, ao: 0.7, aoRadius: 0.4, bloom: 0.9, vignette: [0.18, 0.42] },
  outdoor: { ink: 0.95, inkWidth: [3.0, 1.4], inkCrease: null, vignette: [0.14, 0.45] },
};
export const withLook = (mood, where = 'indoor') => ({ ...MOODS[mood], name: mood, paint: { ...MOODS[mood].paint, ...LOOK[where] } });

function terrazzo(seed = 7, base = '#ece6d8', chips = ['#1b4d3e', '#d4a843', '#132a4a', '#9aa0a8', '#c85a3a']) {
  const S = 1024, c = canvas(S, S), g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = chips[Math.floor(r() * chips.length)];
    g.globalAlpha = 0.42 + r() * 0.48;
    const x = r() * S, y = r() * S, s = 2 + r() * 5.5;
    g.beginPath(); g.ellipse(x, y, s, s * (0.5 + r() * 0.5), r() * 3, 0, 6.29); g.fill();
  }
  g.globalAlpha = 1; g.strokeStyle = 'rgba(110,100,85,0.35)'; g.lineWidth = 3;
  for (let k = 0; k <= S; k += 256) { g.strokeRect(k, 0, 0, S); g.strokeRect(0, k, S, 0); }
  return ctex(c, [3, 3]);
}

function ceilingTiles(col = '#efece4', line = '#c9c4b6') {
  const c = canvas(512, 512), g = c.getContext('2d');
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = line; g.lineWidth = 6;
  for (let k = 0; k <= 512; k += 128) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
  return ctex(c, [4, 4]);
}

const poster = (title, bg, fg, pic) => panel(0.46, 0.62, {
  draw: (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = fg; g.font = `800 ${Math.round(H * 0.085)}px Cap, sans-serif`; g.textAlign = 'center';
    g.fillText(title, W / 2, H * 0.14);
    g.fillStyle = '#ffffff'; g.fillRect(W * 0.11, H * 0.21, W * 0.78, H * 0.52);
    pic(g, W, H);
    g.fillStyle = fg; for (let i = 0; i < 3; i++) g.fillRect(W * 0.18, H * (0.80 + i * 0.05), W * (0.64 - i * 0.12), H * 0.02);
    g.strokeStyle = '#1b1712'; g.lineWidth = W * 0.03; g.strokeRect(0, 0, W, H);
  },
});

export function ferrariKeyProp() {
  const g = new THREE.Group();
  const fob = box(0.11, 0.035, 0.06, flat(0xd81b24, 0.25), 0, 0.018, 0, 0.01);
  const badge = box(0.038, 0.008, 0.028, flat(0xf4c842, 0.2), -0.01, 0.037, 0);
  const blade = box(0.07, 0.01, 0.018, M.chrome, 0.085, 0.018, 0);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.005, 8, 20), M.chrome);
  ring.rotation.x = Math.PI / 2; ring.position.set(-0.075, 0.018, 0);
  g.add(fob, badge, blade, ring);
  return g;
}

export function bankLobbySet(scene, o = {}) {
  const w = o.w ?? 6.4, d = o.d ?? 4.8, h = o.h ?? 3.3, cast = o.cast ?? [];
  const room = addRoom(scene, {
    kind: 'empty', w, d, h, wall: 0xe8d9b5, floor: 'tile',
    window: true, view: 'street', light: false, seed: o.seed ?? 12,
  });
  const G = room.group, at = room.at, items = room.items;

  // Marble terrazzo floor + ceiling tiles
  G.traverse((m) => {
    if (m.isMesh && m.geometry.type === 'PlaneGeometry' && Math.abs(m.rotation.x + Math.PI / 2) < 0.01) {
      m.material = new THREE.MeshStandardMaterial({ map: terrazzo(), roughness: 0.3 });
    }
  });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d + 0.6), new THREE.MeshStandardMaterial({ map: ceilingTiles(), roughness: 0.9 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, h - 0.002, -d / 2 + 0.3); G.add(ceil);

  // Rich mahogany wainscot + brass cap rail + emerald bank band
  const wood = flat(0x6b3e26, 0.45), brass = flat(0xc89d3c, 0.3), emerald = flat(0x1b4d3e, 0.55);
  G.add(box(w, 0.85, 0.04, wood, 0, 0.425, -d + 0.02));
  G.add(box(w, 0.05, 0.07, brass, 0, 0.87, -d + 0.035));
  G.add(box(w, 0.14, 0.02, emerald, 0, 0.96, -d + 0.012));
  for (const s of [-1, 1]) {
    G.add(box(0.04, 0.85, d, wood, s * (w / 2 - 0.02), 0.425, -d / 2));
    G.add(box(0.07, 0.05, d, brass, s * (w / 2 - 0.035), 0.87, -d / 2));
    G.add(box(0.02, 0.14, d, emerald, s * (w / 2 - 0.012), 0.96, -d / 2));
  }

  // Bank header sign + 4 framed portraits + wall clock + loan poster + vault arrow sign
  const title = sign(o.title ?? 'NEW YORK BANK', { post: false, w: 2.5, h: 0.42, bg: '#132a4a', fg: '#f4c842' });
  title.position.set(0, 2.72, -d + 0.03); G.add(title); items.title = title;

  items.frames = [];
  for (const [i, x] of [-2.45, -1.65, 1.65, 2.45].entries()) {
    const who = cast[i % Math.max(1, cast.length)] ?? { shirt: 0x1d2f6b };
    const f = frame({ photoOf: { ...who, bg: ['#d7ecff', '#f4ead2', '#d9f2dc', '#ffe0c8'][i] } });
    f.position.set(x, 1.85, -d + 0.03); G.add(f); items.frames.push(f);
  }

  const ratePoster = poster('LOAN RATES', '#1b4d3e', '#f4c842', (g, W, H) => {
    g.fillStyle = '#132a4a'; g.font = `800 ${Math.round(H * 0.12)}px Cap, sans-serif`; g.textAlign = 'center';
    g.fillText('$5,000', W / 2, H * 0.42);
    g.fillStyle = '#d9342b'; g.font = `800 ${Math.round(H * 0.095)}px Cap, sans-serif`;
    g.fillText('$15 FEE', W / 2, H * 0.58);
  });
  ratePoster.position.set(-w / 2 + 0.03, 1.85, -d * 0.42); ratePoster.rotation.y = Math.PI / 2; G.add(ratePoster); items.poster = ratePoster;

  const vaultArrow = sign('VAULT ->', { post: false, w: 0.85, h: 0.34, bg: '#2c3440', fg: '#f4c842' });
  vaultArrow.position.set(w / 2 - 0.03, 1.9, -d * 0.45); vaultArrow.rotation.y = -Math.PI / 2; G.add(vaultArrow); items.vaultArrow = vaultArrow;

  const clock = panel(0.38, 0.38, {
    draw: (g, W) => {
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(W / 2, W / 2, W * 0.46, 0, 6.29); g.fill();
      g.strokeStyle = '#1b1712'; g.lineWidth = W * 0.05; g.stroke();
      g.lineWidth = W * 0.035; g.lineCap = 'round';
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6;
        g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * W * 0.35, W / 2 + Math.sin(a) * W * 0.35);
        g.lineTo(W / 2 + Math.cos(a) * W * 0.41, W / 2 + Math.sin(a) * W * 0.41); g.stroke();
      }
      g.beginPath(); g.moveTo(W / 2, W / 2); g.lineTo(W / 2, W * 0.22); g.moveTo(W / 2, W / 2); g.lineTo(W * 0.68, W * 0.56); g.stroke();
    },
  });
  clock.material.transparent = true; clock.position.set(-2.05, 2.65, -d + 0.03); G.add(clock); items.clock = clock;
  G.add(box(0.12, 0.16, 0.05, new THREE.MeshStandardMaterial({ color: 0xd9342b, roughness: 0.3 }), 2.05, 1.35, -d + 0.04));

  // Teller counter at center + waiting chairs + plants
  const ctr = counterUnit({ w: 2.3, color: 0x1b4d3e, top: 0xece6d8 });
  ctr.position.set(0, 0, -1.75); G.add(ctr); items.counter = ctr;
  // Brass teller divider bar on counter
  G.add(box(2.2, 0.03, 0.03, brass, 0, ctr.top + 0.015, -1.75 - 0.18));

  const plate = deskPlate('LOANS', { bg: '#f4c842', fg: '#132a4a' });
  plate.position.set(-0.55, ctr.top, -1.75 + 0.14); G.add(plate); items.plate = plate;

  const phone = deskPhone(); phone.position.set(0.68, ctr.top, -1.75 - 0.05); G.add(phone); items.phone = phone;
  const lap = laptop({ lines: ['LOAN: $5,000', 'COLLATERAL?'] }); lap.position.set(0.3, ctr.top, -1.75 - 0.06); lap.rotation.y = -0.25; G.add(lap); items.laptop = lap;
  const loanPaper = paper(['$5,000'], { w: 0.24, h: 0.30, stamp: '#1b4d3e' });
  loanPaper.position.set(-0.18, ctr.top + 0.004, -1.75 + 0.04); loanPaper.rotation.y = 0.15; G.add(loanPaper); items.loanPaper = loanPaper;

  const key = ferrariKeyProp();
  key.position.set(-0.08, ctr.top + 0.005, -1.75 + 0.12); key.scale.setScalar(1.35); G.add(key); items.key = key;

  const cash = cashPile({ r: 0.22, h: 0.18, n: 65, seed: 5 });
  cash.position.set(0.05, ctr.top, -1.75 + 0.05); cash.visible = false; G.add(cash); items.cash = cash;

  const days = counter('DAYS LATER', 14, { w: 0.28, h: 0.34, color: 0xf4c842 });
  days.position.set(-0.92, ctr.top, -1.75 - 0.02); days.visible = false; G.add(days); items.days = days;

  const feeTag = sign(['$15 INTEREST'], { post: false, w: 0.62, h: 0.24, bg: '#f4c842', fg: '#132a4a' });
  feeTag.position.set(0.05, ctr.top + 0.22, -1.75 + 0.02); feeTag.visible = false; G.add(feeTag); items.feeTag = feeTag;

  items.chairs = [0xd9483b, 0x132a4a].map((c, i) => {
    const ch = chair({ color: c }); ch.position.set(i === 0 ? -2.25 : 2.25, 0, -1.2); ch.rotation.y = i === 0 ? 0.35 : -0.35; G.add(ch); return ch;
  });
  const pl1 = plant({ h: 1.15 }); pl1.position.set(-w / 2 + 0.48, 0, -d + 0.5); G.add(pl1);
  const pl2 = plant({ h: 1.15 }); pl2.position.set(w / 2 - 0.48, 0, -d + 0.5); G.add(pl2);

  // Bank star floor emblem
  const em = canvas(512, 512), eg = em.getContext('2d');
  eg.fillStyle = '#1b4d3e'; eg.beginPath(); eg.arc(256, 256, 250, 0, 6.29); eg.fill();
  eg.fillStyle = '#ece6d8'; eg.beginPath(); eg.arc(256, 256, 205, 0, 6.29); eg.fill();
  eg.fillStyle = '#f4c842'; eg.strokeStyle = '#1b1712'; eg.lineWidth = 8; eg.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 80 : 185;
    eg.lineTo(256 + Math.cos(a) * rr, 256 + Math.sin(a) * rr);
  }
  eg.closePath(); eg.fill(); eg.stroke();
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshStandardMaterial({ map: ctex(em), transparent: true, roughness: 0.25, polygonOffset: true, polygonOffsetFactor: -4 }));
  decal.rotation.x = -Math.PI / 2; decal.position.set(0, 0.003, -0.75); G.add(decal);

  // Visible warm pendants + soft fill
  for (const x of [-1.05, 1.05]) {
    const p = pendant({ color: 0x1b4d3e, r: 0.26, cord: 0.42, intensity: 8.5, range: 6.5 });
    p.position.set(x, h, -1.75); G.add(p);
  }
  const fill = new THREE.PointLight(0xfff0dc, 12, 11, 1.2); fill.position.set(0, h * 0.62, -0.2); G.add(fill);

  at.counter = ctr.getWorldPosition(V3());
  at.behindCounter = V3(0, 0, -1.75 - 0.65);
  at.frontCounter = V3(0, 0, -1.75 + 0.65);
  lacquer(G);
  return room;
}

export function vaultSet(scene, o = {}) {
  const w = o.w ?? 6.8, d = o.d ?? 6.8, h = o.h ?? 3.5;
  const room = addRoom(scene, {
    kind: 'empty', w, d, h, wall: 0x4b5563, floor: 'tile', floorColor: 0x6b7280,
    window: false, light: false, ceilingColor: 0x374151, seed: 22,
  });
  const G = room.group, at = room.at, items = room.items;

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d + 0.6), new THREE.MeshStandardMaterial({ map: ceilingTiles('#475569', '#1e293b'), roughness: 0.85 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, h - 0.002, -d / 2 + 0.3); G.add(ceil);

  // Steel ribs + yellow hazard band
  const steel = flat(0x334155, 0.4), hazard = flat(0xf4c842, 0.45);
  G.add(box(w, 0.16, 0.03, hazard, 0, 0.85, -d + 0.015));
  for (const x of [-2.8, -1.4, 1.4, 2.8]) G.add(box(0.24, h, 0.2, steel, x, h / 2, -d + 0.1));
  for (const s of [-1, 1]) {
    G.add(box(0.03, 0.16, d, hazard, s * (w / 2 - 0.015), 0.85, -d / 2));
    for (const z of [-1.6, -3.8, -5.6]) G.add(box(0.2, h, 0.24, steel, s * (w / 2 - 0.1), h / 2, z));
  }

  const title = sign('UNDERGROUND VAULT', { post: false, w: 2.6, h: 0.42, bg: '#1e293b', fg: '#f4c842' });
  title.position.set(0, 2.85, -d + 0.04); G.add(title); items.title = title;

  const vipSign = sign(['VIP PARKING: $15', '2 WEEKS SAFE'], { post: false, w: 1.9, h: 0.62, bg: '#132a4a', fg: '#f4c842' });
  vipSign.position.set(0, 2.25, -d + 0.06); vipSign.visible = false; G.add(vipSign); items.vipSign = vipSign;

  const cam = camBox({ on: true }); cam.position.set(-2.6, 2.6, -d + 0.2); cam.rotation.y = 0.4; G.add(cam); items.cam = cam;

  // Massive circular steel Vault Door hinged on left at z = -1.1 (can swing open/closed)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.35, 0, -1.25);
  const doorM = flat(0x94a3b8, 0.28), darkSteel = flat(0x1e293b, 0.4);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.24, 32), doorM);
  disc.rotation.x = Math.PI / 2; disc.position.set(1.35, 1.25, 0); doorPivot.add(disc);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.08, 12, 32), darkSteel);
  rim.position.set(1.35, 1.25, 0.12); doorPivot.add(rim);

  const wheel = new THREE.Group(); wheel.position.set(1.35, 1.25, 0.22);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 10, 24), flat(0xd4a843, 0.25)));
  for (let k = 0; k < 6; k++) {
    const spoke = box(0.62, 0.045, 0.045, flat(0xd4a843, 0.25), 0, 0, 0);
    spoke.rotation.z = k * Math.PI / 3; wheel.add(spoke);
  }
  doorPivot.add(wheel);
  G.add(doorPivot);
  items.vaultDoor = doorPivot;
  items.wheel = wheel;

  // Frame walls around vault door opening
  G.add(box(2.0, h, 0.3, darkSteel, -2.4, h / 2, -1.25));
  G.add(box(2.0, h, 0.3, darkSteel, 2.4, h / 2, -1.25));
  G.add(box(2.8, 1.0, 0.3, darkSteel, 0, 3.0, -1.25));

  for (const [x, z] of [[-1.3, -3.5], [1.3, -3.5]]) {
    const p = pendant({ color: 0x334155, r: 0.26, cord: 0.45, intensity: 12, range: 8 });
    p.position.set(x, h, z); G.add(p);
  }
  const fill = new THREE.PointLight(0xfff4e0, 14, 12, 1.1); fill.position.set(0, 2.2, -3.8); G.add(fill);

  at.carSpot = V3(0, 0, -3.9);
  at.guardSpot = V3(1.85, 0, -0.5);
  lacquer(G);
  return room;
}

export function bankExteriorSet(scene) {
  addHighway(scene, { rails: false, tufts: false, lines: false, houses: false, trees: 140, x0: -120, x1: 120 });
  const G = new THREE.Group(); scene.add(G);

  // Paved New York sidewalk along -z side (z = -7.5 to -16.0)
  const walk = box(90, 0.14, 9.0, flat(0xb9b4a8, 0.8), 0, 0.05, -12.0);
  G.add(walk);
  // Curbstone
  G.add(box(90, 0.16, 0.25, flat(0x9ca3af, 0.75), 0, 0.06, -7.55));

  // New York Bank stone facade sitting cleanly behind the sidewalk (front at z = -10.6)
  const stone = flat(0xd8ccb4, 0.65), trim = flat(0x132a4a, 0.45), brass = flat(0xd4a843, 0.3);
  const bz = -13.0;
  G.add(box(10.0, 5.4, 4.8, stone, 0, 2.7, bz));
  for (const x of [-3.6, -1.9, 1.9, 3.6]) G.add(box(0.46, 4.3, 0.46, flat(0xece6d8, 0.5), x, 2.25, bz + 2.55));
  G.add(box(10.2, 0.48, 5.2, trim, 0, 4.65, bz + 0.15));
  G.add(box(4.8, 0.22, 1.2, flat(0xc4bba8, 0.7), 0, 0.2, bz + 2.8));

  // Glass bank entrance doors + warm interior glow backing
  G.add(box(2.3, 2.5, 0.1, new THREE.MeshBasicMaterial({ color: 0xffe4b5, toneMapped: false }), 0, 1.45, bz + 2.38));
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.5, 0.06), M.glass);
  doorGlass.position.set(0, 1.45, bz + 2.45); G.add(doorGlass);
  G.add(box(2.5, 0.16, 0.2, brass, 0, 2.8, bz + 2.48));

  const bankSign = sign('NEW YORK BANK', { post: false, w: 3.8, h: 0.65, bg: '#132a4a', fg: '#f4c842' });
  bankSign.position.set(0, 3.5, bz + 2.52); G.add(bankSign);

  // Flanking city buildings so frame edges feel like Manhattan
  for (const [bx, bw, bh, col] of [[-9.5, 7.2, 10.5, 0x8a7968], [9.5, 7.2, 11.5, 0x6b7c8c], [-18, 8.5, 13, 0x7a828c], [18, 8.5, 12.5, 0x94806e]]) {
    G.add(box(bw, bh, 6.0, flat(col, 0.75), bx, bh / 2, bz - 0.8));
  }

  const l1 = streetLamp({ on: true, h: 4.2 }); l1.position.set(-4.8, 0.12, -8.1); G.add(l1);
  const l2 = streetLamp({ on: true, h: 4.2 }); l2.position.set(4.8, 0.12, -8.1); G.add(l2);
  const b1 = bin({ color: 0x1b4d3e }); b1.position.set(-2.9, 0.12, -8.3); G.add(b1);
  const t1 = tree({ h: 2.8, seed: 4 }); t1.position.set(-6.2, 0.12, -8.5); G.add(t1);
  const t2 = tree({ h: 3.0, seed: 9 }); t2.position.set(6.2, 0.12, -8.5); G.add(t2);

  lacquer(G);
  return G;
}
