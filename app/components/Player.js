import * as THREE from "three";

export const createPlayer = (scene) => {
  const geometry = new THREE.BoxGeometry(1, 2, 1);
  const material = new THREE.MeshPhongMaterial({ color: "blue" });
  const player = new THREE.Mesh(geometry, material);
  player.position.set(-2, 0, 0);
  scene.add(player);
  return player;
};
