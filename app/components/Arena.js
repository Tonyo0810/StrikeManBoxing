import * as THREE from "three";

export const createArena = (scene) => {
  const ringGeometry = new THREE.BoxGeometry(10, 0.5, 10);
  const ringMaterial = new THREE.MeshPhongMaterial({ color: 0xaaaaaa });
  const arena = new THREE.Mesh(ringGeometry, ringMaterial);
  arena.position.y = -1;
  scene.add(arena);
  return arena;
};
