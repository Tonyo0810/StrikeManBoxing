import * as THREE from "three";

export const createOpponent = (scene) => {
  const geometry = new THREE.BoxGeometry(1, 2, 1);
  const material = new THREE.MeshPhongMaterial({ color: "red" });
  const opponent = new THREE.Mesh(geometry, material);
  opponent.position.set(2, 0, 0);
  scene.add(opponent);
  return opponent;
};
