// Main 3D Video Studio edit: "The $15 Ferrari Parking Loophole" (~43.84 s)
import { THREE, V3, clamp, lerp, ease, DEG, track, aim, run } from 'engine/core.js';
import { makeStage } from 'engine/stage.js';
import { blobShadow } from 'engine/materials.js';
import { buildCar, rollWheels, brakeLights } from 'engine/cars.js';
import { makeChar, stand, exprAt, talkAt } from 'engine/chars.js';
import { captionsFromWords, sentenceStarts, wordTime } from 'engine/captions.js';
import { paperBurst } from 'engine/transitions.js';
import CAST from './cast.json' with { type: 'json' };
import WORDS from './audio/vo.words.json' with { type: 'json' };
import { bankLobbySet, vaultSet, bankExteriorSet, withLook } from './sets.js';

const S = sentenceStarts(WORDS);
const WT = (word, from = 0) => wordTime(WORDS, word, from) ?? from;
const DUR = WORDS[WORDS.length - 1].e + 0.04; // ~43.84s
const FACE_CAM = -Math.PI / 2;

function addPerson(scene, spec) {
  const g = new THREE.Group(), ch = makeChar(spec);
  g.add(ch); scene.add(g); ch.holder = g; return ch;
}
function place(ch, x, z, yaw = FACE_CAM, y = 0) {
  ch.holder.position.set(x, y, z); ch.holder.rotation.y = yaw;
}

const burstFX = paperBurst({ origin: [0, -0.65], n: 600 });

// ================================================================== STAGE A: EXTERIOR HOOK (0 -> 2.45s)
const extStage = makeStage({ mood: withLook('day', 'outdoor') });
bankExteriorSet(extStage.scene);
const ferrariExt = buildCar(CAST.cars.schemer);
ferrariExt.position.set(-0.35, 0, -5.55); ferrariExt.add(blobShadow(5.4, 2.7));
extStage.scene.add(ferrariExt);
const trafficCar = buildCar(CAST.cars.traffic);
trafficCar.add(blobShadow(5.0, 2.5)); extStage.scene.add(trafficCar);
const billExt = addPerson(extStage.scene, CAST.characters.schemer);

// Push smoothly from the red Ferrari toward New York Bank entrance
const CAM_EXT = track([
  [0.00, 3.80, 1.38, -0.45, -0.25, 0.92, -5.85, 0, 44],
  [2.50, 1.55, 1.48, -4.60, 0.10, 1.25, -9.20, 0, 40],
]);

function updateExt(t) {
  const k = CAM_EXT(t);
  aim(extStage.camera, k, V3(0, 0, 0));
  extStage.frame(); extStage.follow(0, 0, -6);

  // Passing background traffic on far lane
  const tx = -18 + t * 14;
  trafficCar.position.set(tx, 0, 1.85); rollWheels(trafficCar, tx);
  brakeLights(ferrariExt, t < 0.7);

  // Billionaire walks up the bank steps toward the entrance
  const walkU = clamp(t / 2.45);
  const bx = lerp(0.95, 0.05, walkU), bz = lerp(-7.8, -10.1, walkU);
  place(billExt, bx, bz, -Math.PI * 0.65, lerp(0.12, 0.22, walkU));
  billExt.pose(stand(billExt, {
    x: 0, z: 0, arms: 'hips', walk: t * 6.5,
    face: V3(0.85, 0.05, 0.5), expr: exprAt([[0, 'smug'], [0.6, 'grin']], t),
  }), extStage.camera);
}

// ================================================================== STAGE B: BANK LOBBY (Shared indoor set)
const bankStage = makeStage({ mood: withLook('day', 'indoor') });
const castList = Object.values(CAST.characters);
const bank = bankLobbySet(bankStage.scene, { cast: castList });
const billBank = addPerson(bankStage.scene, CAST.characters.schemer);
const banker = addPerson(bankStage.scene, CAST.characters.agent);
const buddy = addPerson(bankStage.scene, CAST.characters.buddy);
const billCool = addPerson(bankStage.scene, { ...CAST.characters.schemer, acc: ['sunglasses'] });

// Register key gag props with readable key window during their active shots
bank.items.feeTag.userData.text.key = (t) => t >= S[6] && t < S[7];

