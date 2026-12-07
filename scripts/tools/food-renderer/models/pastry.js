import * as THREE from 'three';
import {
  PALETTE,
  addMesh,
  standard,
  glossy,
  sphere,
  plate,
  torus,
} from '../materials.js';

export function buildCroissant() {
  const group = new THREE.Group();
  plate(group, 1.05);

  const pastry = standard('#e2a64e', { roughness: 0.62 });
  const ridge = standard('#b97732', { roughness: 0.66 });
  const matcha = glossy('#7fae5a', { roughness: 0.45 });

  const croissant = new THREE.Group();
  croissant.position.y = 0.48;
  croissant.rotation.x = Math.PI / 2;
  croissant.rotation.z = 0.18;
  group.add(croissant);

  const radius = 0.56;
  const tube = 0.24;
  const arc = Math.PI * 1.25;

  addMesh(croissant, new THREE.TorusGeometry(radius, tube, 22, 90, arc), pastry);

  const ridgeCount = 11;
  for (let index = 1; index < ridgeCount; index += 1) {
    const theta = (arc * index) / ridgeCount;
    addMesh(
      croissant,
      new THREE.TorusGeometry(tube * 1.01, 0.012, 8, 24),
      ridge,
      {
        position: [Math.cos(theta) * radius, Math.sin(theta) * radius, 0],
        rotation: [-Math.PI / 2, 0, theta],
      }
    );
  }

  for (const theta of [0.04, arc - 0.04]) {
    sphere(
      croissant,
      0.18,
      pastry,
      [Math.cos(theta) * radius, Math.sin(theta) * radius, 0],
      [0.85, 0.85, 0.95]
    );
  }

  const creamTheta = arc - 0.03;
  sphere(
    croissant,
    0.15,
    matcha,
    [Math.cos(creamTheta) * radius, Math.sin(creamTheta) * radius, 0.04],
    [1, 0.8, 0.8]
  );
  sphere(
    croissant,
    0.07,
    standard('#a8c878', { roughness: 0.45 }),
    [Math.cos(creamTheta) * (radius + 0.08), Math.sin(creamTheta) * (radius + 0.08), 0.08],
    [1, 0.8, 0.8]
  );

  return group;
}

export function buildMochiDonut() {
  const group = new THREE.Group();
  plate(group, 1.05);

  const dough = standard('#f2c9b2', { roughness: 0.72 });
  const icing = glossy('#ef8fab', { roughness: 0.28 });

  addMesh(group, new THREE.TorusGeometry(0.6, 0.22, 18, 56), dough, {
    position: [0, 0.38, 0],
    rotation: [Math.PI / 2, 0, 0],
  });
  addMesh(group, new THREE.TorusGeometry(0.6, 0.205, 18, 56), icing, {
    position: [0, 0.44, 0],
    rotation: [Math.PI / 2, 0, 0],
  });

  const sprinkleColors = [PALETTE.berry, PALETTE.pistachio, PALETTE.butter, '#ffffff'];
  for (let index = 0; index < 18; index += 1) {
    const angle = (index / 18) * Math.PI * 2;
    const radius = 0.6 + Math.sin(index * 2.7) * 0.1;
    addMesh(
      group,
      new THREE.CapsuleGeometry(0.012, 0.055, 3, 6),
      glossy(sprinkleColors[index % sprinkleColors.length], { roughness: 0.4 }),
      {
        position: [Math.cos(angle) * radius, 0.62, Math.sin(angle) * radius],
        rotation: [Math.PI / 2, angle, Math.sin(index) * 0.6],
      }
    );
  }

  for (const [x, z] of [
    [0.2, 0.38],
    [-0.28, 0.22],
    [0.05, -0.4],
  ]) {
    sphere(group, 0.035, glossy(PALETTE.strawberry, { roughness: 0.4 }), [x, 0.62, z]);
  }

  return group;
}
