export const SLOTS = {
  slip:          [  5, -14],
  gully:         [ 14, -10],
  point:         [ 30,   0],
  cover:         [ 24,  16],
  extraCover:    [ 18,  22],
  midOff:        [ 11,  26],
  straight:      [  2,  30],
  midOn:         [-11,  26],
  midWicket:     [-22,  16],
  squareLeg:     [-30,   0],
  fineleg:       [-15, -12],
  thirdMan:      [ 15, -14],
  longOff:       [ 16,  48],
  longOn:        [-16,  48],
  deepCover:     [ 36,  22],
  deepMidWicket: [-36,  22],
  deepPoint:     [ 38,   0],
  deepSquareLeg: [-38,   0],
  deepFineleg:   [-22, -20],
  deepThirdMan:  [ 22, -20],
};

export const CHAPTERS = [
  { id:1, name:'Local Grounds',   sub:'Begin your journey',      color:'#FF6B00' },
  { id:2, name:'IPL Rising',      sub:'Make your T20 mark',      color:'#9B59B6' },
  { id:3, name:'Champions League',sub:'Glory on the world stage', color:'#E74C3C' },
];

export const LEVELS = [
  
  {
    id:1, ch:1, name:'First Touch',
    brief:'Hit the ball straight for a single to begin!',
    target:{ runs:1, balls:3 },
    delivery:'full_toss', swingX:0,
    fielders:[],
    stars:['Score 1 run','Score a boundary','Hit a six!'],
  },
  {
    id:2, ch:1, name:'Straight Drive',
    brief:'Drive it straight down the ground for FOUR!',
    target:{ runs:4, balls:2 },
    delivery:'full_toss', swingX:0,
    fielders:['squareLeg','point'],
    stars:['Score 4 runs','Hit the straight region','Perfect straight drive'],
    zone:'straight', zoneLabel:'Hit straight down the ground!',
  },
  {
    id:3, ch:1, name:'Cover Drive',
    brief:'Thread the needle through the covers!',
    target:{ runs:4, balls:2 },
    delivery:'good_length', swingX:0.1,
    fielders:['midOn','straight','midOff'],
    stars:['Score 4 runs','Through the cover gap','Beat every fielder'],
    zone:'cover', zoneLabel:'Hit through the off side (cover region)!',
  },
  {
    id:4, ch:1, name:'Leg Flick',
    brief:'Flick it to the leg side!',
    target:{ runs:4, balls:2 },
    delivery:'full_toss', swingX:-0.2,
    fielders:['cover','midOff','point','gully'],
    stars:['Score 4 runs','Hit leg side','Find the boundary'],
    zone:'leg', zoneLabel:'Flick to the leg side!',
  },
  {
    id:5, ch:1, name:'Over The Top',
    brief:'Launch it! Hit for SIX!',
    target:{ runs:6, balls:1 },
    delivery:'full_toss', swingX:0,
    fielders:['midOff','midOn','cover','midWicket'],
    stars:['Score 6 runs','Clear all fielders','Maximum!'],
    zone:'loft', zoneLabel:'Loft the ball over the top!',
  },
  {
    id:6, ch:1, name:'Find The Gap',
    brief:'Navigate through the packed infield!',
    target:{ runs:4, balls:2 },
    delivery:'good_length', swingX:0.05,
    fielders:['midOff','straight','midOn','midWicket','cover'],
    stars:['Score 4 runs','Through the gap','Don\'t touch a fielder'],
  },
  {
    id:7, ch:1, name:'Square Cut',
    brief:'Cut it square past point for four!',
    target:{ runs:4, balls:2 },
    delivery:'short_ball', swingX:0.3,
    fielders:['gully','midOff','midOn','cover'],
    stars:['Score 4 runs','Cut through point','Beat gully clean'],
    zone:'cut', zoneLabel:'Cut it to the off side!',
  },
  {
    id:8, ch:1, name:'Last Ball Hero',
    brief:'Need 4 off the last ball — go for it!',
    target:{ runs:4, balls:1 },
    delivery:'good_length', swingX:0,
    fielders:['midOff','midOn','cover','midWicket','deepCover','deepMidWicket'],
    stars:['Score 4 runs','Boundary!','SIX!'],
  },
  {
    id:9, ch:1, name:'Survival',
    brief:'Tight field — just rotate the strike!',
    target:{ runs:3, balls:3 },
    delivery:'good_length', swingX:0,
    fielders:['midOff','midOn','cover','midWicket','point','squareLeg'],
    stars:['Score 3 runs','Score 6 runs','All boundaries'],
  },
  {
    id:10, ch:1, name:'Local Hero',
    brief:'Final test! Score 12 off 2 balls!',
    target:{ runs:12, balls:2 },
    delivery:'full_toss', swingX:0,
    fielders:['midOff','midOn','cover','midWicket','longOn','longOff'],
    stars:['Score 12 runs','Two boundaries','Two sixes!'],
  },

  
  {
    id:11, ch:2, name:'T20 Debut',
    brief:'Make your IPL debut count — hit for SIX!',
    target:{ runs:6, balls:1 },
    delivery:'full_toss', swingX:0,
    fielders:['midOff','midOn','cover','midWicket','longOn','longOff','deepCover'],
    stars:['Score 6 runs','Clear infield','Clear all fielders'],
  },
  {
    id:12, ch:2, name:'Powerplay',
    brief:'Powerplay! Attack early!',
    target:{ runs:8, balls:2 },
    delivery:'good_length', swingX:0.1,
    fielders:['midOff','midOn','cover','midWicket','slip'],
    stars:['Score 8 runs','Two boundaries','Two sixes'],
  },
  {
    id:13, ch:2, name:'Helicopter',
    brief:'Scoop the yorker over fine leg!',
    target:{ runs:6, balls:1 },
    delivery:'full_toss', swingX:-0.15,
    fielders:['midOn','midWicket','squareLeg','fineleg'],
    stars:['Score 6 to leg','Over fine leg','Maximum!'],
    zone:'helicopter', zoneLabel:'Leg side + loft (helicopter shot)!',
  },
  {
    id:14, ch:2, name:'Ramp Shot',
    brief:'Ramp it over third man!',
    target:{ runs:6, balls:1 },
    delivery:'short_ball', swingX:0.2,
    fielders:['midOff','midOn','cover','midWicket','squareLeg','point'],
    stars:['Score 6','Over third man','Maximum ramp!'],
    zone:'ramp', zoneLabel:'Ramp it backward + loft!',
  },
  {
    id:15, ch:2, name:'Death Overs',
    brief:'Death overs! Score 15 off 3 balls!',
    target:{ runs:15, balls:3 },
    delivery:'yorker', swingX:0,
    fielders:['midOff','midOn','cover','midWicket','longOn','longOff','deepCover','deepMidWicket'],
    stars:['Score 15 runs','Two sixes','Three maximums!'],
  },
  {
    id:16, ch:2, name:'Slog Sweep',
    brief:'Slog sweep the spinner to the leg side!',
    target:{ runs:4, balls:2 },
    delivery:'spin', swingX:-0.1,
    fielders:['midOff','midOn','cover','squareLeg','longOn','point'],
    stars:['Score 4 runs','Over midwicket','Six over midwicket'],
    zone:'leg', zoneLabel:'Sweep to the leg side!',
  },
  {
    id:17, ch:2, name:'Chase Master',
    brief:'Need 8 off the last 2 balls to win!',
    target:{ runs:8, balls:2 },
    delivery:'good_length', swingX:0.05,
    fielders:['midOff','midOn','cover','midWicket','longOn','longOff','deepPoint'],
    stars:['Score 8 runs','Score 10 runs','Score 12 runs'],
  },
  {
    id:18, ch:2, name:'Wide Yorker',
    brief:'Wide yorker — scoop it fine!',
    target:{ runs:4, balls:1 },
    delivery:'yorker', swingX:-0.35,
    fielders:['midOff','midOn','cover','midWicket','longOff','longOn'],
    stars:['Score 4 runs','Fine leg boundary','SIX!'],
  },
  {
    id:19, ch:2, name:'Super Over',
    brief:'Super Over — need 6 off last ball!',
    target:{ runs:6, balls:1 },
    delivery:'full_toss', swingX:0,
    fielders:['midOff','midOn','cover','midWicket','longOn','longOff','deepCover','deepMidWicket'],
    stars:['Score 6 runs','Clear all fielders','Maximum!'],
  },
  {
    id:20, ch:2, name:'IPL Star',
    brief:'Win the IPL — last ball, need 6!',
    target:{ runs:6, balls:1 },
    delivery:'yorker', swingX:0,
    fielders:['midOff','midOn','cover','midWicket','longOn','longOff','deepCover','deepMidWicket','deepPoint','deepSquareLeg'],
    stars:['Score 6 runs','Through the gap','Over everyone!'],
  },

  
  {
    id:21, ch:3, name:'World Stage',
    brief:'World Cup debut! Make it count.',
    target:{ runs:8, balls:2 },
    delivery:'good_length', swingX:0.1,
    fielders:['midOff','midOn','cover','midWicket','point','squareLeg','longOn','longOff'],
    stars:['Score 8 runs','Two boundaries','Two sixes'],
  },
  {
    id:22, ch:3, name:'Yorker Special',
    brief:'Master the ultimate yorker!',
    target:{ runs:6, balls:1 },
    delivery:'yorker', swingX:0,
    fielders:['midOff','midOn','cover','midWicket','longOn','longOff','deepCover','deepMidWicket','deepPoint'],
    stars:['Score 6 runs','Maximum!','Perfection!'],
  },
  {
    id:23, ch:3, name:'All Directions',
    brief:'Fielders everywhere — find the tiny gap!',
    target:{ runs:4, balls:2 },
    delivery:'good_length', swingX:0,
    fielders:['midOff','midOn','cover','midWicket','point','squareLeg','slip','gully','longOn','longOff'],
    stars:['Score 4 runs','Beat 5 fielders','Perfect placement'],
  },
  {
    id:24, ch:3, name:'Final Chase',
    brief:'World Cup final! Need 18 off 3 balls!',
    target:{ runs:18, balls:3 },
    delivery:'full_toss', swingX:0,
    fielders:['midOff','midOn','cover','midWicket','longOn','longOff','deepCover','deepMidWicket'],
    stars:['Score 18 runs','Two sixes','Three sixes!'],
  },
  {
    id:25, ch:3, name:'Run It!',
    brief:'6 balls, need 36. All sixes. Go!',
    target:{ runs:36, balls:6 },
    delivery:'full_toss', swingX:0,
    fielders:['midOff','midOn','cover','midWicket','longOn','longOff','deepCover','deepMidWicket','deepPoint','deepSquareLeg'],
    stars:['Score 36 runs','All boundaries','All sixes!'],
  },
];