// Shot 1B (2.45 -> S[1]=6.43): Billionaire walks to counter asking for $5,000
const CAM_B1 = track([
  [2.45, -0.35, 1.36, 1.35, -0.05, 0.98, -1.85, 0, 46],
  [6.45, -0.25, 1.24, 0.60, -0.05, 0.96, -1.85, 0, 41],
]);

// Shot 2 (S[1]=6.43 -> S[2]=8.34): Banker says they need collateral
const CAM_B2 = track([
  [6.40, -0.20, 1.18, -0.15, 0.35, 1.02, -2.35, 0, 36],
  [8.40, -0.05, 1.16, -0.45, 0.35, 1.02, -2.35, 0, 33],
]);

// Shot 3 (S[2]=8.34 -> S[3]=13.64): Billionaire slams Ferrari keys onto desk!
const slamT = WT('slams', S[2]);
const CAM_B3 = track([
  [8.30, -0.55, 1.24, 0.45, -0.05, 0.85, -1.65, 0, 44],
  [10.20, -0.35, 1.14, -0.15, -0.05, 0.78, -1.65, 0, 38],
  [13.70, -0.25, 1.10, -0.42, -0.05, 0.78, -1.65, 0, 35],
]);

// Shot 4 (S[3]=13.64 -> S[5]=18.12): Bankers laugh, billionaire deadpan
const CAM_B4 = track([
  [13.60, -0.45, 1.20, -0.05, 0.48, 0.98, -2.30, 0, 40],
  [18.20, -0.25, 1.18, -0.55, 0.52, 0.98, -2.30, 0, 36],
]);

// Shot 6 (S[6]=22.56 -> S[7]=29.08): Two weeks later — pays $5,000 + $15 interest
const CAM_B6 = track([
  [22.50, -0.40, 1.24, 0.45, -0.15, 0.86, -1.75, 0, 43],
  [29.15, -0.25, 1.16, -0.28, -0.10, 0.82, -1.75, 0, 38],
]);

// Shot 7 (S[7]=29.08 -> S[9]=36.29): Confused banker stops him
const CAM_B7 = track([
  [29.05, -0.18, 1.16, -0.15, 0.35, 1.00, -2.35, 0, 35],
  [33.80, -0.05, 1.15, -0.48, 0.36, 1.00, -2.35, 2.5, 32],
  [36.35, 0.02, 1.15, -0.68, 0.36, 1.00, -2.35, 4.0, 30],
]);

// Shot 8 (S[9]=36.29 -> 38.65): Billionaire smiles (shades on)
const CAM_B8 = track([
  [36.25, -0.15, 1.14, -0.45, -0.50, 0.94, -1.18, 0, 34],
  [38.70, -0.25, 1.12, -0.75, -0.50, 0.95, -1.18, -2.0, 30],
]);

