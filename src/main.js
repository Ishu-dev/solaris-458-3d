// SOLARIS 458: Photorealistic Scroll-Driven 3D Automotive Showroom + Wind-Tunnel GPU Particles.
// Loads the official Three.js Draco-compressed Ferrari 458 Italia GLB with PMREM studio reflections,
// spinning forged wheels, exploded chassis lift, translucent X-ray shell, and 3,600 airflow particles.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from '../vendor/OrbitControls.js';

const canvas = document.getElementById('stage3d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0c0e12');
scene.fog = new THREE.Fog('#0c0e12', 11, 28);

// Studio HDR environment reflections via PMREMGenerator + RoomEnvironment (gives authentic glossy paint reflections!)
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;

const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 60);
camera.position.set(4.1, 1.45, 4.3);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minDistance = 2.0;
controls.maxDistance = 10.5;
controls.target.set(0, 0.62, 0);
controls.enabled = false;

// Studio lighting rig
const keyLight = new THREE.DirectionalLight('#fff8ed', 2.2);
keyLight.position.set(5.0, 8.5, 4.5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.left = -3.6;
keyLight.shadow.camera.right = 3.6;
keyLight.shadow.camera.top = 3.6;
keyLight.shadow.camera.bottom = -3.6;
keyLight.shadow.bias = -0.0004;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight('#8ec4ff', 1.15);
rimLight.position.set(-5.0, 3.8, -5.0);
scene.add(rimLight);

const underGlow = new THREE.PointLight('#2ee6a6', 0, 5.2);
underGlow.position.set(0, 0.32, 0);
scene.add(underGlow);

// Overhead studio softbox lightbars
const barGeo = new THREE.BoxGeometry(0.22, 0.04, 5.4);
const barMat = new THREE.MeshBasicMaterial({ color: '#f4f7fc' });
for (const xOff of [-1.45, 0, 1.45]) {
  const bar = new THREE.Mesh(barGeo, barMat);
  bar.position.set(xOff, 4.0, 0);
  scene.add(bar);
}

// Dark brushed reflective studio floor + subtle turntable grid ring
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(44, 44),
  new THREE.MeshStandardMaterial({ color: '#101318', roughness: 0.28, metalness: 0.35 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const ring = new THREE.Mesh(
  new THREE.RingGeometry(2.68, 2.72, 80),
  new THREE.MeshBasicMaterial({ color: '#2b3340', side: THREE.DoubleSide })
);
ring.rotation.x = -Math.PI / 2;
ring.position.y = 0.003;
scene.add(ring);

// Soft procedural contact shadow decal under the tires
const shCanvas = document.createElement('canvas');
shCanvas.width = 256;
shCanvas.height = 512;
const shCtx = shCanvas.getContext('2d');
const shGrad = shCtx.createRadialGradient(128, 256, 20, 128, 256, 125);
shGrad.addColorStop(0, 'rgba(0,0,0,0.82)');
shGrad.addColorStop(0.65, 'rgba(0,0,0,0.45)');
shGrad.addColorStop(1, 'rgba(0,0,0,0.0)');
shCtx.fillStyle = shGrad;
shCtx.fillRect(0, 0, 256, 512);
const shadowPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(2.45, 4.95),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shCanvas), transparent: true, opacity: 0.85, depthWrite: false })
);
shadowPlane.rotation.x = -Math.PI / 2;
shadowPlane.position.y = 0.004;
scene.add(shadowPlane);

// Glowing underfloor battery pack revealed cleanly during Exploded / X-Ray chapters
const batteryPack = new THREE.Mesh(
  new THREE.BoxGeometry(1.18, 0.11, 2.15),
  new THREE.MeshStandardMaterial({
    color: '#148f6a',
    emissive: '#1ce0a0',
    emissiveIntensity: 0.15,
    roughness: 0.28,
    metalness: 0.5,
  })
);
batteryPack.position.set(0, 0.24, 0.08);
batteryPack.visible = false;
scene.add(batteryPack);

