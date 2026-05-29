import * as THREE from 'three';
import { Field }    from './Field.js';
import { Ball }     from './Ball.js';
import { Drawing }  from './Drawing.js';
import { Fielders } from './Fielders.js';
import { UI }       from './UI.js';
import { Particles2D, Particles3D, scorePopup, SlowMo, Shake } from './Effects.js';
import { getLevelById, saveLevelResult, LEVELS, isValidShot } from './Levels.js';
import { buildBatsman, buildBowler, buildUmpire, IPL_TEAMS, PLAYER_TEAM } from './Characters.js';
import { getActiveProfile, updateProfileStats } from './Profiles.js';
import { Sound, classifyShot } from './Sound.js';
import { WagonWheel } from './WagonWheel.js';

const CAM_BROADCAST = {
  pos:  new THREE.Vector3(0, 28, -40),
  look: new THREE.Vector3(0,  0,  10),
};
const CAM_CLOSE = {
  pos:  new THREE.Vector3(0,  7, -20),
  look: new THREE.Vector3(0,  2,   6),
};

class LabelSystem {
  constructor(camera) {
    this._cam       = camera;
    this._container = document.getElementById('labels');
    this._entries   = [];
  }

  add(worldGroup, headY, text, cssClass) {
    const el = document.createElement('div');
    el.className  = `char-label ${cssClass}`;
    el.textContent = text;
    this._container.appendChild(el);
    this._entries.push({ worldGroup, headY, el });
    return el;
  }

  clear() {
    this._entries.forEach(e => e.el.remove());
    this._entries = [];
  }

  update() {
    const v = new THREE.Vector3();
    this._entries.forEach(({ worldGroup, headY, el }) => {
      if (!worldGroup.visible) { el.style.display = 'none'; return; }
      const wp = worldGroup.position.clone();
      wp.y += headY * worldGroup.scale.x + 0.3;
      v.copy(wp).project(this._cam);
      if (v.z > 1) { el.style.display = 'none'; return; }
      el.style.display = 'block';
      el.style.left = `${(v.x + 1) / 2 * window.innerWidth}px`;
      el.style.top  = `${-(v.y - 1) / 2 * window.innerHeight - 8}px`;
    });
  }
}

