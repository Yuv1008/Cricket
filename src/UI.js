import { LEVELS, CHAPTERS, getLevelsByChapter, isUnlocked, loadSave } from './Levels.js';
import { getActiveProfile, updateProfileSave } from './Profiles.js';
import { IPL_TEAMS } from './Characters.js';

const $ = id => document.getElementById(id);

const TEAM_LOGO = {
  MI:  '/assets/logos/mi.jpg',
  CSK: '/assets/logos/csk.jpg',
  RCB: '/assets/logos/rcb.png',
  KKR: '/assets/logos/kkr.jpg',
  SRH: '/assets/logos/srh.png',
  DC:  '/assets/logos/dc.png',
  PBKS:'/assets/logos/pbks.jpg',
  RR:  '/assets/logos/rr.avif',
};

export class UI {
  constructor(onLevelStart, onRetry, onNext) {
    this._onLevelStart = onLevelStart;
    this._onRetry      = onRetry;
    this._onNext       = onNext;
    const activeProfile = getActiveProfile();
    this._save         = activeProfile?.save ?? loadSave();
    this._currentLevel = null;
    this._batTeam      = null;
    this._speedTimer   = null;
    this._confettiIds  = [];

    this._buildChapterSelect();
    this._bindMenu();
    this._bindLevelComplete();
  }

  
  _bindMenu() {
    $('playBtn').addEventListener('click', () => {
      $('mainMenu').style.display      = 'none';
      $('chapterSelect').style.display = 'flex';
    });
    $('mapBackBtn')?.addEventListener('click', () => {
      $('chapterSelect').style.display = 'none';
      $('mainMenu').style.display      = 'flex';
    });
  }

  
  _buildChapterSelect() {
    const list = $('chapterList');
    list.innerHTML = '';
    CHAPTERS.forEach(ch => {
      const block = document.createElement('div');
      block.className = 'chapter-block';
      block.innerHTML = `
        <div class="chapter-header">
          <div class="chapter-num">${ch.id}</div>
          <div>
            <div class="chapter-name">${ch.name}</div>
            <div class="chapter-sub">${ch.sub}</div>
          </div>
        </div>
        <div class="level-grid" id="lgrid-${ch.id}"></div>
      `;
      list.appendChild(block);

      const grid   = block.querySelector(`#lgrid-${ch.id}`);
      const levels = getLevelsByChapter(ch.id);
      levels.forEach(lv => {
        const saved    = this._save[lv.id];
        const stars    = saved?.stars ?? 0;
        const unlocked = isUnlocked(lv.id, this._save);

        const btn = document.createElement('div');
        btn.className = 'level-btn ' + (unlocked ? 'unlocked' : 'locked');
        if (stars > 0) btn.classList.add('completed');

        const starStr = [1,2,3].map(s =>
          `<span class="${s <= stars ? 'star-f' : 'star-e'}">★</span>`
        ).join('');

        btn.innerHTML = `
          <div>${lv.id}</div>
          <div class="level-stars">${unlocked ? starStr : '🔒'}</div>
        `;
        if (unlocked) btn.addEventListener('click', () => this._showBrief(lv));
        grid.appendChild(btn);
      });
    });
  }

  
  _showBrief(level) {
    this._currentLevel = level;
    $('chapterSelect').style.display = 'none';

    $('bcChip').textContent = `Chapter ${level.ch} · Level ${level.id}`;
    $('bcName').textContent = level.name;

    
    const opponentPool = IPL_TEAMS.slice(1);
    const opp = opponentPool[(level.id - 1) % opponentPool.length];
    const t1 = $('bcTeam1'), t2 = $('bcTeam2');
    const logoStyle = 'width:100%;height:100%;object-fit:contain;border-radius:50%;';
    if (t1) t1.innerHTML = `<img src="${TEAM_LOGO['MI']}" style="${logoStyle}" alt="MI"/>`;
    if (t2) t2.innerHTML = `<img src="${opp.logo}" style="${logoStyle}" alt="${opp.short}"/>`;

    
    const targEl = $('bcTargets');
    let html = '';
    if (level.zone) {
      html += `<div class="bc-target" style="border-left-color:#f74300">
        <span class="star">🎯</span>
        <div class="bc-target-text">
          <div class="bc-target-main" style="color:#f74300">REQUIRED: ${level.name.toUpperCase()}</div>
        </div>
      </div>`;
    }
    html += level.stars.map((s, i) => `
      <div class="bc-target">
        <span class="star">${'★'.repeat(i + 1)}</span>
        <div class="bc-target-text">
          <div class="bc-target-main">${s}</div>
        </div>
      </div>
    `).join('');
    targEl.innerHTML = html;

    $('briefCard').style.display = 'flex';
    $('bcPlay').onclick = () => {
      $('briefCard').style.display = 'none';
      this._startLevel(level);
    };
  }

