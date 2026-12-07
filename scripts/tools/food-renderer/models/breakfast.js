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
  berry,
  leaf,
} from '../materials.js';

export function buildPancakes() {
  const group = new THREE.Group();
  plate(group, 1.05);

  const cake = standard('#e8b56f', { roughness: 0.8 });
  const crust = standard('#c98944', { roughness: 0.72 });

  const layers = [
    [0.84, 0, 0],
    [0.78, 0.035, 0.02],
    [0.82, -0.02, 0.03],
    [0.76, 0.015, -0.02],
    [0.8, -0.01, 0.01],
  ];

  layers.forEach(([radius, x, z], index) => {
    const y = 0.12 + index * 0.155;
    addMesh(group, new THREE.CylinderGeometry(radius, radius * 0.985, 0.09, 48), cake, {
      position: [x, y, z],
    });
    torus(group, radius * 0.985, 0.011, crust, [x, y + 0.045, z]);
    torus(group, radius * 0.985, 0.009, crust, [x, y - 0.045, z]);
  });

  addMesh(group, new THREE.CylinderGeometry(0.54, 0.6, 0.026, 48), glossy('#b45309', { roughness: 0.3 }), {
    position: [0.01, 0.79, -0.01],
  });
  torus(group, 0.6, 0.018, glossy('#b45309', { roughness: 0.3 }), [0.01, 0.78, -0.01]);

  for (const [x, z, radius, length] of [
    [0.58, 0.02, 0.065, 0.34],
    [-0.52, 0.24, 0.055, 0.28],
    [0.18, -0.55, 0.05, 0.26],
  ]) {
    sphere(group, radius, glossy('#b45309', { roughness: 0.3 }), [x, 0.67, z], [1, length / radius / 2, 1]);
  }

  sphere(group, 0.2, standard('#fffaf1', { roughness: 0.85 }), [0, 0.98, 0], [1, 0.82, 1]);
  sphere(group, 0.14, standard('#fffaf1'), [0.08, 1.1, 0.02], [1, 0.82, 1]);
  sphere(group, 0.09, standard('#fffaf1'), [-0.04, 1.18, 0.03]);

  berry(group, [0.4, 1.02, 0.18], PALETTE.strawberry, 0.11, [1, 0.95, 1]);
  berry(group, [-0.36, 0.99, 0.1], PALETTE.strawberry, 0.095, [1, 0.95, 1]);
  berry(group, [0.08, 0.97, -0.32], '#4b3a6b', 0.072);
  berry(group, [0.22, 1.11, -0.1], '#4b3a6b', 0.066);
  berry(group, [-0.15, 1.06, 0.22], '#4b3a6b', 0.06);

  roundedBox(group, 0.2, 0.06, 0.14, 0.015, standard(PALETTE.butter), [0.07, 1.23, 0.04], [0, 0.25, 0.04]);
  leaf(group, [0.27, 1.12, -0.02], [0, 0, 0.9], [0.55, 0.26, 0.55]);

  return group;
}

export function buildAvocadoToast() {
  const group = new THREE.Group();
  plate(group, 1.05);

  const toast = new THREE.Group();
  toast.rotation.y = 0.12;
  group.add(toast);

  roundedBox(toast, 1.46, 0.22, 1.0, 0.08, standard('#c98944', { roughness: 0.72 }), [0, 0.24, 0]);
  roundedBox(toast, 1.4, 0.16, 0.94, 0.06, standard('#e7b36b', { roughness: 0.76 }), [0, 0.31, 0]);

  roundedBox(toast, 1.18, 0.05, 0.7, 0.025, standard('#8fbc65', { roughness: 0.58 }), [0, 0.41, 0.06]);

  const avocado = standard(PALETTE.pistachioLight, { roughness: 0.55 });
  const avocadoLight = standard('#a8c878', { roughness: 0.5 });
  for (let slice = 0; slice < 8; slice += 1) {
    const x = -0.44 + slice * 0.125;
    sphere(toast, 0.17, slice % 2 ? avocado : avocadoLight, [x, 0.44, 0.08], [1, 0.15, 0.5]);
  }

  sphere(toast, 0.3, standard('#fffaf1', { roughness: 0.62 }), [0.1, 0.49, 0.12], [1, 0.16, 0.8]);
  sphere(toast, 0.22, standard('#fffaf1', { roughness: 0.62 }), [-0.2, 0.49, 0.06], [1, 0.16, 0.65]);
  sphere(toast, 0.15, glossy('#f2a900', { roughness: 0.34 }), [0.06, 0.53, 0.12], [1, 0.4, 1]);

  for (const [x, z, rotation] of [
    [-0.32, 0.22, 0.4],
    [0.28, -0.12, -0.3],
    [0.4, 0.24, 0.7],
    [-0.1, -0.28, 1.1],
    [0.18, 0.32, -0.6],
  ]) {
    addMesh(toast, new THREE.BoxGeometry(0.045, 0.012, 0.022), glossy('#bc3b18', { roughness: 0.4 }), {
      position: [x, 0.47, z],
      rotation: [0, rotation, 0],
    });
  }

  leaf(toast, [0.32, 0.47, 0.02], [0, 0.2, 1.1], [0.55, 0.13, 0.7]);
  leaf(toast, [-0.4, 0.46, -0.04], [0, -0.4, 1.3], [0.4, 0.1, 0.55]);

  return group;
}
