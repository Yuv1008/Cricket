import * as THREE from 'three';

export const IPL_TEAMS = [
  { name: 'Mumbai Indians',        short: 'MI',   primary: 0x004BA0, secondary: 0xFFD700, logo: '/assets/logos/mi.jpg'   },
  { name: 'Chennai Super Kings',   short: 'CSK',  primary: 0xFFDB00, secondary: 0x003399, logo: '/assets/logos/csk.jpg'  },
  { name: 'Royal Challengers',     short: 'RCB',  primary: 0xCC0000, secondary: 0xFFD700, logo: '/assets/logos/rcb.png'  },
  { name: 'Kolkata Knight Riders', short: 'KKR',  primary: 0x3A225D, secondary: 0xFFD700, logo: '/assets/logos/kkr.jpg'  },
  { name: 'Delhi Capitals',        short: 'DC',   primary: 0x004CC5, secondary: 0xFF3B10, logo: '/assets/logos/dc.png'   },
  { name: 'Sunrisers Hyderabad',   short: 'SRH',  primary: 0xFF6B00, secondary: 0x111111, logo: '/assets/logos/srh.png'  },
  { name: 'Punjab Kings',          short: 'PBKS', primary: 0xDD0000, secondary: 0xAAAAAA, logo: '/assets/logos/pbks.jpg' },
  { name: 'Rajasthan Royals',      short: 'RR',   primary: 0xE63994, secondary: 0x254AA5, logo: '/assets/logos/rr.avif'  },
  { name: 'Gujarat Titans',        short: 'GT',   primary: 0x1C4EDE, secondary: 0xFFD700, logo: '/assets/logos/mi.jpg'   },
  { name: 'Lucknow Super Giants',  short: 'LSG',  primary: 0xA22CFF, secondary: 0xFCBC04, logo: '/assets/logos/rcb.png'  },
];
export const PLAYER_TEAM = IPL_TEAMS[0];

export async function preloadCharacterTextures() {}

const SKIN = 0xc48050;
const SOLE = new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.92 });

