import { CylinderGeometry, Group, Mesh, MeshStandardMaterial, type Object3D, type PlaneGeometry } from 'three';

const blockGeometry = new CylinderGeometry(0.17, 0.25, 0.27, 4, 1);
blockGeometry.rotateY(Math.PI / 4);
blockGeometry.scale(1, 1, 0.84);
const blockMaterial = new MeshStandardMaterial({ color: 0x66615c, roughness: 1 });
const socketGeometry = new CylinderGeometry(0.038, 0.048, 0.025, 10);
const socketMaterial = new MeshStandardMaterial({ color: 0x494743, roughness: 0.95 });

export function addNoboriBase(parent: Object3D, flag: Mesh<PlaneGeometry>) {
  // All four illustrations use the same pole location and image framing.
  const baseHeight = 0.27;
  const poleX = -0.18;
  const height = flag.geometry.parameters.height;
  const cut = baseHeight / height;
  const geometry = flag.geometry;
  const uv = geometry.getAttribute('uv');
  for (let index = 0; index < uv.count; index++) {
    uv.setY(index, cut + (1 - cut) * uv.getY(index));
  }
  uv.needsUpdate = true;
  geometry.scale(1, 1 - cut, 1);
  geometry.translate(0, baseHeight / 2, 0);

  const stand = new Group();
  stand.position.copy(flag.position);
  stand.position.y = 0;
  stand.rotation.y = flag.rotation.y;
  const block = new Mesh(blockGeometry, blockMaterial);
  block.position.set(poleX, baseHeight / 2, 0);
  block.castShadow = true;
  block.receiveShadow = true;
  const socket = new Mesh(socketGeometry, socketMaterial);
  socket.position.set(poleX, baseHeight + 0.009, 0);
  stand.add(block, socket);
  parent.add(stand);
}