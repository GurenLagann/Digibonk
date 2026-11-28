import * as THREE from 'three';
import { expect, test } from 'vitest';
import { Bag, FadeCrowns, InkCrowns, hull, inkMaterial, tint, type Crown } from '../../src/render/biomes/common';

test('hull: cópia escalada em torno do centro, sem mexer na original', () => {
  const bag = new Bag();
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 5, 0);
  const h = hull(bag, box, 1.1);
  h.computeBoundingBox(); box.computeBoundingBox();
  const size = h.boundingBox!.getSize(new THREE.Vector3()), c = h.boundingBox!.getCenter(new THREE.Vector3());
  expect(size.x).toBeCloseTo(1.1); expect(size.y).toBeCloseTo(1.1);
  expect(c.y).toBeCloseTo(5); expect(c.x).toBeCloseTo(0);
  expect(box.boundingBox!.getSize(new THREE.Vector3()).x).toBeCloseTo(1);
  expect(bag.geos).toContain(h);
});

test('inkMaterial: só a face de trás, guardado no bag', () => {
  const bag = new Bag(), m = inkMaterial(bag);
  expect(m.side).toBe(THREE.BackSide);
  expect(bag.mats).toContain(m);
});

test('tint: varia entre cópias e é igual para o mesmo índice', () => {
  expect(tint(0x408040, 3).equals(tint(0x408040, 4))).toBe(false);
  expect(tint(0x408040, 3).equals(tint(0x408040, 3))).toBe(true);
});

test('InkCrowns: contorno segue só as copas opacas e recalcula o culling', () => {
  const bag = new Bag(), geo = new THREE.SphereGeometry(1), mat = new THREE.MeshLambertMaterial();
  const crowns: Crown[] = [0, 10, 20].map(x => ({ x, y: 2, z: 0, r: 1.5, m: new THREE.Matrix4().makeTranslation(x, 2, 0), c: new THREE.Color(1, 1, 1) }));
  const fade = new FadeCrowns(bag, 'copa', geo, mat, mat, crowns);
  const ink = new InkCrowns(bag, 'copa-ink', geo, inkMaterial(bag), fade);
  ink.update();
  expect(ink.mesh.name).toBe('copa-ink');
  expect(ink.mesh.count).toBe(3);
  // câmera atrás da copa do meio, olhando o parceiro do outro lado
  fade.update(new THREE.Vector3(10, 2, 6), new THREE.Vector3(10, 2, -6));
  ink.update();
  expect(ink.mesh.count).toBe(2);
  expect(ink.mesh.boundingSphere).toBeNull();
});