  _startLevel(level) {
    $('hud').style.display      = 'block';
    $('scorebar').style.display = 'flex';
    $('hudLevel').textContent   = `LEVEL ${level.id} · ${level.name.toUpperCase()}`;

    ['hs1','hs2','hs3'].forEach(id => $(id).classList.remove('earned'));

    this._maxBalls     = level.target.balls;
    this._ballsUsed    = 0;
    this._runsNeeded   = level.target.runs;
    this._currentStars = 0;
    this._runsScored   = 0;

    this._refreshScorebar();
    this._onLevelStart(level);
  }

  
  _refreshScorebar() {
    const used = this._ballsUsed;
    const need = Math.max(0, this._runsNeeded - this._runsScored);
    const overs = Math.floor(used / 6);
    const ball  = used % 6;

    $('sbScore').textContent = `${this._runsScored}/0`;
    $('sbOvers').textContent = `${overs}.${ball}`;

    if (used > 0) {
      const crr = Math.min(99.9, this._runsScored / (used / 6));
      $('sbCRR').textContent = crr.toFixed(1);
    } else {
      $('sbCRR').textContent = '—';
    }

    $('sbNeed').textContent = need;

    const ballsLeft = this._maxBalls - used;
    if (ballsLeft > 0 && need > 0) {
      const rrr = Math.min(99.9, need / (ballsLeft / 6));
      $('sbRRR').textContent = rrr.toFixed(1);
    } else {
      $('sbRRR').textContent = need === 0 ? '✓' : '—';
    }

    const row = $('sbBallsRow');
    if (!row) return;
    row.innerHTML = '';
    for (let i = 0; i < this._maxBalls; i++) {
      const dot = document.createElement('div');
      dot.className = 'sb-ball-dot';
      if (i < used)       dot.classList.add('used');
      if (i === used - 1) dot.classList.add('last-used');
      row.appendChild(dot);
    }
  }

  setBatTeam(team) {
    this._batTeam = team;
    const el    = $('sbTeamName');
    const strip = $('sbStrip');
    if (el)    el.textContent = team.short;
    if (strip) strip.style.background = '#' + team.primary.toString(16).padStart(6, '0');
  }

  showBallSpeed(speed, type) {
    $('bsbSpeed').textContent = speed;
    $('bsbType').textContent  = type;
    const pct = Math.max(8, Math.min(100, Math.round((speed - 70) / 90 * 100)));
    $('bsbBarFill').style.width = `${pct}%`;
    $('ballSpeedBox').classList.add('visible');
    clearTimeout(this._speedTimer);
    this._speedTimer = setTimeout(() => $('ballSpeedBox').classList.remove('visible'), 2400);
  }

  ballUsed() { this._ballsUsed++; this._refreshScorebar(); }

  addRuns(runs) { this._runsScored += runs; this._refreshScorebar(); }