function updateBank(t) {
  let k = CAM_B1(t);
  if (t >= S[1] && t < S[2]) k = CAM_B2(t);
  else if (t >= S[2] && t < S[3]) k = CAM_B3(t);
  else if (t >= S[3] && t < S[5]) k = CAM_B4(t);
  else if (t >= S[6] && t < S[7]) k = CAM_B6(t);
  else if (t >= S[7] && t < S[9]) k = CAM_B7(t);
  else if (t >= S[9]) k = CAM_B8(t);

  // 7-frame micro-kick impact when key slams desk
  const dtSlam = t - slamT;
  const kick = (dtSlam >= 0 && dtSlam < 0.24) ? Math.sin(dtSlam * 95) * Math.exp(-9 * dtSlam) * 0.035 : 0;
  aim(bankStage.camera, [k[0], k[1] + kick, k[2], k[3], k[4], k[5], k[6] + kick * 12, k[7]], V3(0, 0, 0));
  bankStage.frame(); bankStage.follow(0, 0, -2);

  // Props visibility by beat
  const isTwoWeeks = t >= S[6];
  bank.items.days.visible = isTwoWeeks;
  bank.items.cash.visible = isTwoWeeks;
  bank.items.feeTag.visible = t >= S[6] && t < S[7] + 0.5;
  bank.items.loanPaper.visible = !isTwoWeeks;
  if (isTwoWeeks) bank.items.cash.grow(clamp((t - S[6]) / 1.5));

  // Key position: rises then slams onto desk at slamT!
  const keyDrop = ease(slamT - 0.2, slamT + 0.05, t);
  const keyLift = t < S[2] ? 0 : 1;
  bank.items.key.visible = t >= S[2] - 0.2 && t < S[5];
  bank.items.key.position.set(-0.08, bank.items.counter.top + 0.005 + (1 - keyDrop) * 0.42 * keyLift, -1.63);

  // Characters
  const showCool = t >= S[9];
  billBank.holder.visible = !showCool;
  billCool.holder.visible = showCool;
  buddy.holder.visible = t >= S[3] && t < S[5];

  const actBill = showCool ? billCool : billBank;
  place(actBill, -0.58, -1.12, -Math.PI / 2 + 0.28);
  place(banker, 0.38, -2.35, -Math.PI / 2 - 0.28);
  place(buddy, 0.98, -2.30, -Math.PI / 2 - 0.42);

  const billSay = (t >= 2.45 && t < S[1]) || t >= S[9];
  const billExprBase = t >= S[9] ? 'grin' : (t >= S[3] && t < S[5] ? 'calm' : 'smug');
  const billExpr = billSay
    ? talkAt(exprAt([[0, billExprBase]], t), WORDS.filter((w) => (t < S[1] ? w.s < S[1] : w.s >= S[10])), t, { rate: 4.5 })
    : exprAt([[0, billExprBase]], t, { blink: t < S[3] || t >= S[6] });

  const slamArm = ease(slamT - 0.25, slamT, t) * (1 - ease(slamT + 0.25, slamT + 0.7, t));
  actBill.pose(stand(actBill, {
    x: 0, z: 0,
    arms: slamArm > 0.1 ? 'point' : (t >= S[6] ? 'hips' : 'down'),
    lean: slamArm * 0.22,
    face: V3(1, 0, 0.25),
    expr: billExpr,
  }), bankStage.camera);

  const bankerSay = (t >= S[1] && t < S[2]) || (t >= S[7] && t < S[9]);
  const bankerExprBase = (t >= S[3] && t < S[5]) ? 'grin' : (t >= S[7] ? 'worried' : (t >= S[2] ? 'shock' : 'stern'));
  const bankerExpr = bankerSay
    ? talkAt(exprAt([[0, bankerExprBase]], t), WORDS.filter((w) => (t < S[2] ? w.s >= S[1] && w.s < S[2] : w.s >= S[7] && w.s < S[9])), t, { rate: 4.5 })
    : exprAt([[0, bankerExprBase]], t);

  banker.pose(stand(banker, {
    x: 0, z: 0,
    arms: t >= S[7] ? 'shrug' : (t >= S[3] && t < S[5] ? 'hips' : 'cross'),
    lean: (t >= S[3] && t < S[5]) ? -0.15 * Math.abs(Math.sin(t * 7)) : 0,
    face: V3(1, 0, -0.25),
    expr: bankerExpr,
  }), bankStage.camera);

  if (buddy.holder.visible) {
    buddy.pose(stand(buddy, {
      x: 0, z: 0, arms: 'hips',
      lean: -0.14 * Math.abs(Math.sin(t * 7.5 + 1)),
      face: V3(1, 0, -0.35),
      expr: exprAt([[S[3], 'grin']], t),
    }), bankStage.camera);
  }
}

// ================================================================== STAGE C: UNDERGROUND VAULT (Act 2 lock & Act 3 reveal)
const vaultStage = makeStage({ mood: withLook('day', 'indoor') });
const vault = vaultSet(vaultStage.scene, {});
const vaultCar = buildCar(CAST.cars.schemer);
vaultCar.add(blobShadow(5.4, 2.7)); vaultStage.scene.add(vaultCar);
const guard = addPerson(vaultStage.scene, CAST.characters.officer);
const billVault = addPerson(vaultStage.scene, { ...CAST.characters.schemer, acc: ['sunglasses'] });
vault.items.vipSign.userData.text.key = (t) => t >= 39.2;

const CAM_V1 = track([
  [18.0, 0.25, 1.45, 1.20, 0, 1.05, -2.5, 0, 48],
  [22.6, 0.05, 1.32, 0.20, 0, 1.15, -1.4, 0, 40],
]);

