const PROFILES_KEY = 'runit_profiles';
const ACTIVE_KEY   = 'runit_active_profile';

const AVATARS = ['🏏','🦁','🐯','🔥','⚡','🌟','👑','🎯','🏆','💎','🦅','🐉'];

export function loadProfiles() {
  try { return JSON.parse(localStorage.getItem(PROFILES_KEY)) || []; }
  catch { return []; }
}

export function saveProfiles(profiles) {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
}

export function getActiveProfile() {
  const id       = localStorage.getItem(ACTIVE_KEY);
  const profiles = loadProfiles();
  return profiles.find(p => p.id === id) || profiles[0] || null;
}

export function setActiveProfile(id) {
  localStorage.setItem(ACTIVE_KEY, id);
}

export function isNameTaken(name) {
  const profiles = loadProfiles();
  const lower    = name.trim().toLowerCase();
  return profiles.some(p => p.name.toLowerCase() === lower);
}

export function createProfile(name, avatar) {
  const profiles = loadProfiles();
  const id       = `p_${Date.now()}`;
  const profile  = {
    id,
    name:        name.trim().slice(0, 14),
    avatar,
    created:     Date.now(),
    save:        {},          
    stats: {
      matchesPlayed: 0,
      totalRuns:     0,
      sixes:         0,
      fours:         0,
      highScore:     0,
      perfectShots:  0,
      levelsComplete:0,
    },
  };
  profiles.push(profile);
  saveProfiles(profiles);
  setActiveProfile(id);
  return profile;
}

export function deleteProfile(id) {
  const profiles = loadProfiles().filter(p => p.id !== id);
  saveProfiles(profiles);
  if (getActiveProfile()?.id === id) {
    setActiveProfile(profiles[0]?.id || null);
  }
}

export function updateProfileStats(id, delta) {
  const profiles = loadProfiles();
  const p = profiles.find(p => p.id === id);
  if (!p) return;
  Object.entries(delta).forEach(([k, v]) => {
    if (k === 'highScore') {
      p.stats.highScore = Math.max(p.stats.highScore, v);
    } else if (k in p.stats) {
      p.stats[k] += v;
    }
  });
  saveProfiles(profiles);
}

export function updateProfileSave(id, save) {
  const profiles = loadProfiles();
  const p = profiles.find(p => p.id === id);
  if (!p) return;
  p.save = save;
  saveProfiles(profiles);
}

export { AVATARS };
