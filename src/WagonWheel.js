export class WagonWheel {
  constructor() {
    this._canvas  = null;
    this._ctx     = null;
    this._shots   = [];   
    this._visible = false;
    this._build();
  }

  _build() {
    
    this._panel = document.createElement('div');
    this._panel.id = 'wagonPanel';
    this._panel.style.cssText = `
      position:fixed; bottom:70px; right:18px; z-index:24;
      width:160px; height:180px;
      background:rgba(0,0,0,0.82);
      border:1.5px solid rgba(255,215,0,0.25);
      border-radius:12px; padding:8px;
      display:none; flex-direction:column; align-items:center;
      pointer-events:none;
    `;

    const label = document.createElement('div');
    label.style.cssText = `
      font-size:0.48rem; letter-spacing:0.28em; color:rgba(255,215,0,0.7);
      text-transform:uppercase; margin-bottom:6px; font-family:'Inter',sans-serif;
    `;
    label.textContent = 'WAGON WHEEL';
    this._panel.appendChild(label);

    this._canvas = document.createElement('canvas');
    this._canvas.width  = 144;
    this._canvas.height = 144;
    this._canvas.style.cssText = 'border-radius:50%;';
    this._panel.appendChild(this._canvas);

    
    this._countEl = document.createElement('div');
    this._countEl.style.cssText = `
      font-size:0.46rem; color:rgba(255,255,255,0.4);
      margin-top:5px; letter-spacing:0.15em; font-family:'Inter',sans-serif;
    `;
    this._panel.appendChild(this._countEl);

    document.body.appendChild(this._panel);
    this._ctx = this._canvas.getContext('2d');
    this._draw();
  }

  

  addShot(dx, dz, runs, loft = false) {
    this._shots.push({ dx, dz, runs, loft });
    this._draw();
    this._updateCount();
    if (!this._visible) this.show();
  }

  reset() {
    this._shots = [];
    this._draw();
    this._updateCount();
  }

  show() {
    this._visible = true;
    this._panel.style.display = 'flex';
  }

  hide() {
    this._visible = false;
    this._panel.style.display = 'none';
  }

  toggle() {
    this._visible ? this.hide() : this.show();
  }

  

  _draw() {
    const ctx = this._ctx;
    const W   = this._canvas.width;
    const H   = this._canvas.height;
    const cx  = W / 2;
    const cy  = H / 2 + 8;   
    const R   = W / 2 - 4;   

    ctx.clearRect(0, 0, W, H);

    
    
    ctx.beginPath();
    ctx.arc(cx, cy - 8, R + 2, 0, Math.PI * 2);
    ctx.fillStyle = '#0a2a0a';
    ctx.fill();

    
    ctx.beginPath();
    ctx.arc(cx, cy - 8, R + 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth   = 1.5;
    ctx.stroke();

    
    ctx.beginPath();
    ctx.arc(cx, cy - 8, R * 0.52, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth   = 1;
    ctx.stroke();

    
    const pw = 6, ph = 34;
    ctx.fillStyle = 'rgba(180,150,90,0.35)';
    ctx.fillRect(cx - pw/2, cy - ph, pw, ph);

    
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#FFD700';
    ctx.fill();

    
    ctx.beginPath();
    ctx.arc(cx, cy - ph, 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fill();

    
    this._shots.forEach(({ dx, dz, runs, loft }) => {
      
      
      
      

      
      
      const angle  = Math.atan2(dx, dz);   
      const length = R * (loft ? 0.92 : 0.78);

      const ex = cx + Math.sin(angle) * length;
      const ey = cy - Math.cos(angle) * length;  

      
      const color = runs === 6 ? '#FFD700'
                  : runs === 4 ? '#00e5ff'
                  : runs >= 2  ? '#88ff88'
                  : runs === 1 ? 'rgba(255,255,255,0.7)'
                  :              'rgba(255,80,80,0.6)';  

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.strokeStyle = color;
      ctx.lineWidth   = runs >= 4 ? 2.0 : 1.2;
      ctx.globalAlpha = 0.82;
      ctx.stroke();
      ctx.globalAlpha = 1;

      
      ctx.beginPath();
      ctx.arc(ex, ey, runs >= 4 ? 3.5 : 2, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });
  }

  _updateCount() {
    const sixes  = this._shots.filter(s => s.runs === 6).length;
    const fours  = this._shots.filter(s => s.runs === 4).length;
    const total  = this._shots.length;
    this._countEl.textContent =
      `${total} SHOT${total !== 1 ? 'S' : ''}  ·  ${fours}×4  ·  ${sixes}×6`;
  }
}
