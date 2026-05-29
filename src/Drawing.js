import * as THREE from 'three';

const SHOT_LABELS = [
  { min:-175, max:-135, label:'Fine Leg Ramp' },
  { min:-135, max:-90,  label:'Sweep' },
  { min:-90,  max:-55,  label:'Leg Glance' },
  { min:-55,  max:-20,  label:'On Drive' },
  { min:-20,  max: 20,  label:'Straight Drive' },
  { min:  20, max: 55,  label:'Off Drive' },
  { min:  55, max: 90,  label:'Cover Drive' },
  { min:  90, max:135,  label:'Square Cut' },
  { min: 135, max:175,  label:'Third Man Ramp' },
];

export class Drawing {
  constructor(canvas, camera, scene, onShot) {
    this.canvas  = canvas;
    this.ctx     = canvas.getContext('2d');
    this.camera  = camera;
    this.scene   = scene;
    this.onShot  = onShot; 

    this._active    = false;  
    this._drawing   = false;  
    this._startSc   = null;   
    this._currentSc = null;   

    this._groundPlane = new THREE.Plane(new THREE.Vector3(0,1,0), 0);
    this._raycaster   = new THREE.Raycaster();

    
    this._pathDots  = [];
    this._pathGroup = new THREE.Group();
    scene.add(this._pathGroup);

    
    this._arrowMesh = this._buildArrow();
    scene.add(this._arrowMesh);
    this._arrowMesh.visible = false;

    
    this._labelEl = document.getElementById('shotLabel');
    this._promptEl = document.getElementById('drawPrompt');

    this._resize();
    window.addEventListener('resize', () => this._resize());

    this._bindEvents();
  }

