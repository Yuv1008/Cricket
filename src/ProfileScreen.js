import { loadProfiles, createProfile, isNameTaken, setActiveProfile, deleteProfile, getActiveProfile, AVATARS } from './Profiles.js';

const $ = id => document.getElementById(id);

export class ProfileScreen {
  constructor(onProfileSelected) {
    this._onReady          = onProfileSelected;
    this._selectedAvatar   = AVATARS[0];
    this._bind();
    this._checkAutoShow();
  }

  _checkAutoShow() {
    const profiles = loadProfiles();
    if (profiles.length === 0) {
      
      this._refreshList();
      this._showCreate();
    } else {
      this._refreshList();
    }
  }

  show() {
    $('profileScreen').style.display = 'flex';
    this._refreshList();
    $('psCreateForm').style.display    = 'none';
    $('psPlayerList').style.display    = '';
    $('psNewBtn').style.display        = '';
  }

  hide() { $('profileScreen').style.display = 'none'; }

  _refreshList() {
    const profiles = loadProfiles();
    const list = $('psPlayerList');
    if (!list) return;

    list.innerHTML = '';

    if (profiles.length === 0) {
      list.innerHTML = '<div class="ps-empty">No players yet. Create your first profile!</div>';
      return;
    }

    const active = getActiveProfile();
    profiles.forEach(p => {
      const card = document.createElement('div');
      card.className = 'ps-player-card';
      if (active?.id === p.id) card.style.borderColor = 'rgba(255,107,0,0.45)';
      const s = p.stats;
      card.innerHTML = `
        <div class="ps-card-avatar">${p.avatar}</div>
        <div class="ps-card-info">
          <div class="ps-card-name">${p.name}</div>
          <div class="ps-card-stats">
            <span>🏏 ${s.totalRuns}R</span>
            <span>💥 ${s.sixes}×6</span>
            <span>🎯 ${s.levelsComplete} lvls</span>
            <span>🏆 ${s.highScore} HS</span>
          </div>
        </div>
        <button class="ps-play-btn" data-id="${p.id}">PLAY</button>
        <button class="ps-del-btn" data-id="${p.id}" title="Delete player">×</button>
      `;
      list.appendChild(card);
    });

    list.querySelectorAll('.ps-play-btn').forEach(btn => {
      btn.addEventListener('click', () => this._selectProfile(btn.dataset.id));
    });

    list.querySelectorAll('.ps-del-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const profiles2 = loadProfiles();
        const target    = profiles2.find(p => p.id === btn.dataset.id);
        if (!target) return;
        if (!confirm(`Delete "${target.name}"? All progress will be lost.`)) return;
        deleteProfile(btn.dataset.id);
        this._refreshList();
      });
    });
  }

  _selectProfile(id) {
    setActiveProfile(id);
    this.hide();
    this._updateMenuBadge();
    this._onReady();
  }

  _showCreate() {
    $('psPlayerList').style.display = 'none';
    $('psNewBtn').style.display     = 'none';
    $('psCreateForm').style.display = 'flex';
    const input = $('psNameInput');
    if (input) { input.value = ''; setTimeout(() => input.focus(), 60); }
    this._selectedAvatar = AVATARS[0];
    this._buildAvatarGrid();
  }

  _buildAvatarGrid() {
    const grid = $('psAvatarGrid');
    if (!grid) return;
    grid.innerHTML = '';
    AVATARS.forEach(av => {
      const btn = document.createElement('button');
      btn.className   = 'ps-avatar-opt' + (av === this._selectedAvatar ? ' selected' : '');
      btn.textContent = av;
      btn.addEventListener('click', () => {
        this._selectedAvatar = av;
        grid.querySelectorAll('.ps-avatar-opt').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
      grid.appendChild(btn);
    });
  }

  _confirmCreate() {
    const input = $('psNameInput');
    const name  = (input?.value ?? '').trim();
    if (!name) { input?.focus(); return; }

    if (isNameTaken(name)) {
      this._showNameError(`"${name}" is already taken`);
      input?.select();
      return;
    }

    this._clearNameError();
    createProfile(name, this._selectedAvatar);
    const active = getActiveProfile();
    if (active) {
      this.hide();
      this._updateMenuBadge();
      this._onReady();
    }
  }

  _showNameError(msg) {
    let err = $('psNameError');
    if (!err) {
      err = document.createElement('div');
      err.id        = 'psNameError';
      err.style.cssText = 'color:#ff4444;font-size:0.75rem;letter-spacing:0.05em;margin-top:-10px;margin-bottom:10px;align-self:flex-start;';
      $('psNameInput')?.insertAdjacentElement('afterend', err);
    }
    err.textContent = msg;
  }

  _clearNameError() {
    const err = $('psNameError');
    if (err) err.remove();
  }

  _cancelCreate() {
    const profiles = loadProfiles();
    if (profiles.length === 0) return; 
    $('psCreateForm').style.display = 'none';
    $('psPlayerList').style.display = '';
    $('psNewBtn').style.display     = '';
  }

  _updateMenuBadge() {
    const p = getActiveProfile();
    if (!p) return;
    const avatar = $('pbAvatar');
    const name   = $('pbName');
    if (avatar) avatar.textContent = p.avatar;
    if (name)   name.textContent   = p.name.toUpperCase();
  }

  _bind() {
    $('psNewBtn')?.addEventListener('click', () => this._showCreate());
    $('psCreateConfirm')?.addEventListener('click', () => this._confirmCreate());
    $('psCreateCancel')?.addEventListener('click', () => this._cancelCreate());
    $('psNameInput')?.addEventListener('keydown', e => { if (e.key === 'Enter') this._confirmCreate(); });
    $('psNameInput')?.addEventListener('input', () => this._clearNameError());

    
    $('profileBadge')?.addEventListener('click', () => {
      $('mainMenu').style.display = 'none';
      this.show();
    });
  }
}