// GPU Pointer-Reactive Wind-Tunnel & Presence Particle Field (3,600 particles from Db_baJCupZh)
const P_COUNT = 3600;
const pPos = new Float32Array(P_COUNT * 3);
const pBase = new Float32Array(P_COUNT * 3);
const pCol = new Float32Array(P_COUNT * 3);
const cMint = new THREE.Color('#32e0a8');
const cAmber = new THREE.Color('#f0b818');
const cSlate = new THREE.Color('#6a86a8');

for (let i = 0; i < P_COUNT; i++) {
  const z = (i / P_COUNT) * 14 - 7;
  const lane = ((i * 2654435761) >>> 0) / 4294967296;
  const x = (lane - 0.5) * 4.6;
  const y = 0.16 + (((i * 1597334677) >>> 0) / 4294967296) * 2.0;
  pBase[i * 3] = x;
  pBase[i * 3 + 1] = y;
  pBase[i * 3 + 2] = z;
  pPos[i * 3] = x;
  pPos[i * 3 + 1] = y;
  pPos[i * 3 + 2] = z;

  const mix = i % 5 === 0 ? cAmber : i % 2 === 0 ? cMint : cSlate;
  pCol[i * 3] = mix.r;
  pCol[i * 3 + 1] = mix.g;
  pCol[i * 3 + 2] = mix.b;
}

