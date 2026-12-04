// Look sheet for Ferrari $15 Parking Loophole (Step 4: Scene Images before video render).
import { THREE, V3, DEG, run } from 'engine/core.js';
import { makeStage } from 'engine/stage.js';
import { addRoom } from 'engine/sets/room.js';
import { lacquer, blobShadow } from 'engine/materials.js';
import { buildCar } from 'engine/cars.js';
import { makeChar, stand } from 'engine/chars.js';
import { panel } from 'engine/props.js';
import CAST from './cast.json' with { type: 'json' };
import { bankLobbySet, vaultSet, bankExteriorSet, withLook } from './sets.js';

const FACE_CAM = -Math.PI / 2;
function person(scn, spec) { const g = new THREE.Group(), ch = makeChar(spec); g.add(ch); scn.add(g); ch.holder = g; return ch; }
function place(ch, x, z, yaw = FACE_CAM, y = 0) { ch.holder.position.set(x, y, z); ch.holder.rotation.y = yaw; }
function aimCam(stage, pos, look, fov = 40, near = 0.1) {
  const c = stage.camera; c.position.copy(pos); c.fov = fov; c.near = near; c.updateProjectionMatrix();
  c.up.set(0, 1, 0); c.lookAt(look); c.updateMatrixWorld(true); stage.frame();
}
const HF = (fov) => 2 * Math.atan(Math.tan(fov * DEG / 2) * 1080 / 1920);
const roles = Object.keys(CAST.characters), lead = 'schemer';
const shots = [], labels = [];
let T = 0;
const onCard = [];
const showOnly = (t) => { for (const [i, cs] of onCard) for (const ch of cs) ch.holder.visible = Math.floor(t) === i; };
const card = (stage, update, title, extra = {}) => {
  const i = T++;
  shots.push({ start: i, end: i + 1, stage, update, grade: stage.grade, locked: true, ...extra });
  labels[i] = { title, tags: extra.tags || [] };
  return i;
};

// 1. Cast lineups
const studio = makeStage({ mood: withLook('day') });
{
  const r = addRoom(studio.scene, { kind: 'empty', w: 7, d: 3.2, h: 3.4, wall: 0xe9e2d2, floor: 'wood', window: false, seed: 3 });
  const chart = panel(4.2, 1.9, {
    draw: (g, W, H) => {
      g.fillStyle = '#e9e2d2'; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#8a8172'; g.fillStyle = '#8a8172'; g.font = `700 ${Math.round(H * 0.035)}px Cap, sans-serif`;
      for (let k = 0; k <= 19; k++) {
        const y = H - (k / 19) * H; g.lineWidth = k % 5 ? 2 : 5;
        g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
        if (k % 5 === 0 && k) g.fillText((k / 10).toFixed(1) + ' m', 8, y + H * 0.04);
      }
    },
  });
  chart.position.set(0, 0.95, -3.18); studio.scene.add(chart); lacquer(r.group);
}

const chunks = []; for (let i = 0; i < roles.length; i += 3) chunks.push(roles.slice(i, i + 3));
for (const group of chunks) {
  const chars = group.map((k) => person(studio.scene, CAST.characters[k]));
  const xs = group.map((_, j) => (j - (group.length - 1) / 2) * 0.72);
  const idx = T; onCard.push([idx, chars]);
  const update = (t) => {
    showOnly(t); if (Math.floor(t) !== idx) return;
    const span = 0.72 * 2 + 0.62, dist = (span / 2) / Math.tan(HF(34) / 2);
    aimCam(studio, V3(0, 0.85, -1.2 + dist), V3(0, 0.66, -1.2), 34); studio.follow(0, 0, -1.2);
    chars.forEach((ch, j) => {
      place(ch, xs[j], -1.2);
      ch.pose(stand(ch, { x: 0, z: 0, arms: j === 0 ? 'hips' : 'down', face: V3(1, 0, 0), expr: j === 0 ? 'smug' : 'flat' }), studio.camera);
    });
  };
  card(studio, update, 'CAST ' + (chunks.indexOf(group) + 1) + '/' + chunks.length, {
    look: 'studio',
    tags: chars.map((ch, j) => [() => V3(xs[j], 0.02, -1.2), [group[j], `${CAST.characters[group[j]].build || ''} · ${CAST.characters[group[j]].outfit || ''}`]]),
    marks: Object.fromEntries(chars.map((ch, j) => [group[j], { get: () => ch.headWorld(), R: ch.R, when: [idx, idx + 1], caption: false }])),
  });
}

