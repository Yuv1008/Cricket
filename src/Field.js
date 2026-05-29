import * as THREE from 'three';

const basic = (hex, opts={}) => new THREE.MeshBasicMaterial({ color: hex, ...opts });
const std   = (hex, rough=0.80, metal=0) => new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal });
const add   = (group, geo, mat, x=0, y=0, z=0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.receiveShadow = true;
  m.castShadow   = true;
  group.add(m);
  return m;
};

export class Field {
  constructor(scene) {
    this.scene  = scene;
    this.group  = new THREE.Group();
    scene.add(this.group);
    this._build();
  }

  _build() {
    this._createOval();
    this._createPitch();
    this._createStumps(-10.06); 
    this._createStumps( 10.06); 
    this._createBoundaryRope();
    this._createCrowd();
    this._createStadiumRim();
    this._createFloodlights();
    this._createSky();
  }

  
  _createOval() {
    
    add(this.group, new THREE.CircleGeometry(72, 80), basic(0x1a5c08), 0, -0.01, 0)
      .rotation.x = -Math.PI / 2;

    
    const stripes = 22, w = 7;
    for (let i = 0; i < stripes; i++) {
      const col = i % 2 === 0 ? 0x2ea810 : 0x39cc14;
      const m = add(this.group,
        new THREE.PlaneGeometry(w, 150),
        basic(col),
        -stripes * w / 2 + i * w + w / 2, 0, 0
      );
      m.rotation.x = -Math.PI / 2;
    }

    
    const ring = add(this.group,
      new THREE.RingGeometry(29.5, 30.5, 80),
      basic(0xffffff, { transparent:true, opacity:0.55, side:THREE.DoubleSide }),
      0, 0.02, 0
    );
    ring.rotation.x = -Math.PI / 2;
  }

  
  _createPitch() {
    
    const pitch = add(this.group,
      new THREE.PlaneGeometry(3.05, 20.12),
      std(0xc8b268, 0.97, 0),
      0, 0.02, 0
    );
    pitch.rotation.x = -Math.PI / 2;

    
    const cMat = std(0xffffff, 0.95, 0);
    [-8.53, 8.53].forEach(z => {
      const crease = add(this.group, new THREE.PlaneGeometry(3.66, 0.07), cMat, 0, 0.03, z);
      crease.rotation.x = -Math.PI / 2;
    });

    
    for (let i = 0; i < 12; i++) {
      const crack = add(this.group,
        new THREE.BoxGeometry(0.4 + Math.random()*0.8, 0.006, 0.012),
        std(0x8a6a2a, 0.98, 0),
        (Math.random()-0.5)*1.8, 0.022, (Math.random()-0.5)*7
      );
      crack.rotation.y = Math.random() * Math.PI;
    }

    
    for (let i = 0; i < 8; i++) {
      const wm = add(this.group,
        new THREE.PlaneGeometry(0.3 + Math.random()*0.4, 0.22),
        basic(0xa08030, { transparent:true, opacity:0.45 }),
        (Math.random()-0.5)*1.2, 0.025, (Math.random()-0.5)*6
      );
      wm.rotation.x = -Math.PI / 2;
    }
  }

