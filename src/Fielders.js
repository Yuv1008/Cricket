import * as THREE from 'three';
import { SLOTS } from './Levels.js';
import { buildFielder } from './Characters.js';

const CATCH_RADIUS_AIR    = 3.2;
const CATCH_RADIUS_GROUND = 2.0;

export class Fielders {
  constructor(scene) {
    this.scene     = scene;
    this.group     = new THREE.Group();
    scene.add(this.group);
    this._fielders = [];
    this._labels   = null;
  }

  
  setup(slotNames, team, labels = null) {
    this.clear();
    this._labels = labels;
    slotNames.forEach(slot => {
      const [sx, sz] = SLOTS[slot] ?? [0, 20];
      this._addFielder(sx, sz, slot, team);
    });
  }

  _addFielder(x, z, name, team) {
    const group = buildFielder(team);

    group.position.set(x, 0, z);
    group.rotation.y = Math.atan2(-x, -z);
    group.scale.setScalar(1.1);

    this.group.add(group);
    this._fielders.push({ group, x, z, pos3d: new THREE.Vector3(x, 0.9, z), caught: false, name });

    if (this._labels) {
      this._labels.add(group, 1.85, name.replace(/_/g, ' ').toUpperCase(), 'lbl-field');
    }
  }

  clear() {
    this._fielders.forEach(f => this.group.remove(f.group));
    this._fielders = [];
  }

  checkIntercept(ball) {
    if (!ball.active || ball.phase === 'done') return null;
    const bp    = ball.pos;
    const isAir = bp.y > 0.3;

    for (const f of this._fielders) {
      if (f.caught) continue;
      const dist = Math.sqrt((bp.x - f.x) ** 2 + (bp.z - f.z) ** 2);
      if (isAir  && dist < CATCH_RADIUS_AIR)    { f.caught = true; this._animateCatch(f); return 'caught'; }
      if (!isAir && dist < CATCH_RADIUS_GROUND)  { f.caught = true; return 'stopped'; }
    }
    return null;
  }

  runsFromStop(ball) {
    const dist = Math.sqrt(ball.pos.x ** 2 + ball.pos.z ** 2);
    if (dist > 48) return 3;
    if (dist > 32) return 2;
    if (dist > 16) return 1;
    return 0;
  }

  _animateCatch(fielder) {
    let t = 0;
    const base = fielder.group.position.y;
    const tick = () => {
      t += 0.05;
      fielder.group.position.y = base + Math.sin(t * Math.PI) * 1.5;
      if (t < 1) requestAnimationFrame(tick);
      else fielder.group.position.y = base;
    };
    requestAnimationFrame(tick);
  }

  resetCaught() { this._fielders.forEach(f => { f.caught = false; }); }

  get count() { return this._fielders.length; }
}
