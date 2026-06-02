import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const canvas = document.querySelector("#scene");
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x070707, 0.035);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(7.8, 4.3, 8.5);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.enablePan = false;
controls.enableZoom = false;
controls.minDistance = 5.4;
controls.maxDistance = 16;
controls.target.set(0, 0.8, 0);

const root = new THREE.Group();
scene.add(root);

const blueprintMat = new THREE.MeshBasicMaterial({
  color: 0xf5f5ee,
  wireframe: true,
  transparent: true,
  opacity: 0.92
});

const glassMat = new THREE.MeshPhysicalMaterial({
  color: 0xdde7e2,
  roughness: 0.47,
  metalness: 0.12,
  clearcoat: 0.45,
  clearcoatRoughness: 0.4
});

const waterMat = new THREE.MeshPhysicalMaterial({
  color: 0x3f4441,
  transparent: true,
  opacity: 0.76,
  roughness: 0.18,
  metalness: 0,
  transmission: 0.2
});

const blueprintGroup = new THREE.Group();
const realGroup = new THREE.Group();
root.add(blueprintGroup, realGroup);

function roundedBox(width, height, depth, x, y, z, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

const campus = new THREE.Group();
const blueprintCampus = new THREE.Group();
realGroup.add(campus);
blueprintGroup.add(blueprintCampus);

const blockSpecs = [];
const rows = [
  [-2.55, [-2.6, -1.52, -0.42, 0.86, 2.02]],
  [-1.62, [-3.12, -2.02, -0.95, 0.18, 1.24, 2.42]],
  [-0.72, [-3.45, -2.24, -1.18, -0.05, 1.08, 2.18, 3.18]],
  [0.16, [-3.25, -2.08, -0.92, 0.18, 1.32, 2.48, 3.38]],
  [1.06, [-2.95, -1.82, -0.66, 0.48, 1.64, 2.82]],
  [1.96, [-2.46, -1.24, -0.04, 1.16, 2.36]]
];

for (const [z, xs] of rows) {
  for (const x of xs) {
    const radius = Math.hypot(x, z);
    if (radius > 3.78) continue;
    const width = THREE.MathUtils.clamp(0.72 + Math.sin(x * 4.1 + z) * 0.16, 0.52, 0.95);
    const depth = THREE.MathUtils.clamp(0.62 + Math.cos(z * 3.7 - x) * 0.18, 0.44, 0.9);
    const height = THREE.MathUtils.clamp(0.32 + Math.sin((x + z) * 2.2) * 0.13, 0.2, 0.58);
    blockSpecs.push([width, height, depth, x, -0.66 + height / 2, z]);
  }
}

blockSpecs.push(
  [1.1, 0.38, 0.7, -4.15, -0.47, -0.18],
  [0.82, 0.34, 1.05, 4.18, -0.49, 0.64],
  [1.25, 0.36, 0.62, 0.12, -0.48, -3.52],
  [1.2, 0.34, 0.58, -0.54, -0.49, 3.18]
);

for (const spec of blockSpecs) {
  campus.add(roundedBox(...spec, glassMat));
  blueprintCampus.add(roundedBox(...spec, blueprintMat));
}

const island = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.12, 7.05), new THREE.MeshStandardMaterial({
  color: 0xe7e2d1,
  roughness: 0.72
}));
island.position.y = -0.88;
island.receiveShadow = true;
campus.add(island);

const blueprintIsland = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.12, 7.05), blueprintMat);
blueprintIsland.position.copy(island.position);
blueprintCampus.add(blueprintIsland);

const bridgeMat = new THREE.MeshStandardMaterial({
  color: 0xf4f0e5,
  roughness: 0.62
});

const bridgeSpecs = [
  [5.2, 0.08, 0.22, -6.35, -0.78, 0.55],
  [4.6, 0.08, 0.22, 6.1, -0.78, -0.85],
  [0.24, 0.08, 3.4, 1.85, -0.78, -5.18],
  [0.22, 0.08, 2.7, -3.7, -0.78, 4.92]
];

for (const spec of bridgeSpecs) {
  campus.add(roundedBox(...spec, bridgeMat));
  blueprintCampus.add(roundedBox(...spec, blueprintMat));
}