  earnStar(n) {
    if (n > this._currentStars) {
      this._currentStars = n;
      for (let i = 1; i <= n; i++) {
        setTimeout(() => {
          const el = $(`hs${i}`);
          if (el) el.classList.add('earned');
        }, (i - 1) * 250);
      }
    }
  }

  
  showResult(type, label, sub = '') {
    const popup = $('resultPopup');
    const card  = popup.querySelector('.result-card');
    const text  = $('resultText');
    const subEl = $('resultSub');

    popup.className = '';
    card.className  = 'result-card';
    text.className  = 'result-text';
    const cls = type === 'six' ? 'result-six' : type === 'four' ? 'result-four' : type === 'out' ? 'result-out' : 'result-runs';
    popup.classList.add(cls);
    card.classList.add(cls);
    text.classList.add(cls);

    text.textContent  = label;
    subEl.textContent = sub;
    popup.style.display = 'flex';

    clearTimeout(this._resultTimer);
    this._resultTimer = setTimeout(() => { popup.style.display = 'none'; }, 1800);
  }

  
  showLevelComplete(levelName, stars, hasNext, levelStats = {}) {
    $('hud').style.display      = 'none';
    $('scorebar').style.display = 'none';

    const success = stars > 0;
    $('lcTitle').textContent = success ? 'VICTORY' : 'MATCH OVER';
    $('lcName').textContent  = levelName;

    
    const runs  = $('lcsRuns');
    const sixes = $('lcsSixes');
    const fours = $('lcsFours');
    if (runs)  runs.textContent  = levelStats.runs  ?? 0;
    if (sixes) sixes.textContent = levelStats.sixes ?? 0;
    if (fours) fours.textContent = levelStats.fours ?? 0;

    
    ['ls1','ls2','ls3'].forEach((id, i) => {
      const el = $(id);
      el.classList.remove('lit');
      if (i < stars) setTimeout(() => el.classList.add('lit'), 400 + i * 300);
    });

    
    const coins = stars * 10 + (levelStats.sixes ?? 0) * 5;
    const coinsEl = $('lcCoins');
    if (coinsEl) coinsEl.textContent = `+${coins} Coins`;

    
    const xpFill = $('lcXpFill');
    if (xpFill) {
      xpFill.style.width = '0%';
      setTimeout(() => { xpFill.style.width = Math.min(95, stars * 30 + 15) + '%'; }, 300);
    }

    $('lcNext').style.display = hasNext ? 'flex' : 'none';
    $('levelComplete').style.display = 'flex';

    
    if (success) this._spawnConfetti();
  }

  _spawnConfetti() {
    const container = $('lcConfetti');
    if (!container) return;
    container.innerHTML = '';
    const colors = ['#fdc003','#001b4d','#f74300','#ffffff','#fabd00'];
    for (let i = 0; i < 60; i++) {
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.left              = Math.random() * 100 + 'vw';
      el.style.backgroundColor   = colors[Math.floor(Math.random() * colors.length)];
      el.style.animationDuration  = (Math.random() * 3 + 2) + 's';
      el.style.animationDelay     = (Math.random() * 4) + 's';
      el.style.borderRadius       = Math.random() > 0.5 ? '50%' : '0';
      container.appendChild(el);
    }
  }

  _bindLevelComplete() {
    $('lcRetry').addEventListener('click', () => {
      $('levelComplete').style.display = 'none';
      if (this._currentLevel) this._startLevel(this._currentLevel);
      this._onRetry?.();
    });
    $('lcNext').addEventListener('click', () => {
      $('levelComplete').style.display = 'none';
      this._onNext?.();
    });
  }

  refreshSave(newSave) {
    this._save = newSave;
    const p = getActiveProfile();
    if (p) updateProfileSave(p.id, newSave);
    this._buildChapterSelect();
  }

  reloadProfileSave() {
    const p = getActiveProfile();
    this._save = p?.save ?? loadSave();
    this._buildChapterSelect();
  }

  get currentLevel() { return this._currentLevel; }
  get runsScored()   { return this._runsScored; }
}
