import * as THREE from 'three';

export class Particles2D {
  constructor() {
    this.canvas = document.getElementById('particleCanvas');
    this.ctx    = this.canvas.getContext('2d');
    this.items  = [];
    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  _resize() {
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  burst(x, y, colors, count = 80) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 3 + Math.random() * 7;
      this.items.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 3,
        alpha: 1, fade: 0.012 + Math.random() * 0.01,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 2 + Math.random() * 3,
        gravity: 0.1,
      });
    }
  }

  confetti(count = 80) {
    const cols = ['#FFD700','#FF6B00','#EC1C24','#004BA0','#00cc44','#fff'];
    for (let i = 0; i < count; i++) {
      this.items.push({
        x: Math.random() * this.canvas.width, y: -10,
        vx: (Math.random()-0.5)*4, vy: 2 + Math.random()*5,
        alpha: 1, fade: 0.005,
        color: cols[Math.floor(Math.random()*cols.length)],
        size: 5 + Math.random()*5,
        rot: Math.random()*Math.PI, rotV: (Math.random()-0.5)*0.15,
        gravity: 0.06, confetti: true,
      });
    }
  }

  sixBurst() {
    const cx = this.canvas.width  * 0.5;
    const cy = this.canvas.height * 0.3;
    this.burst(cx, cy, ['#FFD700','#FF6B00','#fff','#ffcc00'], 140);
    this.confetti(80);
  }

  fourBurst() {
    const cx = this.canvas.width  * 0.5;
    const cy = this.canvas.height * 0.35;
    this.burst(cx, cy, ['#00e5ff','#0099bb','#fff'], 80);
  }

  update() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.items = this.items.filter(p => p.alpha > 0.01);
    this.items.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      p.vy += p.gravity; p.alpha -= p.fade;
      if (p.rot !== undefined) p.rot += p.rotV;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle   = p.color;
      if (p.confetti) {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.size/2, -p.size/4, p.size, p.size/2);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
        ctx.fill();
      }
      ctx.restore();
    });
  }
}

export class Particles3D {
  constructor(scene) {
    this.scene   = scene;
    this._systems= [];
  }

  burst(pos, color = 0xFFD700, count = 60) {
    const geo  = new THREE.BufferGeometry();
    const posArr = new Float32Array(count * 3);
    const vels   = [];
    for (let i = 0; i < count; i++) {
      posArr[i*3]   = pos.x;
      posArr[i*3+1] = pos.y;
      posArr[i*3+2] = pos.z;
      const a = Math.random()*Math.PI*2, pit = (Math.random()-0.5)*Math.PI;
      const sp = 4 + Math.random()*9;
      vels.push(Math.cos(pit)*Math.cos(a)*sp, Math.sin(pit)*sp+2, Math.cos(pit)*Math.sin(a)*sp);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const mat = new THREE.PointsMaterial({ color, size:0.22, transparent:true, opacity:1 });
    const pts = new THREE.Points(geo, mat);
    this.scene.add(pts);
    this._systems.push({ pts, geo, posArr, vels, life:1.8, mat });
  }

  update(dt) {
    this._systems = this._systems.filter(s => s.life > 0);
    this._systems.forEach(s => {
      s.life -= dt;
      s.mat.opacity = Math.max(0, s.life / 1.8);
      const pos = s.geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        s.posArr[i*3]   += s.vels[i*3]   * dt;
        s.posArr[i*3+1] += s.vels[i*3+1] * dt;
        s.posArr[i*3+2] += s.vels[i*3+2] * dt;
        s.vels[i*3+1]   -= 9.8 * dt;
      }
      pos.needsUpdate = true;
      if (s.life <= 0) { this.scene.remove(s.pts); s.geo.dispose(); s.mat.dispose(); }
    });
  }
}

export function scorePopup(text, color = '#FFD700') {
  const el = document.createElement('div');
  el.textContent = text;
  Object.assign(el.style, {
    position:'fixed', top:'38%', left:'50%',
    transform:'translateX(-50%)',
    fontFamily:"'Bebas Neue', sans-serif",
    fontSize:'clamp(3rem,12vw,6rem)',
    fontWeight:'900', letterSpacing:'0.05em',
    color, textShadow:`0 0 40px ${color}`,
    pointerEvents:'none', zIndex:'200',
    transition:'all 1s ease', opacity:'1',
  });
  document.body.appendChild(el);
  requestAnimationFrame(() => {
    el.style.transform = 'translateX(-50%) translateY(-50px) scale(1.2)';
    el.style.opacity   = '0';
    setTimeout(() => el.remove(), 1000);
  });
}

export class SlowMo {
  constructor() { this._factor = 1; this._t = 0; this._dur = 0; }

  trigger(factor = 0.25, duration = 1.2) {
    this._factor = factor;
    this._t      = 0;
    this._dur    = duration;
  }

  
  tick(rawDt) {
    if (this._t < this._dur) {
      this._t += rawDt;
      return rawDt * this._factor;
    }
    return rawDt;
  }
}

export class Shake {
  constructor() { this._i = 0; this._t = 0; this._d = 0; }
  trigger(intensity = 0.3, duration = 0.4) { this._i = intensity; this._t = 0; this._d = duration; }
  apply(cam, dt) {
    if (this._t >= this._d) return;
    this._t += dt;
    const s = this._i * (1 - this._t / this._d);
    cam.position.x += (Math.random()-0.5)*s;
    cam.position.y += (Math.random()-0.5)*s*0.4;
  }
}