// 2. Billionaire 4 faces
{
  const FACES = ['smug', 'grin', 'shock', 'worried'], cs = FACES.map(() => person(studio.scene, CAST.characters[lead])), idx = T, RISER = 0.6;
  const riser = new THREE.Mesh(new THREE.BoxGeometry(1.4, RISER, 0.6), new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: 0.5 }));
  riser.position.set(0, RISER / 2, -1.6); studio.scene.add(riser); onCard.push([idx, cs]);
  const update = (t) => {
    showOnly(t); if (Math.floor(t) !== idx) return;
    cs.forEach((ch, j) => place(ch, (j % 2 ? 0.27 : -0.27), j < 2 ? -1.6 : -1.1, FACE_CAM, j < 2 ? RISER : 0));
    for (let pass = 0; pass < 2; pass++) {
      const y = pass ? (cs[0].headWorld().y + cs[2].headWorld().y) / 2 : 1.3;
      aimCam(studio, V3(0, y, -1.35 + 0.62 / Math.tan(HF(30) / 2)), V3(0, y - 0.04, -1.35), 30);
      cs.forEach((ch, j) => ch.pose(stand(ch, { x: 0, z: 0, arms: 'down', face: V3(1, 0, 0), expr: FACES[j] }), studio.camera));
    }
  };
  card(studio, update, 'BILLIONAIRE FACES', {
    look: 'studio',
    tags: cs.map((ch, j) => [() => ch.headWorld().add(V3(0, -ch.R * 1.6, 0)), FACES[j]]),
    marks: { lead: { get: () => cs[1].headWorld(), R: cs[1].R, when: [idx, idx + 1], caption: false } },
  });
}

// 3. Bank Lobby Set: Wide, Medium DoF, Prop Close-up
const bankStage = makeStage({ mood: withLook('day', 'indoor') });
const castSpecs = roles.map((k) => CAST.characters[k]);
const bank = bankLobbySet(bankStage.scene, { cast: castSpecs });
const A = person(bankStage.scene, CAST.characters.schemer);
const B = person(bankStage.scene, CAST.characters.agent);
const poseBank = () => {
  place(A, -0.34, -1.25, -Math.PI / 2 + 0.28);
  A.pose(stand(A, { x: 0, z: 0, arms: 'hips', face: V3(1, 0, 0.2), expr: 'smug' }), bankStage.camera);
  place(B, 0.28, -2.25, -Math.PI / 2 - 0.25);
  B.pose(stand(B, { x: 0, z: 0, arms: 'cross', face: V3(1, 0, -0.25), expr: 'stern' }), bankStage.camera);
};
card(bankStage, () => { aimCam(bankStage, V3(-0.10, 1.32, 1.55), V3(0, 1.05, -2.0), 50); bankStage.follow(0, 0, -2); poseBank(); },
  'BANK LOBBY · WIDE', { dof: null, marks: { lead: { get: () => A.headWorld(), R: A.R, caption: false } } });
card(bankStage, () => { aimCam(bankStage, V3(-0.22, 1.08, 0.85), V3(-0.18, 0.92, -1.65), 42); bankStage.follow(0, 0, -2); poseBank(); },
  'BANK LOBBY · MEDIUM (BLUR 10)', { dof: { cInf: 10, focus: 'lead' }, marks: { lead: { get: () => A.headWorld(), R: A.R, caption: false } } });
