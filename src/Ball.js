import * as THREE from 'three';

const GRAVITY = -9.81;

export class Ball {
  constructor(scene) {
    const R = 0.28; 

    
    const geo = new THREE.SphereGeometry(R, 20, 20);
    
    const mat = new THREE.MeshStandardMaterial({
      color: 0xbb1010, roughness: 0.62, metalness: 0.0,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.castShadow = true;
    scene.add(this.mesh);

    
    const seam = new THREE.Mesh(
      new THREE.TorusGeometry(R, 0.022, 8, 32),
      new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.80, metalness: 0 })
    );
    this.mesh.add(seam);
    this._seam = seam;

    
    this._trail = [];
    for (let i = 0; i < 14; i++) {
      const tGeo = new THREE.SphereGeometry(R * (1 - i/16), 8, 8);
      const tMat = new THREE.MeshBasicMaterial({
        color: 0xdd2222, transparent: true, opacity: (1 - i/14) * 0.4,
      });
      const t = new THREE.Mesh(tGeo, tMat);
      t.visible = false;
      scene.add(t);
      this._trail.push(t);
    }
    this._trailPos = [];

    
    const glowGeo = new THREE.SphereGeometry(R * 1.5, 8, 8);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xff2200, transparent: true, opacity: 0.07,
    });
    this.glow = new THREE.Mesh(glowGeo, glowMat);
    this.mesh.add(this.glow);

    this.reset();
  }

  reset() {
    this.pos      = new THREE.Vector3(0, 1.0, 10.06);
    this.vel      = new THREE.Vector3(0, 0, 0);
    this.active   = false;
    this.bounced  = false;
    this.hitByBat = false;
    this._phase        = 'idle'; 
    this._swingAccel   = 0;
    this._spinDeflect  = 0;
    this._trailPos = [];
    this.mesh.position.copy(this.pos);
    this._trail.forEach(t => { t.visible = false; });
    this.mesh.visible = false;
  }

  
  bowl(swingX = 0, deliveryType = 'good_length') {
    this.reset();
    this.active = true;
    this.mesh.visible = true;
    this._phase = 'bowling';

    const speed = deliveryType === 'spin' ? 6 + Math.random()*2 : 9 + Math.random()*3;

    
    const bounceZ = {
      full_toss:   -5,
      good_length: -3.5,
      short_ball:  -1,
      yorker:      -8.2,
      spin:        -2,
      wide_yorker: -8.0,
    }[deliveryType] ?? -3.5;

    const bz   = bounceZ - this.pos.z;
    const tb   = Math.abs(bz) / speed;
    const vy   = (0.55 - this.pos.y) / tb - 0.5 * GRAVITY * tb;

    this.vel.set(
      swingX * 1.8 + (Math.random()-0.5)*0.25,
      vy,
      -speed
    );
    this._deliveryType = deliveryType;

    
    
    const swingMap = {
      good_length: (Math.random() > 0.5 ? 1 : -1) * 0.55,
      full_toss:   0,
      short_ball:  (Math.random() > 0.5 ? 1 : -1) * 0.3,
      yorker:      (Math.random() > 0.5 ? 1 : -1) * 0.4,
      spin:        0,
      wide_yorker: 0,
    };
    this._swingAccel = (swingX !== 0 ? swingX * 2.2 : (swingMap[deliveryType] ?? 0));
    this._spinDeflect = deliveryType === 'spin'
      ? (Math.random() > 0.5 ? 1 : -1) * (1.2 + Math.random() * 0.8)
      : 0;
  }

  
  launch(dirX, dirZ, power, loft) {
    if (this._phase !== 'bowling' && this._phase !== 'idle') return;
    this.hitByBat = true;
    this._phase   = 'hit';
    this.bounced  = true;

    const speed = 8 + power * 18;
    const vy    = loft ? Math.sin(0.45 + power * 0.5) * speed : Math.sin(0.1 + power * 0.15) * speed;

    
    const len = Math.sqrt(dirX*dirX + dirZ*dirZ) || 1;
    this.vel.set(
      (dirX / len) * speed,
      vy,
      (dirZ / len) * speed
    );
    this.active = true;
    this.mesh.visible = true;
  }

  update(dt) {
    if (!this.active) return null;

    this.vel.y += GRAVITY * dt;

    
    if (!this.hitByBat && !this.bounced && this._swingAccel) {
      const decay = Math.max(0, 1 - Math.abs(this.pos.z - 10) / 18);
      this.vel.x += this._swingAccel * decay * dt;
    }

    
    this.vel.x *= (1 - 0.012 * dt);
    this.vel.z *= (1 - 0.008 * dt);

    this.pos.addScaledVector(this.vel, dt);

    
    if (!this.hitByBat && !this.bounced && this.pos.y <= 0.075) {
      this.pos.y = 0.075;
      this.vel.y = Math.abs(this.vel.y) * 0.52;
      
      this.vel.x += this._spinDeflect * 0.5 + (Math.random()-0.5)*0.4;
      this._swingAccel  = 0;   
      this.bounced = true;
    }

    
    if (this.hitByBat && this.pos.y <= 0.075) {
      this.pos.y = 0.075;
      if (Math.abs(this.vel.y) > 0.5) {
        this.vel.y = Math.abs(this.vel.y) * 0.35;
      } else {
        this.vel.y = 0;
        this._phase = 'rolling';
      }
      this.vel.x *= 0.78;
      this.vel.z *= 0.78;
    }

    
    if (this._phase === 'rolling') {
      this.vel.x *= (1 - 2.5 * dt);
      this.vel.z *= (1 - 2.5 * dt);
      if (Math.abs(this.vel.x) < 0.05 && Math.abs(this.vel.z) < 0.05) {
        this.vel.set(0,0,0);
        this._phase = 'done';
        return 'stopped';
      }
    }

    this.mesh.position.copy(this.pos);
    this._seam.rotation.x += dt * 18;
    this._seam.rotation.y += dt * 9;
    this.glow.material.opacity = this._phase === 'hit' ? 0.25 : 0.12;

    
    this._trailPos.unshift(this.pos.clone());
    if (this._trailPos.length > this._trail.length) this._trailPos.pop();
    this._trail.forEach((t,i) => {
      if (i < this._trailPos.length) { t.position.copy(this._trailPos[i]); t.visible = true; }
      else t.visible = false;
    });

    return this._checkBoundary();
  }

  _checkBoundary() {
    const { x, z } = this.pos;
    const inEllipse = (x*x)/(63*63) + (z*z)/(56*56);
    if (inEllipse >= 1) {
      return this.pos.y > 0.6 ? 'six' : 'four';
    }
    return null;
  }

  
  wouldIntercept(fielderPos, catchRadius = 2.8) {
    return this.pos.distanceTo(fielderPos) < catchRadius;
  }

  
  reachedBatsman() {
    return !this.hitByBat && this.pos.z < -8.0;
  }

  
  passingStumps() {
    if (this.hitByBat) return false;
    const { x, y, z } = this.pos;
    return z < -7.8 && z > -9.2
        && Math.abs(x) < 0.38
        && y > 0.04 && y < 0.82;
  }

  setVisible(v) {
    this.mesh.visible = v;
    this._trail.forEach(t => { t.visible = v && t.visible; });
  }

  get phase() { return this._phase; }
}
