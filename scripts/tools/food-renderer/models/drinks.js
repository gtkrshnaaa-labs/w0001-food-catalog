import * as THREE from 'three';
import {
  PALETTE,
  addMesh,
  standard,
  glossy,
  glass,
  sphere,
  torus,
  roundedBox,
  coaster,
} from '../materials.js';

function addGlass(group, height, radiusTop, radiusBottom) {
  const shell = addMesh(
    group,
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 48, 1, true),
    glass(),
    { position: [0, 0.06 + height / 2, 0], castShadow: false }
  );
  shell.renderOrder = 3;
  torus(group, radiusTop, 0.018, glass({ opacity: 0.42 }), [0, 0.06 + height, 0]);
  addMesh(
    group,
    new THREE.CylinderGeometry(radiusBottom * 0.96, radiusBottom * 0.96, 0.02, 48),
    glass({ opacity: 0.34 }),
    { position: [0, 0.075, 0], castShadow: false }
  );
  return shell;
}

function addIce(group, positions) {
  const ice = standard('#ffffff', {
    transparent: true,
    opacity: 0.68,
    roughness: 0.18,
  });
  for (const [x, y, z, rotation] of positions) {
    roundedBox(group, 0.2, 0.2, 0.2, 0.035, ice, [x, y, z], rotation);
  }
}

function addStraw(group, color, position, rotation) {
  addMesh(group, new THREE.CylinderGeometry(0.038, 0.038, 1.35, 18), glossy(color, { roughness: 0.3 }), {
    position,
    rotation,
  });
}

export function buildIcedLatte() {
  const group = new THREE.Group();
  coaster(group, 0.92);

  const height = 1.56;
  addGlass(group, height, 0.46, 0.4);

  addMesh(
    group,
    new THREE.CylinderGeometry(0.4, 0.36, 1.16, 48),
    standard('#d09566', { roughness: 0.22, transparent: true, opacity: 0.78 }),
    { position: [0, 0.66, 0] }
  );

  addIce(group, [
    [-0.16, 1.06, 0.08, [0.1, 0.25, -0.1]],
    [0.14, 1.18, -0.06, [0.2, -0.2, 0.25]],
    [-0.04, 1.3, -0.14, [-0.2, 0.15, 0.1]],
    [0.18, 0.9, 0.12, [0.3, 0.4, -0.2]],
  ]);

  addMesh(group, new THREE.CylinderGeometry(0.415, 0.415, 0.15, 48), standard('#f5e6d3', { roughness: 0.55 }), {
    position: [0, 1.48, 0],
  });
  torus(group, 0.3, 0.024, glossy('#b45309', { roughness: 0.28 }), [0, 1.56, 0]);

  sphere(group, 0.045, glossy('#b45309', { roughness: 0.3 }), [0.39, 1.22, 0.08], [1, 3.6, 1]);
  sphere(group, 0.035, glossy('#b45309', { roughness: 0.3 }), [0.35, 1.02, 0.18], [1, 2.2, 1]);

  addStraw(group, PALETTE.tomato, [0.18, 1.9, -0.08], [0.08, 0, -0.24]);

  for (const [x, z] of [
    [-0.12, 0.08],
    [0.06, -0.05],
    [0.2, 0.12],
  ]) {
    sphere(group, 0.022, standard('#4a2b1a', { roughness: 0.4 }), [x, 1.57, z], [1, 0.65, 1]);
  }

  return group;
}

export function buildYuzuLemonade() {
  const group = new THREE.Group();
  coaster(group, 0.92);

  const height = 1.5;
  addGlass(group, height, 0.48, 0.42);

  addMesh(
    group,
    new THREE.CylinderGeometry(0.42, 0.38, 1.15, 48),
    standard('#f7c948', { roughness: 0.2, transparent: true, opacity: 0.68 }),
    { position: [0, 0.64, 0] }
  );

  addIce(group, [
    [-0.14, 1.08, 0.1, [0.2, 0.2, 0.1]],
    [0.16, 1.2, -0.04, [-0.2, 0.3, 0.1]],
    [0.02, 1.32, -0.12, [0.15, -0.25, 0.2]],
  ]);

  const lemon = glossy('#ffd66b', { roughness: 0.3 });
  addMesh(group, new THREE.CylinderGeometry(0.31, 0.31, 0.05, 40), lemon, {
    position: [0.43, 1.5, 0.12],
    rotation: [Math.PI / 2, 0, 0],
  });
  torus(group, 0.24, 0.018, standard('#fff8ec'), [0.43, 1.5, 0.15], [Math.PI / 2, 0, 0]);
  for (let index = 0; index < 5; index += 1) {
    const angle = (index / 5) * Math.PI * 2;
    addMesh(group, new THREE.BoxGeometry(0.015, 0.22, 0.012), standard('#fff8ec', { roughness: 0.5 }), {
      position: [0.43 + Math.sin(angle) * 0.12, 1.5 + Math.cos(angle) * 0.12, 0.17],
      rotation: [0, 0, angle],
    });
  }

  for (const [x, y, z, rotation] of [
    [0.02, 1.53, 0.03, [0.4, 0.2, 0.8]],
    [0.12, 1.55, -0.12, [-0.2, 0.5, 0.5]],
    [-0.08, 1.56, 0.14, [0.1, -0.3, 1.2]],
  ]) {
    addMesh(group, new THREE.SphereGeometry(0.1, 24, 16), standard(PALETTE.pistachio, { roughness: 0.65 }), {
      position: [x, y, z],
      rotation,
      scale: [0.7, 0.22, 1],
    });
  }

  addStraw(group, PALETTE.berry, [-0.16, 1.92, 0.02], [0.06, 0, 0.2]);

  for (let index = 0; index < 8; index += 1) {
    const angle = index * 1.9;
    sphere(group, 0.018, standard('#ffffff', { roughness: 0.2 }), [
      Math.cos(angle) * 0.28,
      0.9 + (index % 4) * 0.12,
      Math.sin(angle) * 0.28,
    ]);
  }

  return group;
}