const CAM_V2 = track([
  [38.5, 0.20, 1.32, 0.55, 0, 1.10, -3.2, 0, 46],
  [41.5, 0.55, 1.25, -0.65, -0.1, 1.05, -3.8, 0, 42],
  [44.0, 0.95, 1.20, -1.20, -0.15, 0.95, -4.0, 0, 38],
]);

function updateVault(t) {
  const isReveal = t >= 38.5;
  const k = isReveal ? CAM_V2(t) : CAM_V1(t);
  aim(vaultStage.camera, k, V3(0, 0, 0));
  vaultStage.frame(); vaultStage.follow(0, 0, -3);

  vault.items.vipSign.visible = isReveal;
  billVault.holder.visible = isReveal;
  guard.holder.visible = !isReveal;

  if (!isReveal) {
    // Car drives into vault then door swings shut + wheel spins
    const driveU = ease(S[5], S[5] + 1.8, t);
    const cz = lerp(-1.2, -3.9, driveU);
    vaultCar.position.set(0, 0, cz); vaultCar.rotation.y = 0.22;
    rollWheels(vaultCar, -driveU * 3.0);

    const closeU = ease(S[5] + 1.6, S[5] + 3.4, t);
    vault.items.vaultDoor.rotation.y = lerp(1.35, 0.0, closeU);
    vault.items.wheel.rotation.z = closeU * Math.PI * 2.5;

    place(guard, 1.85, -0.4, -Math.PI / 2 - 0.35);
    guard.pose(stand(guard, { x: 0, z: 0, arms: 'cross', face: V3(1, 0, 0.2), expr: exprAt([[S[5], 'stern']], t) }), vaultStage.camera);
  } else {
    // Payoff reveal: door swings wide open showing Ferrari + $15 VIP PARKING!
    const openU = ease(38.6, 40.0, t);
    vault.items.vaultDoor.rotation.y = lerp(0.0, 1.55, openU);
    vault.items.wheel.rotation.z = -openU * Math.PI * 1.5;
    vaultCar.position.set(-0.2, 0, -3.8); vaultCar.rotation.y = 0.35;

    place(billVault, 1.15, -3.2, -Math.PI / 2 - 0.45);
    billVault.pose(stand(billVault, {
      x: 0, z: 0, arms: 'hips', face: V3(1, 0, 0.25),
      expr: talkAt(exprAt([[38.5, 'grin']], t), WORDS.filter((w) => w.s >= 38.8), t, { rate: 4.5 }),
    }), vaultStage.camera);
  }
}