const water = new THREE.Mesh(new THREE.PlaneGeometry(18, 14, 42, 32), waterMat);
water.rotation.x = -Math.PI / 2;
water.position.y = -0.96;
realGroup.add(water);

const domeGeometry = new THREE.SphereGeometry(3.95, 96, 32, 0, Math.PI * 2, 0, Math.PI / 2.18);
domeGeometry.scale(1, 0.34, 1);
domeGeometry.translate(0, 0.16, 0);

const dome = new THREE.Mesh(domeGeometry, new THREE.MeshPhysicalMaterial({
  color: 0xe6ebe7,
  roughness: 0.38,
  metalness: 0.2,
  clearcoat: 0.55
}));
dome.castShadow = true;
dome.receiveShadow = true;
realGroup.add(dome);

const blueprintDome = new THREE.Mesh(domeGeometry.clone(), blueprintMat);
blueprintGroup.add(blueprintDome);

const rimGeometry = new THREE.TorusGeometry(3.95, 0.035, 8, 160);
const domeRim = new THREE.Mesh(rimGeometry, dome.material);
domeRim.position.y = 0.17;
domeRim.rotation.x = Math.PI / 2;
realGroup.add(domeRim);

const blueprintRim = new THREE.Mesh(rimGeometry.clone(), blueprintMat);
blueprintRim.position.copy(domeRim.position);
blueprintRim.rotation.copy(domeRim.rotation);
blueprintGroup.add(blueprintRim);

const lattice = new THREE.Group();
realGroup.add(lattice);

const latticeMat = new THREE.LineBasicMaterial({
  color: 0xf4f6ef,
  transparent: true,
  opacity: 0.88
});

const blueprintLineMat = new THREE.LineBasicMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.9
});

const blueprintLattice = new THREE.Group();
blueprintGroup.add(blueprintLattice);

function domePoint(radius, theta, phi) {
  const x = radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = 0.16 + radius * Math.cos(phi) * 0.34;
  return new THREE.Vector3(x, y + 0.04, z);
}

function addCurve(group, material, thetaOffset, slope, startPhi, endPhi, radius) {
  const points = [];
  for (let i = 0; i <= 90; i += 1) {
    const t = i / 90;
    const phi = THREE.MathUtils.lerp(startPhi, endPhi, t);
    const theta = thetaOffset + slope * phi;
    points.push(domePoint(radius, theta, phi));
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  group.add(new THREE.Line(geometry, material));
}

for (let i = 0; i < 42; i += 1) {
  const theta = (i / 42) * Math.PI * 2;
  addCurve(lattice, latticeMat, theta, 2.35, 0.1, Math.PI / 2.18, 3.99);
  addCurve(lattice, latticeMat, theta, -1.95, 0.1, Math.PI / 2.18, 4.01);
  addCurve(lattice, latticeMat, theta + 0.04, 0.52, 0.1, Math.PI / 2.18, 4.03);
  addCurve(blueprintLattice, blueprintLineMat, theta, 2.35, 0.1, Math.PI / 2.18, 4.02);
  addCurve(blueprintLattice, blueprintLineMat, theta, -1.95, 0.1, Math.PI / 2.18, 4.04);
  addCurve(blueprintLattice, blueprintLineMat, theta + 0.04, 0.52, 0.1, Math.PI / 2.18, 4.06);
}

for (let ring = 0; ring < 10; ring += 1) {
  const phi = THREE.MathUtils.lerp(0.28, Math.PI / 2.22, ring / 9);
  const points = [];
  for (let i = 0; i <= 160; i += 1) {
    points.push(domePoint(4.04, (i / 160) * Math.PI * 2, phi));
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  lattice.add(new THREE.Line(geometry, latticeMat));
  blueprintLattice.add(new THREE.Line(geometry.clone(), blueprintLineMat));
}

function addStar(group, material, theta, phi, scale) {
  const center = domePoint(4.07, theta, phi);
  const radial = new THREE.Vector3(center.x, 0, center.z).normalize();
  const tangent = new THREE.Vector3(-radial.z, 0, radial.x).normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const points = [];
  for (let i = 0; i <= 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const r = i % 2 === 0 ? scale : scale * 0.45;
    const offset = tangent.clone().multiplyScalar(Math.cos(a) * r).add(up.clone().multiplyScalar(Math.sin(a) * r * 0.32));
    points.push(center.clone().add(offset));
  }
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), material));
}

