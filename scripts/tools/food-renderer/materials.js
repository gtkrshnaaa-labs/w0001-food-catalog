import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const PALETTE = {
  canvas: '#fff8ec',
  cream: '#fff1d6',
  butter: '#ffd66b',
  butterDeep: '#e2a838',
  tomato: '#bc3b18',
  tomatoDark: '#9c2f10',
  pistachio: '#3d6b31',
  pistachioLight: '#7fae5a',
  berry: '#b3244c',
  strawberry: '#d6406e',
  chocolate: '#4a2b1a',
  ink: '#2c1b12',
  plate: '#f7e5cd',
  plateInner: '#fff8ec',
};

export function standard(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.62,
    metalness: 0,
    ...options,
  });
}

export function glossy(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.24,
    metalness: 0,
    ...options,
  });
}

export function glass(options = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.26,
    roughness: 0.08,
    metalness: 0,
    transmission: 0.2,
    thickness: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
    ...options,
  });
}

export function addMesh(
  parent,
  geometry,
  material,
  {
    position = [0, 0, 0],
    rotation = [0, 0, 0],
    scale = [1, 1, 1],
    castShadow = true,
    receiveShadow = true,
  } = {}
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.scale.set(...scale);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

export function sphere(parent, radius, material, position, scale = [1, 1, 1]) {
  return addMesh(parent, new THREE.SphereGeometry(radius, 28, 20), material, {
    position,
    scale,
  });
}

export function cylinder(parent, topRadius, bottomRadius, height, material, position, segments = 36) {
  return addMesh(parent, new THREE.CylinderGeometry(topRadius, bottomRadius, height, segments), material, {
    position,
  });
}

export function roundedBox(parent, width, height, depth, radius, material, position, rotation = [0, 0, 0]) {
  return addMesh(
    parent,
    new RoundedBoxGeometry(width, height, depth, 4, radius),
    material,
    { position, rotation }
  );
}

export function torus(parent, radius, tube, material, position, rotation = [Math.PI / 2, 0, 0]) {
  return addMesh(parent, new THREE.TorusGeometry(radius, tube, 12, 56), material, {
    position,
    rotation,
  });
}

export function plate(parent, radius = 1.25) {
  const group = new THREE.Group();
  addMesh(group, new THREE.CylinderGeometry(radius, radius * 0.97, 0.06, 64), standard(PALETTE.plate), {
    position: [0, 0.03, 0],
  });
  torus(group, radius * 0.93, 0.018, standard('#e6cfb4'), [0, 0.062, 0]);
  addMesh(
    group,
    new THREE.CylinderGeometry(radius * 0.72, radius * 0.71, 0.07, 64),
    standard(PALETTE.plateInner),
    { position: [0, 0.05, 0] }
  );
  parent.add(group);
  return group;
}

export function coaster(parent, radius = 0.94) {
  const group = new THREE.Group();
  addMesh(group, new THREE.CylinderGeometry(radius, radius, 0.035, 48), standard('#e8d3ba'), {
    position: [0, 0.018, 0],
  });
  torus(group, radius * 0.9, 0.012, standard('#d3b794'), [0, 0.038, 0]);
  parent.add(group);
  return group;
}

export function berry(parent, position, color, radius = 0.1, scale = [1, 1, 1]) {
  return sphere(parent, radius, glossy(color, { roughness: 0.32 }), position, scale);
}

export function leaf(parent, position, rotation = [0, 0, 0], scale = [1, 1, 1]) {
  return addMesh(
    parent,
    new THREE.SphereGeometry(0.16, 20, 12),
    standard(PALETTE.pistachio, { roughness: 0.7 }),
    { position, rotation, scale }
  );
}
