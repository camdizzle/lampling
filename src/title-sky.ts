/** Over the title hangs what he drew in the House of Spare Stars: under the letters and above his head, in front of the land. And beside him on the grass stands the cup he brought from the hill that is not a hill (title-cup.ts). */
import * as THREE from 'three';
import { createDrawing } from './drawing';
import { gifts } from './gifts';
import { createTitleCup } from './title-cup';

const AHEAD = 10;
export function createTitleSky() {
  const line = createDrawing(), all = new THREE.Group(), group = new THREE.Group(), cup = createTitleCup(), at = new THREE.Vector3(); group.add(line.mesh); line.mesh.renderOrder = 60; line.mesh.material.depthTest = false; let shown = 0; all.add(group, cup.group);
  return { group: all, /** `title`: how much of the title is there, 1 to 0. */ update(title: number, dt: number, camera: THREE.PerspectiveCamera) {
    cup.update(gifts.cup ? title : 0, camera);
    const has = gifts.sky.length > 0 && title > 0.02; shown += ((has ? 1 : 0) - shown) * (1 - Math.exp(-1.6 * dt)); group.visible = has && shown > 0.01; if (!group.visible) return;
    const d = line.set(gifts.sky), h = 2 * AHEAD * Math.tan((camera.fov * Math.PI) / 360), w = h * camera.aspect, tall = camera.aspect < 0.8, roomW = tall ? w * 0.72 : Math.min(w * 0.3, h * 0.62), roomH = h * (tall ? 0.13 : 0.15), k = Math.min(roomW / Math.max(d.w, 2), roomH / Math.max(d.h, 1.2));
    camera.updateMatrixWorld(); group.quaternion.copy(camera.quaternion); group.position.copy(at.set(0, h * (tall ? 0.255 : 0.035), -AHEAD).applyMatrix4(camera.matrixWorld)); group.scale.setScalar(k);
    line.pose({ run: 6, ink: 0, show: shown * title, size: Math.min(1.5, (0.017 * h) / (k * 0.24)) });
  } };
}