for (let ring = 1; ring < 8; ring += 1) {
  const phi = THREE.MathUtils.lerp(0.28, Math.PI / 2.28, ring / 8);
  const count = 10 + ring * 5;
  for (let i = 0; i < count; i += 1) {
    const theta = (i / count) * Math.PI * 2 + ring * 0.22;
    addStar(lattice, latticeMat, theta, phi, THREE.MathUtils.lerp(0.08, 0.16, ring / 8));
    addStar(blueprintLattice, blueprintLineMat, theta, phi, THREE.MathUtils.lerp(0.08, 0.16, ring / 8));
  }
}

const hiddenPiers = new THREE.Group();
realGroup.add(hiddenPiers);
for (const [x, z] of [[-2.1, -1.95], [2.1, -1.95], [-2.1, 1.95], [2.1, 1.95]]) {
  const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.1, 16), glassMat);
  pier.position.set(x, -0.33, z);
  hiddenPiers.add(pier);
}

const blueprintGrid = new THREE.GridHelper(22, 44, 0xffffff, 0x777777);
blueprintGrid.position.y = -1.05;
blueprintGrid.material.transparent = true;
blueprintGrid.material.opacity = 0.36;
scene.add(blueprintGrid);

const ambient = new THREE.HemisphereLight(0xf4f4ef, 0x111111, 2.8);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xffffff, 4.8);
sun.position.set(-3.5, 6.5, 4.5);
scene.add(sun);

const graphiteKey = new THREE.PointLight(0xffffff, 1.45, 18);
graphiteKey.position.set(4.5, 1.3, -4.5);
scene.add(graphiteKey);

let scrollProgress = 0;
let realness = 0;
const clock = new THREE.Clock();

function updateScroll() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
}

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener("scroll", updateScroll, { passive: true });
window.addEventListener("resize", resize);
updateScroll();

function animate() {
  const elapsed = clock.getElapsedTime();
  realness += (scrollProgress - realness) * 0.055;
  const floatY = Math.sin(elapsed * 1.25) * 0.13;

  root.position.y = floatY + THREE.MathUtils.lerp(0.14, -0.12, realness);
  root.rotation.y += 0.0028 + scrollProgress * 0.006;
  root.rotation.x = THREE.MathUtils.lerp(0.18, -0.06, realness);
  root.rotation.z = Math.sin(elapsed * 0.7) * 0.025;

  blueprintGroup.visible = realness < 0.92;
  realGroup.visible = realness > 0.02;
  blueprintGroup.traverse((object) => {
    if (object.material) object.material.opacity = THREE.MathUtils.clamp(1 - realness * 1.25, 0, 0.95);
  });
  realGroup.traverse((object) => {
    if (object.material && object.material.transparent) {
      object.material.opacity = object === water
        ? THREE.MathUtils.lerp(0.18, 0.76, realness)
        : THREE.MathUtils.lerp(0.08, 0.88, realness);
    }
  });
  dome.material.opacity = THREE.MathUtils.lerp(0.05, 1, realness);
  dome.material.transparent = realness < 0.98;
  glassMat.opacity = THREE.MathUtils.lerp(0.08, 1, realness);
  glassMat.transparent = realness < 0.98;
  const positions = water.geometry.attributes.position;
  for (let i = 0; i < positions.count; i += 1) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    positions.setZ(i, Math.sin(x * 1.2 + elapsed) * 0.025 + Math.cos(y * 1.5 + elapsed * 0.8) * 0.02);
  }
  positions.needsUpdate = true;

  blueprintGrid.material.opacity = THREE.MathUtils.lerp(0.42, 0.1, realness);
  camera.position.x = THREE.MathUtils.lerp(7.8, 5.4, realness);
  camera.position.y = THREE.MathUtils.lerp(4.3, 3.25, realness);
  controls.target.set(0, THREE.MathUtils.lerp(0.82, 0.22, realness), 0);
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();