  _createStumps(z) {
    
    const stumpMat = std(0xfffae8, 0.45, 0.0);
    
    const bailMat  = std(0xff8800, 0.30, 0.0);

    
    [-0.115, 0, 0.115].forEach(ox => {
      const s = add(this.group, new THREE.CylinderGeometry(0.055, 0.055, 0.88, 10), stumpMat, ox, 0.44, z);
      s.castShadow = true;
    });

    
    [-0.057, 0.057].forEach(ox => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.13, 8), bailMat);
      b.rotation.z = Math.PI / 2;
      b.position.set(ox, 0.90, z);
      this.group.add(b);
    });

    
    const baseRing = new THREE.Mesh(
      new THREE.RingGeometry(0.08, 0.48, 24),
      new THREE.MeshBasicMaterial({ color: 0xffcc00, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
    );
    baseRing.rotation.x = -Math.PI / 2;
    baseRing.position.set(0, 0.03, z);
    this.group.add(baseRing);

    
    const stumpLight = new THREE.PointLight(0xffdd88, 2.5, 8, 2);
    stumpLight.position.set(0, 2.0, z);
    this.group.add(stumpLight);
  }

  
  _createBoundaryRope() {
    const pts = [];
    const segs = 128;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a)*63, 0.06, Math.sin(a)*56));
    }
    this.group.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color:0xffffff })
    ));

    
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,1.3,6), std(0xcccccc, 0.60, 0.30));
      fp.position.set(Math.cos(a)*63, 0.65, Math.sin(a)*56);
      this.group.add(fp);

      const flag = new THREE.Mesh(
        new THREE.PlaneGeometry(0.5, 0.32),
        basic([0xff0000,0x0066ff,0xffaa00,0x00aa00][i%4], { side:THREE.DoubleSide })
      );
      flag.position.set(Math.cos(a)*63+0.26, 1.26, Math.sin(a)*56);
      this.group.add(flag);
    }
  }

  
  _createCrowd() {
    const teamColors = [0xFFFF00,0x004BA0,0xEC1C24,0x3A225D,0xFF822A,0x0078BC,0xffffff,0xff8c00];
    const bodyGeo = new THREE.CapsuleGeometry(0.18,0.44,4,8);
    const headGeo = new THREE.SphereGeometry(0.13,8,6);
    const dummy   = new THREE.Object3D();

    teamColors.forEach(col => {
      const cnt   = 320 + Math.floor(Math.random()*120);
      const bodyI = new THREE.InstancedMesh(bodyGeo, std(col,      0.90, 0), cnt);
      const headI = new THREE.InstancedMesh(headGeo, std(0xb87340, 0.82, 0), cnt);

      for (let i = 0; i < cnt; i++) {
        const a  = Math.random()*Math.PI*2;
        const r  = 67 + Math.random()*24;
        const row= Math.floor(Math.random()*14);
        const y  = row*0.68+1.1;

        dummy.position.set(Math.cos(a)*r, y, Math.sin(a)*r);
        dummy.rotation.y = -a + Math.PI + (Math.random()-0.5)*0.4;
        dummy.scale.setScalar(0.8+Math.random()*0.3);
        dummy.updateMatrix();
        bodyI.setMatrixAt(i, dummy.matrix);

        dummy.position.y = y + dummy.scale.x * 0.52;
        dummy.updateMatrix();
        headI.setMatrixAt(i, dummy.matrix);
      }
      bodyI.instanceMatrix.needsUpdate = true;
      headI.instanceMatrix.needsUpdate = true;
      this.group.add(bodyI);
      this.group.add(headI);
    });
  }

  
  _createStadiumRim() {
    
    const tiers = [
      { inner:67, outer:76, h:5,  y:0,  col:0x0e1a2e },
      { inner:76, outer:87, h:7,  y:4,  col:0x0c1624 },
      { inner:87, outer:98, h:10, y:9,  col:0x0a1220 },
    ];
    tiers.forEach(t => {
      const slab = new THREE.Mesh(
        new THREE.RingGeometry(t.inner, t.outer, 64),
        new THREE.MeshLambertMaterial({ color:t.col, side:THREE.DoubleSide })
      );
      slab.rotation.x = -Math.PI/2;
      slab.position.y = t.y;
      this.group.add(slab);

      const wall = new THREE.Mesh(
        new THREE.CylinderGeometry(t.outer, t.outer, t.h, 64,1,true),
        new THREE.MeshLambertMaterial({ color:0x08101a, side:THREE.DoubleSide })
      );
      wall.position.y = t.y + t.h/2;
      this.group.add(wall);
    });

    
    const adColors = [0xcc0000,0x003399,0xff6600,0x006600,0x990099,0x004488];
    for (let i=0; i<18; i++) {
      const a   = (i/18)*Math.PI*2;
      const brd = new THREE.Mesh(
        new THREE.PlaneGeometry(9,2.4),
        basic(adColors[i%adColors.length], { side:THREE.DoubleSide })
      );
      brd.position.set(Math.cos(a)*65.5, 1.2, Math.sin(a)*65.5);
      brd.rotation.y = -a+Math.PI;
      this.group.add(brd);
    }
  }

  
  _createFloodlights() {
    [[58,0],[-58,0],[0,58],[0,-58]].forEach(([x,z]) => {
      
      const pole = add(this.group, new THREE.CylinderGeometry(0.6,1.2,46,10), std(0x909090, 0.55, 0.60), x, 23, z);

      
      const arm = new THREE.Mesh(new THREE.BoxGeometry(12,0.4,0.4), std(0x808080, 0.55, 0.60));
      arm.position.set(x, 46.2, z);
      this.group.add(arm);

      
      for (let lx=-5; lx<=5; lx+=1) {
        const panel = add(this.group, new THREE.PlaneGeometry(0.6,0.32), basic(0xfffde0), x+lx, 46.3, z);
        panel.rotation.y = Math.atan2(x, z) + Math.PI;
      }

      const spot = new THREE.SpotLight(0xfffde8, 6, 140, Math.PI/4, 0.35, 1);
      spot.position.set(x, 46, z);
      spot.target.position.set(0, 0, 0);
      spot.castShadow = false; 
      this.group.add(spot);
      this.group.add(spot.target);
    });
  }

  
  _createSky() {
    
    this.group.add(new THREE.Mesh(
      new THREE.SphereGeometry(390, 32, 20),
      basic(0x03040e, { side: THREE.BackSide })
    ));

    
    const pollution = new THREE.Mesh(
      new THREE.SphereGeometry(360, 32, 12),
      basic(0xff7700, { transparent: true, opacity: 0.055, side: THREE.BackSide })
    );
    pollution.scale.y = 0.08;
    pollution.position.y = -280;
    this.group.add(pollution);

    
    const scatter = new THREE.Mesh(
      new THREE.SphereGeometry(350, 24, 12),
      basic(0x0a1828, { transparent: true, opacity: 0.30, side: THREE.BackSide })
    );
    scatter.scale.y = 0.35;
    scatter.position.y = -60;
    this.group.add(scatter);

    
    const addStars = (count, minR, maxR, size, opacity) => {
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const th = Math.random() * Math.PI * 0.7;
        const ph = Math.random() * Math.PI * 2;
        const r  = minR + Math.random() * (maxR - minR);
        pos[i*3]   = r * Math.sin(th) * Math.cos(ph);
        pos[i*3+1] = Math.abs(r * Math.cos(th)) + 10;
        pos[i*3+2] = r * Math.sin(th) * Math.sin(ph);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      this.group.add(new THREE.Points(geo, new THREE.PointsMaterial({
        color: 0xffffff, size, transparent: true, opacity, sizeAttenuation: true,
      })));
    };
    addStars(400,  320, 360, 1.4, 1.0); 
    addStars(1200, 330, 370, 0.7, 0.8); 
    addStars(2000, 340, 380, 0.4, 0.5); 

    
    this.group.add(new THREE.Mesh(
      new THREE.SphereGeometry(150, 24, 12),
      basic(0xff6600, { transparent: true, opacity: 0.03, side: THREE.BackSide })
    ));
  }
}