  _resize() {
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  _buildArrow() {
    const group = new THREE.Group();
    const mat   = new THREE.MeshBasicMaterial({ color: 0xFFD700 });

    
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.2, 8), mat);
    cone.rotation.z = Math.PI / 2;
    group.add(cone);

    
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.5, 8), mat);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = -0.9;
    group.add(shaft);

    group.rotation.x = -Math.PI / 2;
    group.position.y = 0.08;
    return group;
  }

  _bindEvents() {
    const onDown = e => {
      if (!this._active) return;
      const sc = this._getCoords(e);
      this._drawing   = true;
      this._startSc   = sc;
      this._currentSc = sc;
      this._clearPath();
      this.canvas.style.pointerEvents = 'all';
    };

    const onMove = e => {
      if (!this._drawing) return;
      this._currentSc = this._getCoords(e);
      this._renderPath();
      this._updateShotLabel();
    };

    const onUp = e => {
      if (!this._drawing || !this._active) return;
      this._drawing = false;
      this._active  = false;
      this._confirmShot();
      this._clearPath();
      this.canvas.style.pointerEvents = 'none';
      if (this._labelEl) this._labelEl.style.display = 'none';
      if (this._promptEl) this._promptEl.style.display = 'none';
    };

    
    this.canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    
    this.canvas.addEventListener('touchstart', e => { e.preventDefault(); onDown(e.touches[0]); }, { passive:false });
    window.addEventListener('touchmove',  e => onMove(e.touches[0]));
    window.addEventListener('touchend',   e => onUp(e.changedTouches[0]));
  }

  _getCoords(e) {
    return { x: e.clientX, y: e.clientY };
  }

  
  _screenToWorld(sx, sy) {
    const ndc = new THREE.Vector2(
      (sx / window.innerWidth)  *  2 - 1,
      -(sy / window.innerHeight) * 2 + 1
    );
    this._raycaster.setFromCamera(ndc, this.camera);
    const target = new THREE.Vector3();
    this._raycaster.ray.intersectPlane(this._groundPlane, target);
    return target;
  }

  _renderPath() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    if (!this._startSc || !this._currentSc) return;

    const dx = this._currentSc.x - this._startSc.x;
    const dy = this._currentSc.y - this._startSc.y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if (dist < 5) return;

    
    ctx.save();
    ctx.strokeStyle = 'rgba(255,165,0,0.15)';
    ctx.lineWidth = 20;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(this._startSc.x, this._startSc.y);
    ctx.lineTo(this._currentSc.x, this._currentSc.y);
    ctx.stroke();

    
    ctx.strokeStyle = 'rgba(255,215,0,0.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 7]);
    ctx.beginPath();
    ctx.moveTo(this._startSc.x, this._startSc.y);
    ctx.lineTo(this._currentSc.x, this._currentSc.y);
    ctx.stroke();
    ctx.setLineDash([]);

    
    const pulse = 0.7 + Math.sin(performance.now() / 150) * 0.3;
    ctx.beginPath();
    ctx.arc(this._startSc.x, this._startSc.y, 14 * pulse, 0, Math.PI*2);
    ctx.strokeStyle = 'rgba(255,215,0,0.8)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,215,0,0.25)';
    ctx.fill();

    
    const angle = Math.atan2(dy, dx);
    const ax = this._currentSc.x;
    const ay = this._currentSc.y;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-18, -9);
    ctx.lineTo(-18,  9);
    ctx.closePath();
    ctx.fillStyle = '#FFD700';
    ctx.fill();
    ctx.restore();

    
    const power = Math.min(dist / 200, 1);
    const arcR  = 22;
    ctx.beginPath();
    ctx.arc(this._startSc.x, this._startSc.y, arcR, -Math.PI/2, -Math.PI/2 + power*Math.PI*2);
    ctx.strokeStyle = power > 0.6 ? '#ff4400' : power > 0.3 ? '#FFD700' : '#88ff44';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();

    
    this._update3DArrow(dist);
  }

  _update3DArrow(screenDist) {
    if (!this._startSc || !this._currentSc) return;
    const dx = this._currentSc.x - this._startSc.x;
    const dy = this._currentSc.y - this._startSc.y;

    const wStart  = this._screenToWorld(this._startSc.x,   this._startSc.y);
    const wEnd    = this._screenToWorld(this._currentSc.x, this._currentSc.y);
    if (!wStart || !wEnd) return;

    const wdx = wEnd.x - wStart.x;
    const wdz = wEnd.z - wStart.z;
    const worldAngle = Math.atan2(wdx, wdz);

    this._arrowMesh.visible = screenDist > 20;
    this._arrowMesh.position.set(wEnd.x, 0.08, wEnd.z);
    this._arrowMesh.rotation.z = -worldAngle;
  }

  _updateShotLabel() {
    if (!this._startSc || !this._currentSc) return;
    const dx = this._currentSc.x - this._startSc.x;
    const dy = this._currentSc.y - this._startSc.y;

    
    const screenAngleDeg = Math.atan2(dx, -dy) * 180 / Math.PI;

    const shot = SHOT_LABELS.find(s => screenAngleDeg >= s.min && screenAngleDeg < s.max)
              || { label: 'Lofted' };

    if (this._labelEl) {
      this._labelEl.textContent = shot.label;
      this._labelEl.style.display = 'block';
    }
  }

  _confirmShot() {
    if (!this._startSc || !this._currentSc) return;

    const wStart  = this._screenToWorld(this._startSc.x,   this._startSc.y);
    const wEnd    = this._screenToWorld(this._currentSc.x, this._currentSc.y);
    if (!wStart || !wEnd) return;

    const dx = this._currentSc.x - this._startSc.x;
    const dy = this._currentSc.y - this._startSc.y;
    const screenDist = Math.sqrt(dx*dx + dy*dy);
    const power = Math.min(screenDist / 200, 1.0);

    const wdx = wEnd.x - wStart.x;
    const wdz = wEnd.z - wStart.z;

    
    const loft = dy < -40 || power > 0.65;

    this.onShot(wdx, wdz, power, loft);
    this._clearPath();
    this._arrowMesh.visible = false;
  }

  _clearPath() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this._pathDots.forEach(d => this.scene.remove(d));
    this._pathDots = [];
    this._arrowMesh.visible = false;
  }

  
  enable() {
    this._active  = true;
    this._drawing = false;
    this.canvas.style.pointerEvents = 'all';
    if (this._promptEl) this._promptEl.style.display = 'block';
  }

  disable() {
    this._active  = false;
    this._drawing = false;
    this.canvas.style.pointerEvents = 'none';
    this._clearPath();
    if (this._promptEl) this._promptEl.style.display = 'none';
    if (this._labelEl)  this._labelEl.style.display  = 'none';
  }

  
  update() {
    if (this._drawing) this._renderPath(); 
  }

  get isActive()  { return this._active; }
  get isDrawing() { return this._drawing; }
}