export function isValidShot(zone, dx, dz, loft, power) {
  if (!zone) return true;
  switch (zone) {
    case 'straight':   return Math.abs(dx) < 0.45 && dz > 0.2;
    case 'cover':      return dx < -0.1 && dz > 0.1;          
    case 'leg':        return dx > 0.1;                        
    case 'loft':       return loft === true;                   
    case 'cut':        return dx < -0.2;                       
    case 'helicopter': return dx > 0.1 && loft === true;       
    case 'ramp':       return dz < -0.05 && loft === true;     
    default:           return true;
  }
}

export function getLevelsByChapter(ch) {
  return LEVELS.filter(l => l.ch === ch);
}

export function getLevelById(id) {
  return LEVELS.find(l => l.id === id) || LEVELS[0];
}

const SAVE_KEY = 'runit_save';

export function loadSave() {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch { return {}; }
}

export function saveLevelResult(levelId, stars) {
  const data = loadSave();
  const prev = data[levelId]?.stars ?? 0;
  data[levelId] = { stars: Math.max(prev, stars), unlocked: true };
  
  data[levelId + 1] = { ...(data[levelId + 1] || {}), unlocked: true };
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  return data;
}

export function isUnlocked(levelId, saveData) {
  if (levelId === 1) return true;
  return !!saveData[levelId]?.unlocked;
}