card(bankStage, () => {
  const k = bank.items.key.getWorldPosition(V3());
  aimCam(bankStage, V3(k.x + 0.35, k.y + 0.42, k.z + 0.72), V3(k.x, k.y + 0.02, k.z - 0.05), 36);
  poseBank();
}, 'PROP · FERRARI KEY & LOAN', {
  dof: { cInf: 12, focus: () => 0.82 },
  marks: { key: { get: () => bank.items.key.getWorldPosition(V3()), size: 0.4, caption: false } },
});

// 4. Vault Set + Red Ferrari Inside
const vaultStage = makeStage({ mood: withLook('day', 'indoor') });
const vault = vaultSet(vaultStage.scene, {});
const guard = person(vaultStage.scene, CAST.characters.officer);
const vCar = buildCar(CAST.cars.schemer);
vCar.position.set(-0.2, 0, -3.9); vCar.rotation.y = 0.28; vCar.add(blobShadow(5.4, 2.7));
vaultStage.scene.add(vCar);
vault.items.vaultDoor.rotation.y = 1.25;
card(vaultStage, () => {
  aimCam(vaultStage, V3(0.35, 1.45, 1.55), V3(0.15, 1.0, -3.4), 50);
  vaultStage.follow(0, 0, -3);
  place(guard, 0.85, -2.4, -Math.PI / 2 - 0.35);
  guard.pose(stand(guard, { x: 0, z: 0, arms: 'hips', face: V3(1, 0, 0.2), expr: 'stern' }), vaultStage.camera);
}, 'VAULT · WIDE + FERRARI', { marks: { guard: { get: () => guard.headWorld(), R: guard.R, caption: false } } });

// 5. Exterior New York Bank + Red Ferrari
const extStage = makeStage({ mood: withLook('day', 'outdoor') });
bankExteriorSet(extStage.scene);
const extCar = buildCar(CAST.cars.schemer);
extCar.position.set(-0.35, 0, -5.55); extCar.add(blobShadow(5.4, 2.7));
extStage.scene.add(extCar);
const extLead = person(extStage.scene, CAST.characters.schemer);
card(extStage, () => {
  aimCam(extStage, V3(3.4, 1.48, 1.4), V3(-0.15, 1.35, -7.8), 48);
  extStage.follow(0, 0, -6);
  place(extLead, 0.85, -8.35, -Math.PI / 2 - 0.35, 0.12);
  extLead.pose(stand(extLead, { x: 0, z: 0, arms: 'down', face: V3(1, 0, 0.15), expr: 'smug' }), extStage.camera);
}, 'EXTERIOR · NEW YORK BANK & FERRARI', {
  marks: { car: { get: () => V3(-0.35, 0.8, -5.55), size: 4.5, caption: false } },
});

// Labels overlay
const tmp = new THREE.Vector3();
run({
  shots,
  captions: [[0, '']],
  overlay: (ctx, t) => {
    const i = Math.min(labels.length - 1, Math.floor(t)), L = labels[i], cam = shots[i].stage.camera;
    ctx.save(); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.font = '800 58px Cap, sans-serif'; ctx.lineWidth = 11; ctx.strokeStyle = '#111'; ctx.fillStyle = '#fff';
    ctx.strokeText(L.title, 540, 125); ctx.fillText(L.title, 540, 125);
    for (const [fn, text] of L.tags) {
      tmp.copy(fn()).project(cam);
      const x = (tmp.x + 1) / 2 * 1080, y = (1 - tmp.y) / 2 * 1920 + 50;
      [].concat(text).forEach((line, k) => {
        ctx.font = `800 ${k ? 26 : 34}px Cap, sans-serif`; ctx.lineWidth = 8;
        ctx.strokeText(line, x, y + k * 36); ctx.fillText(line, x, y + k * 36);
      });
    }
    ctx.restore();
  },
});
