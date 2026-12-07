import * as THREE from 'three';
import {
  PALETTE,
  addMesh,
  standard,
  glossy,
  sphere,
  plate,
  torus,
  roundedBox,
} from '../materials.js';

export function buildKatsuSando() {
  const group = new THREE.Group();
  plate(group, 1.08);

  const sandwich = new THREE.Group();
  sandwich.rotation.y = 0.18;
  group.add(sandwich);

  const bread = standard('#f3d19a', { roughness: 0.7 });
  const crust = standard('#c98944', { roughness: 0.66 });
  const cabbage = standard('#8fbc65', { roughness: 0.62 });
  const chicken = standard('#c77a34', { roughness: 0.55 });
  const sauce = glossy('#7a3218', { roughness: 0.35 });

  roundedBox(sandwich, 1.54, 0.22, 0.98, 0.06, crust, [0, 0.15, 0]);
  roundedBox(sandwich, 1.5, 0.26, 0.94, 0.06, bread, [0, 0.32, 0]);

  roundedBox(sandwich, 1.38, 0.12, 0.84, 0.03, cabbage, [0, 0.51, 0]);
  roundedBox(sandwich, 1.3, 0.22, 0.78, 0.04, chicken, [0, 0.68, 0]);
  roundedBox(sandwich, 1.32, 0.05, 0.8, 0.02, sauce, [0, 0.81, 0]);

  roundedBox(sandwich, 1.5, 0.26, 0.94, 0.06, bread, [0, 0.97, 0]);
  roundedBox(sandwich, 1.54, 0.18, 0.98, 0.06, crust, [0, 1.12, 0]);

  for (const [x, z, rotation] of [
    [-0.6, 0.22, 0.2],
    [-0.3, -0.2, -0.1],
    [0.12, 0.24, 0.4],
    [0.46, -0.18, -0.3],
    [0.62, 0.1, 0.6],
  ]) {
    addMesh(sandwich, new THREE.BoxGeometry(0.28, 0.035, 0.22), cabbage, {
      position: [x, 0.56, z],
      rotation: [0, rotation, 0.1],
    });
  }

  for (let index = 0; index < 10; index += 1) {
    const x = -0.58 + index * 0.13;
    sphere(sandwich, 0.018, standard('#fff4dd'), [x, 1.22, 0.16 - (index % 3) * 0.16]);
  }

  return group;
}

export function buildRamen() {
  const group = new THREE.Group();

  addMesh(group, new THREE.CylinderGeometry(0.98, 0.98, 0.05, 64), standard('#8a6f56', { roughness: 0.75 }), {
    position: [0, 0.025, 0],
  });
  torus(group, 0.93, 0.015, standard('#6f523c'), [0, 0.052, 0]);

  const bowlProfile = [
    new THREE.Vector2(0, 0.04),
    new THREE.Vector2(0.58, 0.04),
    new THREE.Vector2(0.74, 0.12),
    new THREE.Vector2(0.9, 0.38),
    new THREE.Vector2(0.98, 0.58),
    new THREE.Vector2(0.94, 0.64),
    new THREE.Vector2(0.86, 0.64),
    new THREE.Vector2(0.8, 0.54),
    new THREE.Vector2(0.76, 0.28),
    new THREE.Vector2(0.1, 0.22),
    new THREE.Vector2(0, 0.22),
  ];
  const bowl = addMesh(
    group,
    new THREE.LatheGeometry(bowlProfile, 64),
    standard('#d8c2a2', { roughness: 0.6, side: THREE.DoubleSide }),
    { position: [0, 0.04, 0] }
  );
  bowl.castShadow = true;
  bowl.receiveShadow = true;

  addMesh(group, new THREE.CylinderGeometry(0.79, 0.79, 0.04, 64), standard('#b56f3c', { roughness: 0.3 }), {
    position: [0, 0.57, 0],
  });
  addMesh(group, new THREE.CylinderGeometry(0.81, 0.81, 0.02, 64), glossy('#d4975f', { roughness: 0.2 }), {
    position: [0, 0.59, 0],
  });

  const noodleMat = standard('#f0c97a', { roughness: 0.55 });
  for (let row = 0; row < 6; row += 1) {
    const points = [];
    for (let step = 0; step < 9; step += 1) {
      const x = -0.62 + step * 0.155;
      points.push(
        new THREE.Vector3(
          x,
          0.62 + Math.sin(step * 1.3 + row) * 0.012,
          -0.38 + row * 0.13 + Math.sin(step * 1.1 + row * 0.8) * 0.08
        )
      );
    }
    const curve = new THREE.CatmullRomCurve3(points);
    addMesh(group, new THREE.TubeGeometry(curve, 28, 0.022, 6, false), noodleMat);
  }

  const eggWhite = standard('#fffaf1', { roughness: 0.62 });
  const yolk = glossy('#f2a900', { roughness: 0.34 });
  for (const [x, z] of [
    [0.22, 0.06],
    [-0.3, -0.22],
  ]) {
    sphere(group, 0.24, eggWhite, [x, 0.66, z], [1, 0.22, 0.9]);
    sphere(group, 0.12, yolk, [x, 0.69, z], [1, 0.55, 1]);
  }

  const mushroomStem = standard('#e8d6bd', { roughness: 0.7 });
  const mushroomCap = standard('#9b6a45', { roughness: 0.55 });
  for (const [x, z, size] of [
    [-0.38, 0.3, 0.15],
    [0.48, -0.22, 0.13],
    [0.06, 0.38, 0.12],
    [0.54, 0.28, 0.11],
  ]) {
    addMesh(group, new THREE.CylinderGeometry(size * 0.34, size * 0.4, size, 16), mushroomStem, {
      position: [x, 0.68, z],
    });
    sphere(group, size, mushroomCap, [x, 0.78, z], [1, 0.38, 1]);
  }

  for (let index = 0; index < 12; index += 1) {
    const angle = index * 1.7;
    const radius = 0.3 + (index % 4) * 0.12;
    addMesh(group, new THREE.CylinderGeometry(0.01, 0.01, 0.1, 6), standard('#6f9a4b'), {
      position: [Math.cos(angle) * radius, 0.65, Math.sin(angle) * radius],
      rotation: [0.4, angle, 0.3],
    });
  }

  for (const [x, z] of [
    [0.16, -0.32],
    [-0.2, 0.12],
  ]) {
    sphere(group, 0.1, standard('#4a2b1a', { roughness: 0.4 }), [x, 0.65, z], [1, 0.18, 1]);
  }

  for (const [x, rotation] of [
    [-0.5, 0.2],
    [0.32, -0.15],
  ]) {
    addMesh(group, new THREE.BoxGeometry(0.22, 0.3, 0.01), standard('#2f4a2a', { roughness: 0.8, side: THREE.DoubleSide }), {
      position: [x, 0.78, -0.48],
      rotation: [0.4, rotation, 0],
    });
  }

  return group;
}