const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
const pMat = new THREE.PointsMaterial({
  size: 0.028,
  vertexColors: true,
  transparent: true,
  opacity: 0.08,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const windPoints = new THREE.Points(pGeo, pMat);
scene.add(windPoints);

// Materials for live paint configurator & X-ray reveal
const bodyMat = new THREE.MeshPhysicalMaterial({
  color: new THREE.Color('#f0b818'),
  metalness: 0.62,
  roughness: 0.18,
  clearcoat: 1.0,
  clearcoatRoughness: 0.04,
});

const xrayBodyMat = new THREE.MeshPhysicalMaterial({
  color: new THREE.Color('#8ec2f5'),
  metalness: 0.15,
  roughness: 0.12,
  transparent: true,
  opacity: 0.16,
  depthWrite: false,
});

const glassMat = new THREE.MeshPhysicalMaterial({
  color: new THREE.Color('#141922'),
  metalness: 0.25,
  roughness: 0.04,
  transmission: 0.85,
  transparent: true,
  opacity: 0.85,
});

const detailsMat = new THREE.MeshStandardMaterial({
  color: new THREE.Color('#d8dce3'),
  metalness: 0.92,
  roughness: 0.22,
});

const parts = {
  body: null,
  bodyRestY: 0,
  glass: null,
  glassRestY: 0,
  wheels: [],
};

// Load high-detail Draco-compressed Ferrari 458 Italia GLB
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('./vendor/draco/');
const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

gltfLoader.load('./assets/ferrari.glb', (gltf) => {
  const carModel = gltf.scene.children[0];
  carModel.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  const bodyMesh = carModel.getObjectByName('body');
  if (bodyMesh) {
    bodyMesh.material = bodyMat;
    parts.body = bodyMesh;
    parts.bodyRestY = bodyMesh.position.y;
  }

  const glassMesh = carModel.getObjectByName('glass');
  if (glassMesh) {
    glassMesh.material = glassMat;
    parts.glass = glassMesh;
    parts.glassRestY = glassMesh.position.y;
  }

  for (const rimName of ['rim_fl', 'rim_fr', 'rim_rr', 'rim_rl', 'trim']) {
    const m = carModel.getObjectByName(rimName);
    if (m) m.material = detailsMat;
  }

  for (const wName of ['wheel_fl', 'wheel_fr', 'wheel_rl', 'wheel_rr']) {
    const w = carModel.getObjectByName(wName);
    if (w) parts.wheels.push(w);
  }

  scene.add(carModel);
});

// 5-Chapter Scroll Camera Choreography (Ferrari faces -Z, centered at origin)
const CHAPTER_CAMS = [
  { pos: new THREE.Vector3(3.7, 1.38, -4.1), tgt: new THREE.Vector3(0.0, 0.42, 0.0), explode: 0, xray: 0, wind: 0.08, spin: 0.5 },
  { pos: new THREE.Vector3(2.25, 0.58, -1.75), tgt: new THREE.Vector3(0.75, 0.34, -1.25), explode: 0, xray: 0, wind: 0.12, spin: 5.5 },
  { pos: new THREE.Vector3(3.8, 1.95, 3.2), tgt: new THREE.Vector3(0.0, 0.72, 0.0), explode: 1, xray: 0, wind: 0.18, spin: 0.4 },
  { pos: new THREE.Vector3(-3.8, 2.05, -3.1), tgt: new THREE.Vector3(0.0, 0.46, 0.0), explode: 0.18, xray: 1, wind: 0.32, spin: 1.8 },
  { pos: new THREE.Vector3(-4.1, 1.25, 3.8), tgt: new THREE.Vector3(0.0, 0.52, 0.0), explode: 0, xray: 0, wind: 0.90, spin: 4.0 },
];

const state = {
  orbitMode: false,
  forceExplode: false,
  forceXray: false,
  forceWind: false,
  scrollTarget: 0,
  scrollCur: 0,
  pointerX: 0,
  pointerY: 0,
};

function updateScrollTarget() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  state.scrollTarget = Math.max(0, Math.min(1, window.scrollY / maxScroll));
}
window.addEventListener('scroll', updateScrollTarget, { passive: true });
updateScrollTarget();

window.addEventListener('pointermove', (e) => {
  state.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
  state.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
});

const orbitBtn = document.getElementById('orbitBtn');
const explodeBtn = document.getElementById('explodeBtn');
const xrayBtn = document.getElementById('xrayBtn');
const windBtn = document.getElementById('windBtn');
const railDots = [...document.querySelectorAll('.rail-dot')];
const scrollCue = document.getElementById('scrollCue');
const progressFill = document.getElementById('progressFill');

orbitBtn.addEventListener('click', () => {
  state.orbitMode = !state.orbitMode;
  orbitBtn.setAttribute('aria-pressed', String(state.orbitMode));
  controls.enabled = state.orbitMode;
  document.body.classList.toggle('orbit-active', state.orbitMode);
});
explodeBtn.addEventListener('click', () => {
  state.forceExplode = !state.forceExplode;
  explodeBtn.setAttribute('aria-pressed', String(state.forceExplode));
});
xrayBtn.addEventListener('click', () => {
  state.forceXray = !state.forceXray;
  xrayBtn.setAttribute('aria-pressed', String(state.forceXray));
});
windBtn.addEventListener('click', () => {
  state.forceWind = !state.forceWind;
  windBtn.setAttribute('aria-pressed', String(state.forceWind));
});

railDots.forEach((dot) => {
  dot.addEventListener('click', () => {
    const idx = Number(dot.dataset.chapter);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: (idx / 4) * maxScroll, behavior: 'smooth' });
  });
});

