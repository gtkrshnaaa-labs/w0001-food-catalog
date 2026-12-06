import * as THREE from 'three';
import { buildPancakes, buildAvocadoToast } from './models/breakfast.js';
import { buildCroissant, buildMochiDonut } from './models/pastry.js';
import { buildKatsuSando, buildRamen } from './models/savory.js';
import { buildIcedLatte, buildYuzuLemonade } from './models/drinks.js';

const SIZE = 900;
const registry = new Map([
  ['brioche-berry-pancakes', buildPancakes],
  ['matcha-cream-croissant', buildCroissant],
  ['chicken-katsu-sando', buildKatsuSando],
  ['truffle-mushroom-ramen', buildRamen],
  ['strawberry-mochi-donut', buildMochiDonut],
  ['iced-caramel-latte', buildIcedLatte],
  ['avocado-egg-toast', buildAvocadoToast],
  ['yuzu-sparkling-lemonade', buildYuzuLemonade],
]);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(1);
renderer.setSize(SIZE, SIZE);
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
camera.position.set(2.75, 2.25, 3.7);
camera.lookAt(0, 0.82, 0);

function createScene() {
  const scene = new THREE.Scene();

  scene.add(new THREE.HemisphereLight(0xfff3d9, 0x6b4a36, 1.1));

  const key = new THREE.DirectionalLight(0xffe1b3, 2.5);
  key.position.set(4, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -4;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 20;
  key.shadow.bias = -0.0004;
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xfff8ec, 0.85);
  fill.position.set(-5, 3, 4);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xffc48a, 1.3);
  rim.position.set(-3, 3, -4);
  scene.add(rim);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 64),
    new THREE.ShadowMaterial({ color: 0x2c1b12, opacity: 0.18 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.receiveShadow = true;
  scene.add(floor);

  return scene;
}

function fitToFrame(group, target = 1.95) {
  group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(group);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const scale = target / Math.max(size.x, size.y, size.z);

  group.scale.setScalar(scale);
  group.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
}

function disposeScene(scene) {
  scene.traverse((object) => {
    if (object.geometry) object.geometry.dispose();
    if (!object.material) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) material.dispose();
  });
}

async function renderFoodDish(id, size = SIZE) {
  const build = registry.get(id);
  if (!build) throw new Error(`Unknown dish renderer: ${id}`);

  const scene = createScene();
  const group = build();
  scene.add(group);
  fitToFrame(group);

  renderer.setSize(size, size, false);
  camera.aspect = 1;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  renderer.getContext().finish();

  const dataUrl = renderer.domElement.toDataURL('image/png');
  disposeScene(scene);
  return dataUrl;
}

window.renderFoodDish = renderFoodDish;
window.__foodRendererReady = true;
window.__foodRendererIds = Array.from(registry.keys());