function mp(hex, rough = 0.85, metal = 0) {
  return new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal });
}
function mk(geo, mat) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}
function put(g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = mk(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  g.add(m);
  return m;
}

function makeTorso(jerseyHex) {
  const mat = mp(jerseyHex, 0.88);
  const pts = [
    new THREE.Vector2(0.158, 0.00),
    new THREE.Vector2(0.162, 0.03),
    new THREE.Vector2(0.138, 0.15),
    new THREE.Vector2(0.132, 0.22),
    new THREE.Vector2(0.158, 0.32),
    new THREE.Vector2(0.185, 0.42),
    new THREE.Vector2(0.192, 0.50),
    new THREE.Vector2(0.182, 0.57),
    new THREE.Vector2(0.110, 0.62),
    new THREE.Vector2(0.070, 0.64),
  ];
  const m = mk(new THREE.LatheGeometry(pts, 22), mat);
  m.scale.set(1.12, 1.0, 0.80);
  return m;
}

function buildLeg(g, sx, thighFwd, kneeBend, pantsHex, bootHex = 0x111111) {
  const P = mp(pantsHex, 0.90);
  const B = mp(bootHex, 0.65, 0.05);
  const W = mp(0xf0f0f0, 0.92);

  const hp = mk(new THREE.SphereGeometry(0.086, 12, 10), P);
  hp.position.set(sx, 0.94, 0); g.add(hp);

  const TG = new THREE.Group();
  TG.position.set(sx, 0.94, 0); TG.rotation.x = thighFwd; g.add(TG);
  put(TG, new THREE.CylinderGeometry(0.090, 0.074, 0.43, 12), P, 0, -0.215);

  const KG = new THREE.Group(); KG.position.y = -0.44; TG.add(KG);
  put(KG, new THREE.SphereGeometry(0.076, 12, 10), P);

  const SG = new THREE.Group(); SG.rotation.x = -kneeBend; KG.add(SG);
  put(SG, new THREE.CylinderGeometry(0.067, 0.055, 0.38, 12), P, 0, -0.19);

  const AG = new THREE.Group(); AG.position.y = -0.395; SG.add(AG);
  put(AG, new THREE.SphereGeometry(0.060, 10, 8), P);
  put(AG, new THREE.CylinderGeometry(0.064, 0.064, 0.058, 10), W, 0, 0.042);

  const FG = new THREE.Group(); FG.rotation.x = (kneeBend - thighFwd) * 0.65; AG.add(FG);
  put(FG, new THREE.BoxGeometry(0.128, 0.080, 0.245), B, 0, -0.042, 0.033);
  put(FG, new THREE.BoxGeometry(0.130, 0.020, 0.205), SOLE, 0, -0.004, 0.027);
  put(FG, new THREE.BoxGeometry(0.128, 0.048, 0.070), B, 0, -0.042, -0.087);
}

function buildArm(g, sx, sleeveMat, skinMat, upRot, elbowBend) {
  const sh = mk(new THREE.SphereGeometry(0.106, 12, 10), sleeveMat);
  sh.position.set(sx, 1.46, 0); g.add(sh);

  const UAG = new THREE.Group();
  UAG.position.set(sx, 1.46, 0);
  UAG.rotation.set(upRot.x ?? 0, upRot.y ?? 0, upRot.z ?? 0); g.add(UAG);
  put(UAG, new THREE.CylinderGeometry(0.070, 0.062, 0.33, 12), sleeveMat, 0, -0.165);

  const EG = new THREE.Group(); EG.position.y = -0.35; UAG.add(EG);
  put(EG, new THREE.SphereGeometry(0.062, 12, 10), skinMat);

  const FG = new THREE.Group(); FG.rotation.x = elbowBend; EG.add(FG);
  put(FG, new THREE.CylinderGeometry(0.056, 0.047, 0.30, 12), skinMat, 0, -0.15);

  const WG = new THREE.Group(); WG.position.y = -0.315; FG.add(WG);
  put(WG, new THREE.SphereGeometry(0.049, 10, 8), skinMat);
  const hand = mk(new THREE.BoxGeometry(0.070, 0.057, 0.060), skinMat);
  hand.position.y = -0.046; WG.add(hand);
  return WG;
}

function buildHead(g, skinMat, helmetHex, y) {
  
  put(g, new THREE.CylinderGeometry(0.068, 0.068, 0.14, 10), skinMat, 0, y - 0.07);
  
  const head = mk(new THREE.SphereGeometry(0.175, 14, 10), skinMat);
  head.position.set(0, y + 0.085, 0); g.add(head);
  
  const hmat = mp(helmetHex, 0.55, 0.2);
  const helm = mk(new THREE.SphereGeometry(0.195, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hmat);
  helm.position.set(0, y + 0.085, 0); g.add(helm);
  
  put(g, new THREE.CylinderGeometry(0.210, 0.230, 0.030, 14), hmat, 0, y + 0.01, 0.02);
  
  const fgmat = mp(0x888888, 0.4, 0.6);
  for (let i = 0; i < 3; i++)
    put(g, new THREE.BoxGeometry(0.008, 0.14, 0.008), fgmat, -0.06 + i * 0.06, y + 0.01, 0.20);
  
  [-1, 1].forEach(s =>
    put(g, new THREE.BoxGeometry(0.030, 0.14, 0.090), hmat, s * 0.205, y + 0.04, -0.02)
  );
}

function buildGlove(g, x, y, z) {
  const gmat = mp(0xffffff, 0.88);
  const inner = mp(0xdd4400, 0.90);
  put(g, new THREE.BoxGeometry(0.085, 0.095, 0.065), gmat, x, y, z);
  put(g, new THREE.BoxGeometry(0.083, 0.030, 0.063), inner, x, y + 0.062, z);
}

function buildPad(g, sx) {
  const pmat = mp(0xffffff, 0.92);
  put(g, new THREE.BoxGeometry(0.110, 0.55, 0.090), pmat, sx * 0.10, 0.55, 0.068);
  put(g, new THREE.BoxGeometry(0.108, 0.18, 0.088), pmat, sx * 0.10, 0.27, 0.068);
}

function buildBat(g) {
  const handle = mp(0xd4a060, 0.8);
  const blade  = mp(0xd4a060, 0.75);
  const grip   = mp(0x222222, 0.9);

  const batG = new THREE.Group();
  
  put(batG, new THREE.CylinderGeometry(0.018, 0.018, 0.32, 8), grip, 0, 0.16);
  
  put(batG, new THREE.CylinderGeometry(0.016, 0.024, 0.22, 8), handle, 0, -0.11);
  
  const bl = mk(new THREE.BoxGeometry(0.105, 0.52, 0.038), blade);
  bl.position.set(0, -0.48, 0); batG.add(bl);
  
  put(batG, new THREE.BoxGeometry(0.018, 0.50, 0.026), mp(0xb88840, 0.8), 0, -0.48, -0.030);

  
  batG.position.set(0.25, 1.00, -0.06);
  batG.rotation.set(-0.55, 0.15, -0.82);
  g.add(batG);
  return batG;
}

export function buildBatsman(scene, team) {
  const g = new THREE.Group();
  const J = mp(team.primary, 0.88);
  const S = mp(SKIN, 0.76);
  const W = mp(0xfafafa, 0.92);

  
  buildLeg(g,  0.10, 0.15, 0.25, 0xfafafa);
  buildLeg(g, -0.10, 0.10, 0.20, 0xfafafa);

  
  buildPad(g,  1);
  buildPad(g, -1);

  
  const torso = makeTorso(team.primary);
  torso.position.set(0, 0.90, 0); g.add(torso);

  
  put(g, new THREE.BoxGeometry(0.08, 0.12, 0.02), mp(team.secondary, 0.9), 0, 1.20, 0.195);

  
  const sleeveMat = J.clone();
  buildArm(g,  0.32, sleeveMat, S.clone(), { x: -0.5, z:  0.3 }, 0.8);
  buildArm(g, -0.32, sleeveMat, S.clone(), { x: -0.6, z: -0.2 }, 0.6);

  
  buildGlove(g,  0.42, 1.05, -0.06);
  buildGlove(g, -0.42, 1.00, -0.02);

  
  buildHead(g, S.clone(), team.primary, 1.64);

  
  g._bat = buildBat(g);

  g.scale.setScalar(1.3);
  g.position.set(0, 0, -8.2); 
  scene.add(g);
  return g;
}

export function buildBowler(scene, team) {
  const g = new THREE.Group();
  const J = mp(team.primary, 0.88);
  const S = mp(SKIN, 0.76);

  
  buildLeg(g,  0.12, 0.55, 0.40, team.primary);
  buildLeg(g, -0.12, -0.1, 0.10, team.primary);

  
  const torso = makeTorso(team.primary);
  torso.position.set(0, 0.90, 0); g.add(torso);
  put(g, new THREE.BoxGeometry(0.08, 0.12, 0.02), mp(team.secondary, 0.9), 0, 1.20, 0.195);

  const sl = J.clone();
  
  buildArm(g,  0.32, sl, S.clone(), { x: -1.2, z:  0.1 }, -0.3);
  
  buildArm(g, -0.32, sl, S.clone(), { x: -0.2, z:  0.3 }, 0.5);

  buildHead(g, S.clone(), team.primary, 1.64);

  g.scale.setScalar(1.2);
  g.rotation.y = Math.PI; 
  g.position.set(0, 0, 20);
  scene.add(g);
  return g;
}

export function buildUmpire(scene, x, z) {
  const g = new THREE.Group();
  const W = mp(0xfafafa, 0.92);
  const B = mp(0x111111, 0.85);
  const S = mp(SKIN, 0.76);
  const H = mp(0xfafafa, 0.70); 

  
  buildLeg(g,  0.10, 0.0, 0.0, 0x111111);
  buildLeg(g, -0.10, 0.0, 0.0, 0x111111);

  
  const torso = makeTorso(0xfafafa);
  torso.position.set(0, 0.90, 0); g.add(torso);

  
  buildArm(g,  0.30, W.clone(), S.clone(), { x: -0.3, z:  0.15 }, 0.4);
  buildArm(g, -0.30, W.clone(), S.clone(), { x: -0.3, z: -0.15 }, 0.4);

  
  put(g, new THREE.CylinderGeometry(0.068, 0.068, 0.14, 10), S.clone(), 0, 1.57);
  const head = mk(new THREE.SphereGeometry(0.175, 14, 10), S.clone());
  head.position.set(0, 1.735, 0); g.add(head);
  
  put(g, new THREE.CylinderGeometry(0.18, 0.18, 0.14, 12), H, 0, 1.82);
  put(g, new THREE.CylinderGeometry(0.24, 0.24, 0.025, 12), H, 0, 1.76, 0.01);

  g.scale.setScalar(1.1);
  g.position.set(x, 0, z);
  g.rotation.y = Math.atan2(-x, -z);
  scene.add(g);
  return g;
}

export function buildFielder(team) {
  const g = new THREE.Group();
  const J = mp(team.primary, 0.88);
  const S = mp(SKIN, 0.76);

  buildLeg(g,  0.10, 0.0, 0.0, team.primary);
  buildLeg(g, -0.10, 0.0, 0.0, team.primary);

  const torso = makeTorso(team.primary);
  torso.position.set(0, 0.90, 0); g.add(torso);

  const sl = J.clone();
  buildArm(g,  0.30, sl, S.clone(), { x: -0.1, z:  0.12 }, 0.3);
  buildArm(g, -0.30, sl, S.clone(), { x: -0.1, z: -0.12 }, 0.3);

  buildHead(g, S.clone(), team.primary, 1.64);

  return g;
}