// ================================================================== THE EDIT
run({
  shots: [
    // Shot 1A (0 -> 2.45s): Outdoor Ferrari + Billionaire walking up bank steps
    {
      start: 0, end: 2.45, stage: extStage, update: updateExt, grade: extStage.grade, type: 'house',
      marks: {
        'bill.head': { get: () => billExt.headWorld(), R: billExt.R, hero: true },
        'ferrari': { get: () => ferrariExt.getWorldPosition(V3()).setY(0.8), size: 4.5, caption: false },
      },
    },
    // Shot 1B (2.45 -> S[1]): Inside bank lobby, billionaire asks for $5,000 loan
    {
      start: 2.45, end: S[1], stage: bankStage, update: updateBank, grade: bankStage.grade, type: 'twoshot',
      in: { type: 'dissolve', frames: 7 }, bed: 'room',
      marks: {
        'bill.head': { get: () => billBank.headWorld(), R: billBank.R, hero: true },
        'banker.head': { get: () => banker.headWorld(), R: banker.R },
      },
    },
    // Shot 2 (S[1] -> S[2]): Banker demands collateral
    {
      start: S[1], end: S[2], stage: bankStage, update: updateBank, grade: bankStage.grade, type: 'talker',
      dof: { cInf: 10, focus: 'banker.head' }, bed: 'room',
      marks: {
        'banker.head': { get: () => banker.headWorld(), R: banker.R, hero: true },
      },
    },
    // Shot 3 (S[2] -> S[3]): Billionaire slams Ferrari keys onto desk
    {
      start: S[2], end: S[3], stage: bankStage, update: updateBank, grade: bankStage.grade, type: 'twoshot',
      bed: 'room',
      marks: {
        'bill.head': { get: () => billBank.headWorld(), R: billBank.R, hero: true },
        'banker.head': { get: () => banker.headWorld(), R: banker.R },
      },
    },
    // Shot 4 (S[3] -> S[5]): Bankers can't stop laughing
    {
      start: S[3], end: S[5], stage: bankStage, update: updateBank, grade: bankStage.grade, type: 'twoshot',
      dof: { cInf: 10, focus: 'banker.head' }, bed: 'room',
      marks: {
        'banker.head': { get: () => banker.headWorld(), R: banker.R, hero: true },
        'buddy.head': { get: () => buddy.headWorld(), R: buddy.R },
      },
    },
    // Shot 5 (S[5] -> S[6]): Ferrari driven into underground vault & locked tight
    {
      start: S[5], end: S[6], stage: vaultStage, update: updateVault, grade: vaultStage.grade, type: 'wide',
      in: { type: 'dissolve', frames: 8 }, bed: 'room',
      marks: {
        'guard.head': { get: () => guard.headWorld(), R: guard.R, hero: true },
        'car': { get: () => vaultCar.getWorldPosition(V3()).setY(0.75), size: 4.5, caption: false },
      },
    },
    // Shot 6 (S[6] -> S[7]): Two weeks later — pays $5,000 + $15 interest
    {
      start: S[6], end: S[7], stage: bankStage, update: updateBank, grade: bankStage.grade, type: 'twoshot',
      in: { type: 'burst', frames: 18, fx: burstFX, sound: 'paper_burst' }, bed: 'room',
      marks: {
        'bill.head': { get: () => billBank.headWorld(), R: billBank.R, hero: true },
        'banker.head': { get: () => banker.headWorld(), R: banker.R },
      },
    },
    // Shot 7 (S[7] -> S[9]): Confused banker stops him
    {
      start: S[7], end: S[9], stage: bankStage, update: updateBank, grade: bankStage.grade, type: 'talker',
      dof: { cInf: 12, focus: 'banker.head' }, bed: 'room',
      marks: {
        'banker.head': { get: () => banker.headWorld(), R: banker.R, hero: true },
      },
    },
    // Shot 8 (S[9] -> 38.65): Billionaire smiles
    {
      start: S[9], end: 38.65, stage: bankStage, update: updateBank, grade: bankStage.grade, type: 'talker',
      in: { type: 'dissolve', frames: 7 }, dof: { cInf: 12, focus: 'bill.head' }, bed: 'room',
      marks: {
        'bill.head': { get: () => billCool.headWorld(), R: billCool.R, hero: true },
      },
    },
    // Shot 9 (38.65 -> DUR): Vault opens — "$15 VIP PARKING" punchline reveal
    {
      start: 38.65, end: DUR, stage: vaultStage, update: updateVault, grade: vaultStage.grade, type: 'wide',
      in: { type: 'dissolve', frames: 8, slow: true }, bed: 'room',
      marks: {
        'bill.head': { get: () => billVault.headWorld(), R: billVault.R, hero: true },
        'car': { get: () => vaultCar.getWorldPosition(V3()).setY(0.75), size: 4.5, caption: false },
      },
    },
  ],
  captions: captionsFromWords(WORDS),
  samples: (t) => (t < 2.4 ? 2 : 1),
  sound: [
    [0.10, 'engine_pass', { gain: -6 }],
    [slamT, 'thud', { gain: 0 }],
    [slamT + 0.04, 'pop', { gain: -4 }],
    [S[3] + 0.15, 'boing', { gain: -6 }],
    [S[5] + 0.15, 'engine_rev', { gain: -5 }],
    [S[5] + 2.4, 'crunch', { gain: -8, args: { size: 0.4, glass: 0 } }],
    [S[6] + 1.2, 'cash_register', { gain: -3 }],
    [S[7] - 0.35, 'record_scratch', { gain: -4 }],
    [38.75, 'ding', { gain: -2 }],
    [39.80, 'engine_rev', { gain: -4 }],
  ],
  music: {
    stops: [S[7], S[10]],
    tag: S[10],
    bpm: 112,
  },
});