export class Game {
  constructor(renderer, scene, camera) {
    this.renderer = renderer;
    this.scene    = scene;
    this.camera   = camera;

    this.field    = new Field(scene);
    this.ball     = new Ball(scene);
    this.fielders = new Fielders(scene);
    this.fx2d     = new Particles2D();
    this.fx3d     = new Particles3D(scene);
    this.slowmo   = new SlowMo();
    this.shake    = new Shake();
    this.labels   = new LabelSystem(camera);

    this._setupLighting();

    
    this._batsman  = null;
    this._bowler   = null;
    this._umpire1  = null;
    this._umpire2  = null;
    
    this._opponentIdx = 1;

    
    this._camPos        = CAM_BROADCAST.pos.clone();
    this._camLookTarget = CAM_BROADCAST.look.clone();
    this._camTarget     = CAM_BROADCAST.pos.clone();
    this._camLookDest   = CAM_BROADCAST.look.clone();
    this.camera.position.copy(this._camPos);
    this.camera.lookAt(this._camLookTarget);

    const drawCanvas = document.getElementById('drawCanvas');
    this.drawing = new Drawing(drawCanvas, camera, scene, (dx, dz, power, loft) => {
      this._onShot(dx, dz, power, loft);
    });

    this._state      = 'idle';
    this._levelData  = null;
    this._ballsLeft  = 0;
    this._runsNeeded = 0;
    this._runsTally  = 0;
    this._combo      = 0;
    this._timer      = 0;

    
    this._batSwing        = 0;
    this._batSwingActive  = false;
    this._batReturn       = 0;
    this._batReturnActive = false;

    this._lastShotName  = '';
    this._lastShotPower = 0.7;
    this._lastDx        = 0;
    this._lastDz        = 1;
    this._lastLoft      = false;
    this._shotIsValid   = true;

    
    this._levelSixes    = 0;
    this._levelFours    = 0;

    this.sound      = new Sound();
    this.wagonWheel = new WagonWheel();

    this.ui = new UI(
      level => this._loadLevel(level),
      ()    => this._retryLevel(),
      ()    => this._nextLevel(),
    );

    
    const wheelBtn = document.getElementById('wheelBtn');
    if (wheelBtn) {
      wheelBtn.addEventListener('click', () => {
        this.wagonWheel.toggle();
        wheelBtn.classList.toggle('active');
      });
    }

    
    const muteBtn = document.getElementById('muteBtn');
    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        if (this.sound.muted) {
          this.sound.unmute();
          muteBtn.textContent = '🔊';
          muteBtn.classList.remove('muted');
        } else {
          this.sound.mute();
          muteBtn.textContent = '🔇';
          muteBtn.classList.add('muted');
        }
      });
    }
  }

  _setupLighting() {
    
    this.scene.add(new THREE.AmbientLight(0x112233, 0.6));

    
    this.scene.add(new THREE.HemisphereLight(0xffe0a0, 0x112200, 1.2));

    
    const key = new THREE.DirectionalLight(0xfff5e0, 4.5);
    key.position.set(-20, 50, -30);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near   = 1;
    key.shadow.camera.far    = 200;
    key.shadow.camera.left   = -70;
    key.shadow.camera.right  =  70;
    key.shadow.camera.top    =  70;
    key.shadow.camera.bottom = -70;
    key.shadow.bias          = -0.0005;
    key.shadow.normalBias    =  0.02;
    this.scene.add(key);

    
    const fill = new THREE.DirectionalLight(0xc0d8ff, 1.8);
    fill.position.set(25, 40, 20);
    this.scene.add(fill);

    
    const rim = new THREE.DirectionalLight(0xffd090, 1.0);
    rim.position.set(0, 25, 35);
    this.scene.add(rim);
  }

  
  _loadLevel(level) {
    this._levelData   = level;
    this._ballsLeft   = level.target.balls;
    this._runsNeeded  = level.target.runs;
    this._runsTally   = 0;
    this._combo       = 0;
    this._levelSixes  = 0;
    this._levelFours  = 0;
    this._shotIsValid = true;

    
    const opponentPool = IPL_TEAMS.slice(1);
    const team = opponentPool[(level.id - 1) % opponentPool.length];

    
    [this._batsman, this._bowler, this._umpire1, this._umpire2].forEach(c => {
      if (c) this.scene.remove(c);
    });
    this.labels.clear();

    
    this._batsman = buildBatsman(this.scene, PLAYER_TEAM);
    this._bowler  = buildBowler(this.scene, team);
    this._umpire1 = buildUmpire(this.scene,  3.2, -8.53);   
    this._umpire2 = buildUmpire(this.scene, -18,   2.0);    

    
    this.labels.add(this._batsman, 1.90, `🏏 ${PLAYER_TEAM.short}`, 'lbl-bat');
    this.labels.add(this._bowler,  1.84, `🎯 ${team.short}`,        'lbl-bowl');
    this.labels.add(this._umpire1, 1.98, '👔 UMPIRE',               'lbl-ump');
    this.labels.add(this._umpire2, 1.98, '👔 UMPIRE',               'lbl-ump');

    
    this.fielders.setup(level.fielders, team, this.labels);

    
    scorePopup(`vs ${team.name}`, '#ffffff');

    
    this.ui.setBatTeam(PLAYER_TEAM);

    this.sound.startAmbience();
    this.wagonWheel.reset();
    const muteBtn  = document.getElementById('muteBtn');
    const wheelBtn = document.getElementById('wheelBtn');
    if (muteBtn)  muteBtn.style.display  = 'flex';
    if (wheelBtn) wheelBtn.style.display = 'flex';

    this.ball.reset();
    this._setCam(CAM_BROADCAST, 0);
    this._state = 'idle';
    setTimeout(() => this._startDelivery(), 900);
  }

  _retryLevel() {
    if (this._levelData) this._loadLevel(this._levelData);
  }
  _nextLevel() {
    const next = getLevelById(this._levelData.id + 1);
    if (next) this.ui._showBrief(next);
  }

  
  _startDelivery() {
    if (this._ballsLeft <= 0) { this._endLevel(); return; }
    this._state = 'bowling';
    this._timer = 0;

    this.ball.reset();
    this.fielders.resetCaught();
    this.ball.bowl(this._levelData.swingX, this._levelData.delivery);

    
    const isSpin = this._levelData.delivery === 'spin';
    const speed  = isSpin
      ? Math.round(78 + Math.random() * 16)
      : Math.round(128 + Math.random() * 22);
    const typeLabel = {
      full_toss:   'FULL TOSS',
      good_length: 'GOOD LENGTH',
      short_ball:  'SHORT BALL',
      yorker:      'YORKER',
      spin:        'OFF SPIN',
      wide_yorker: 'WIDE YORKER',
    }[this._levelData.delivery] ?? 'DELIVERY';
    setTimeout(() => this.ui.showBallSpeed(speed, typeLabel), 280);
    this.sound.delivery();

    this._setCam(CAM_CLOSE, 1.2);

    setTimeout(() => {
      if (this._state === 'bowling') {
        this._state = 'draw';
        this.drawing.enable();
      }
    }, 600);
  }

  _onShot(dx, dz, power, loft) {
    if (this._state !== 'draw') return;
    this._state = 'ball_live';
    this._ballsLeft--;
    this.ui.ballUsed();
    if (power > 0.55) this.slowmo.trigger(0.3, 1.0);
    this.ball.launch(dx, dz, power, loft);

    this._lastShotPower = power;
    this._lastShotName  = classifyShot(dx, dz, loft, power);
    this._lastDx        = dx;
    this._lastDz        = dz;
    this._lastLoft      = loft;
    this._shotIsValid   = isValidShot(this._levelData?.zone, dx, dz, loft, power);

    
    this._batSwing        = 0;
    this._batSwingActive  = true;
    this._batReturnActive = false;

    this._setCam({ pos: new THREE.Vector3(0, 8, -22), look: new THREE.Vector3(0, 2, 0) }, 0.5);
  }

  
  update(rawDt) {
    const dt = this.slowmo.tick(rawDt);

    this.fx2d.update();
    this.fx3d.update(dt);
    this.shake.apply(this.camera, dt);
    this.drawing.update();
    this.labels.update();

    
    const bat = this._batsman?._bat;
    if (bat) {
      if (this._batSwingActive) {
        this._batSwing += rawDt * 2.8;
        const t  = Math.min(1, this._batSwing);
        const e  = t < 0.5 ? 2*t*t : -1+(4-2*t)*t; 
        bat.rotation.x = THREE.MathUtils.lerp(-0.55,  0.68, e);
        bat.rotation.y = THREE.MathUtils.lerp( 0.15, -0.14, e);
        bat.rotation.z = THREE.MathUtils.lerp(-0.82,  0.74, e);
        bat.position.x = THREE.MathUtils.lerp( 0.25,  0.12, e);
        bat.position.y = THREE.MathUtils.lerp( 1.00,  0.50, e);
        bat.position.z = THREE.MathUtils.lerp(-0.06,  0.26, e);
        if (t >= 1) { this._batSwingActive = false; this._batReturnActive = true; this._batReturn = 0; }
      } else if (this._batReturnActive) {
        this._batReturn += rawDt * 1.5;
        const t = Math.min(1, this._batReturn);
        const e = t < 0.5 ? 2*t*t : -1+(4-2*t)*t;
        bat.rotation.x = THREE.MathUtils.lerp( 0.68, -0.55, e);
        bat.rotation.y = THREE.MathUtils.lerp(-0.14,  0.15, e);
        bat.rotation.z = THREE.MathUtils.lerp( 0.74, -0.82, e);
        bat.position.x = THREE.MathUtils.lerp( 0.12,  0.25, e);
        bat.position.y = THREE.MathUtils.lerp( 0.50,  1.00, e);
        bat.position.z = THREE.MathUtils.lerp( 0.26, -0.06, e);
        if (t >= 1) this._batReturnActive = false;
      }
    }

    if (this._state === 'bowling' || this._state === 'draw') {
      const res = this.ball.update(dt);
      if (res) this._handleBallResult(res);
      if (this._state === 'bowling' || this._state === 'draw') {
        if (this.ball.passingStumps()) {
          this.drawing.disable();
          this._handleBowled();
        } else if (this.ball.reachedBatsman()) {
          this.drawing.disable();
          this._handleMiss();
        }
      }
    }

    if (this._state === 'ball_live') {
      const res         = this.ball.update(dt);
      const intercepted = this.fielders.checkIntercept(this.ball);

      if (intercepted === 'caught') {
        this._handleOut('CAUGHT!', 'Great take by the fielder');
        return;
      }
      if (res) this._handleBallResult(res);
      else if (intercepted === 'stopped') {
        this._handleRuns(this.fielders.runsFromStop(this.ball));
      }

      
      if (this.ball.active) {
        const bpos = this.ball.pos;
        this._camPos.lerp(
          new THREE.Vector3(bpos.x * 0.3, Math.max(6, bpos.y * 0.6 + 6), bpos.z - 18),
          dt * 2.5
        );
        this._camLookTarget.lerp(bpos, dt * 4);
        this.camera.position.copy(this._camPos);
        this.camera.lookAt(this._camLookTarget);
      }
    }

    
    if (this._state !== 'ball_live') {
      this._camPos.lerp(this._camTarget, rawDt * 2);
      this._camLookTarget.lerp(this._camLookDest, rawDt * 3);
      this.camera.position.copy(this._camPos);
      this.camera.lookAt(this._camLookTarget);
    }
  }

  
  _handleBallResult(res) {
    if      (res === 'six')     this._handleSix();
    else if (res === 'four')    this._handleFour();
    else if (res === 'stopped') this._handleRuns(this.fielders.runsFromStop(this.ball));
  }

  _wrongShot() {
    const hint = this._levelData?.zoneLabel ?? 'Play the required shot!';
    this._combo = 0;
    this.wagonWheel.addShot(this._lastDx, this._lastDz, 0, this._lastLoft);
    this.ui.showResult('out', '✗', `Wrong shot! ${hint}`);
    this.sound.dot(this._lastShotPower);
    this._addRuns(0);
    this._nextBallOrEnd(2000);
  }

  _handleSix() {
    if (!this._shotIsValid) { this._wrongShot(); return; }
    this._combo++;
    this._levelSixes++;
    this.fx2d.sixBurst();
    this.shake.trigger(0.5, 0.7);
    this.fx3d.burst(this.ball.pos, 0xFFD700, 80);
    scorePopup('SIX! 🏏', '#FFD700');
    const streakSuffix = this._combo >= 3 ? ` · ${this._combo}× STREAK 🔥` : '';
    this.ui.showResult('six', 'SIX!', (this._lastShotName || 'MAXIMUM!') + streakSuffix);
    this.sound.six(this._lastShotPower);
    this.wagonWheel.addShot(this._lastDx, this._lastDz, 6, this._lastLoft);
    this._addRuns(6);
    this._nextBallOrEnd(2500);
  }

  _handleFour() {
    if (!this._shotIsValid) { this._wrongShot(); return; }
    this._combo++;
    this._levelFours++;
    this.fx2d.fourBurst();
    this.shake.trigger(0.3, 0.4);
    scorePopup('FOUR!', '#00e5ff');
    this.ui.showResult('four', 'FOUR!', this._lastShotName || 'Racing to the boundary');
    this.sound.four(this._lastShotPower);
    this.wagonWheel.addShot(this._lastDx, this._lastDz, 4, this._lastLoft);
    this._addRuns(4);
    this._nextBallOrEnd(2200);
  }

  _handleRuns(runs) {
    if (runs > 0 && !this._shotIsValid) { this._wrongShot(); return; }
    if (runs === 0) {
      this._combo = 0;
      this.ui.showResult('dot', '•', this._lastShotName || 'Dot ball');
      this.sound.dot(this._lastShotPower);
      this.wagonWheel.addShot(this._lastDx, this._lastDz, 0, this._lastLoft);
    } else {
      this._combo++;
      scorePopup(String(runs), '#ffffff');
      this.ui.showResult('runs', String(runs), this._lastShotName || (runs === 1 ? 'Quick single' : `${runs} runs`));
      this.sound.runs(runs, this._lastShotPower);
      this.wagonWheel.addShot(this._lastDx, this._lastDz, runs, this._lastLoft);
    }
    this._addRuns(runs);
    this._nextBallOrEnd(1600);
  }

  _handleOut(label, sub) {
    this._combo = 0;
    this.ball.active = false;
    this.drawing.disable();
    scorePopup('OUT!', '#ff2244');
    this.ui.showResult('out', label || 'OUT!', sub || '');
    this.sound.wicket();
    this._state = 'result';
    setTimeout(() => this._nextBallOrEnd(0), 2000);
  }

  _handleBowled() {
    if (this._state === 'result') return;
    this._ballsLeft--;
    this.ui.ballUsed();
    this.ball.active = false;
    this.drawing.disable();
    this._animateStumpsHit();
    scorePopup('BOWLED!', '#ff2244');
    this.ui.showResult('out', 'BOWLED!', 'Timber! Stumps shattered 🏏');
    this.sound.wicket();
    this._combo = 0;
    this._state = 'result';
    setTimeout(() => this._nextBallOrEnd(0), 2200);
  }

  _animateStumpsHit() {
    
    this.shake.trigger(0.6, 0.5);
    this.fx3d.burst(new THREE.Vector3(0, 0.5, -8.53), 0xFFD700, 40);
  }

  _handleMiss() {
    if (this._state === 'result') return;
    this._ballsLeft--;
    this.ui.ballUsed();
    this._state = 'result';
    this.ball.active = false;
    this.ui.showResult('dot', '·', 'Beaten outside off!');
    this.sound.miss();
    this._addRuns(0);
    this._nextBallOrEnd(1500);
  }

  _addRuns(runs) {
    this._runsTally += runs;
    this.ui.addRuns(runs);
    const lv = this._levelData;
    if (lv) {
      const needed = lv.target.runs;
      if (this._runsTally >= needed)               this.ui.earnStar(1);
      if (this._runsTally >= needed && runs >= 4)  this.ui.earnStar(2);
      if (this._runsTally >= needed && runs === 6)  this.ui.earnStar(3);
    }
  }

  _nextBallOrEnd(delay) {
    this._state = 'result';
    setTimeout(() => {
      if (this._runsTally >= this._runsNeeded || this._ballsLeft <= 0) {
        this._endLevel();
      } else {
        this._setCam(CAM_CLOSE, 0.8);
        this._startDelivery();
      }
    }, delay);
  }

  _endLevel() {
    this._state = 'level_end';
    this.drawing.disable();

    const success = this._runsTally >= this._runsNeeded;
    const stars   = success ? this._calcStars() : 0;

    const newSave = success ? saveLevelResult(this._levelData.id, stars) : null;
    if (newSave) this.ui.refreshSave(newSave);

    
    const profile = getActiveProfile();
    if (profile) {
      updateProfileStats(profile.id, {
        matchesPlayed: 1,
        totalRuns:     this._runsTally,
        sixes:         this._levelSixes,
        fours:         this._levelFours,
        highScore:     this._runsTally,
        levelsComplete: success ? 1 : 0,
      });
    }

    const hasNext   = this._levelData.id < LEVELS.length;
    const levelStats = { runs: this._runsTally, sixes: this._levelSixes, fours: this._levelFours };

    setTimeout(() => {
      this._setCam(CAM_BROADCAST, 1.5);
      if (success) this.sound.levelComplete();
      this.ui.showLevelComplete(this._levelData.name, stars, hasNext && success, levelStats);
    }, 1200);
  }

  _calcStars() {
    const runs = this._runsTally;
    const need = this._levelData.target.runs;
    if (runs >= need + 6) return 3;
    if (runs >= need + 2) return 2;
    return 1;
  }

  
  _setCam(config, lerpSpeed) {
    this._camTarget   = config.pos.clone();
    this._camLookDest = config.look.clone();
    if (lerpSpeed === 0) {
      this._camPos.copy(config.pos);
      this._camLookTarget.copy(config.look);
      this.camera.position.copy(config.pos);
      this.camera.lookAt(config.look);
    }
  }
}