const paintReadout = document.getElementById('paintReadout');
const swatches = [...document.querySelectorAll('.swatch')];
swatches.forEach((sw) => {
  sw.addEventListener('click', () => {
    swatches.forEach((s) => s.classList.remove('active'));
    sw.classList.add('active');
    bodyMat.color.set(sw.dataset.color);
    paintReadout.textContent = `Finish: ${sw.dataset.name} · Metallic clearcoat`;
  });
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const tmpPos = new THREE.Vector3();
const tmpTgt = new THREE.Vector3();
const curTgt = new THREE.Vector3(0, 0.42, 0);
let prevT = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - prevT) / 1000);
  prevT = now;
  const tSec = now * 0.001;

  state.scrollCur += (state.scrollTarget - state.scrollCur) * Math.min(1, dt * 6.5);
  const s = state.scrollCur;
  const fIdx = s * (CHAPTER_CAMS.length - 1);
  const i0 = Math.min(CHAPTER_CAMS.length - 2, Math.floor(fIdx));
  const i1 = i0 + 1;
  const frac = fIdx - i0;
  const u = frac * frac * (3 - 2 * frac);

  const c0 = CHAPTER_CAMS[i0], c1 = CHAPTER_CAMS[i1];
  const explodeAmt = state.forceExplode ? 1 : THREE.MathUtils.lerp(c0.explode, c1.explode, u);
  const xrayAmt = state.forceXray ? 1 : THREE.MathUtils.lerp(c0.xray, c1.xray, u);
  const windAmt = state.forceWind ? 0.92 : THREE.MathUtils.lerp(c0.wind, c1.wind, u);
  const spinRate = THREE.MathUtils.lerp(c0.spin, c1.spin, u);

  if (!state.orbitMode) {
    tmpPos.lerpVectors(c0.pos, c1.pos, u);
    tmpTgt.lerpVectors(c0.tgt, c1.tgt, u);
    tmpPos.x += state.pointerX * 0.22;
    tmpPos.y += -state.pointerY * 0.12;
    camera.position.lerp(tmpPos, Math.min(1, dt * 7.5));
    curTgt.lerp(tmpTgt, Math.min(1, dt * 7.5));
    camera.lookAt(curTgt);
  } else {
    controls.update();
  }

  // Exploded chassis lift & X-Ray shell dissolve
  if (parts.body) {
    parts.body.position.y = parts.bodyRestY + explodeAmt * 0.56;
    parts.body.material = xrayAmt > 0.35 ? xrayBodyMat : bodyMat;
    xrayBodyMat.opacity = 0.26 - xrayAmt * 0.11;
  }
  if (parts.glass) {
    parts.glass.position.y = parts.glassRestY + explodeAmt * 0.72;
  }

  const showPack = explodeAmt > 0.12 || xrayAmt > 0.2;
  batteryPack.visible = showPack;
  if (showPack) {
    batteryPack.material.emissiveIntensity = 0.3 + Math.max(explodeAmt, xrayAmt) * 1.8 + Math.sin(tSec * 3.5) * 0.18;
    underGlow.intensity = Math.max(explodeAmt * 1.6, xrayAmt * 3.4);
  } else {
    underGlow.intensity = 0;
  }

  // Spin all 4 Ferrari wheels cleanly around X axle
  for (const w of parts.wheels) {
    w.rotation.x -= spinRate * dt;
  }

  // Animate 3,600 wind-tunnel streamlines flowing from nose (-Z) to tail (+Z) over the sculpted coupe!
  pMat.opacity = windAmt;
  const posAttr = pGeo.attributes.position;
  const arr = posAttr.array;
  const flowSpeed = 1.6 + windAmt * 5.0;
  for (let i = 0; i < P_COUNT; i++) {
    const ix = i * 3;
    let z = arr[ix + 2] + flowSpeed * dt;
    if (z > 7) z -= 14;
    const x = pBase[ix];
    let y = pBase[ix + 1] + Math.sin(tSec * 1.5 + i * 0.01) * 0.035;
    if (Math.abs(x) < 1.05 && z > -2.35 && z < 2.35) {
      const arch = Math.cos((z / 2.35) * Math.PI * 0.5);
      const lift = arch * 0.88 * Math.max(0, 1 - Math.abs(x) / 1.05);
      if (y < 0.48 + lift) y = 0.48 + lift;
    }
    arr[ix] = x;
    arr[ix + 1] = y;
    arr[ix + 2] = z;
  }
  posAttr.needsUpdate = true;

  const pct = Math.round(s * 100);
  progressFill.style.width = `${pct}%`;
  scrollCue.textContent = state.orbitMode ? 'Free 360° orbit · Drag to inspect' : `Scroll to explore · ${pct}%`;
  const activeChap = Math.round(fIdx);
  railDots.forEach((d, idx) => d.classList.toggle('active', idx === activeChap));

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
