# 🏏 IPL Cricket Hero

A browser-based 3D IPL cricket game built with Three.js. Draw your shot on screen, beat the fielders, and chase the target across 25 levels.

---

## 🎮 How to Play

1. Create a player profile on first launch
2. Pick a level from the map
3. When the ball is bowled — **draw a stroke** on screen to hit
4. Some levels require a **specific shot** (Cover Drive, Leg Flick, Ramp Shot etc.) — check the brief card before playing
5. Score the target runs within the ball limit to win

---

## ✨ Features

- **25 levels** across 3 chapters — Local Grounds → IPL Rising → Champions League
- **Real IPL teams** — MI, CSK, RCB, KKR, SRH, DC, PBKS, RR with real logos
- **Shot validation** — each level locks you to a specific shot direction
- **Bowled out** — ball hits the stumps = BOWLED!
- **Multi-player profiles** — separate progress and career stats per player
- **Live broadcast scorebar** — CRR, required rate, ball dots
- **Ball speed gun** — shows km/h and delivery type
- **Wagon wheel** — tracks every shot direction on a 2D field map
- **Swing & spin physics** — ball moves laterally before and after bounce
- **Combo streaks** — boundary streaks shown in result popup
- **Stadium background** — IPL floodlit stadium scene

---

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for production

```bash
npm run build
```

---

## 🗂️ Project Structure

```
src/
├── main.js           Entry point — renderer, scene, camera setup
├── Game.js           Game loop, level lifecycle, all ball outcomes
├── Ball.js           Ball physics, swing, spin, stump detection
├── Characters.js     Batsman, bowler, umpire, fielder 3D meshes
├── Field.js          Pitch, outfield, stadium, crowd, floodlights
├── Fielders.js       Fielder placement, catch and stop detection
├── Levels.js         Level definitions + shot zone validation
├── UI.js             All screens — menu, HUD, scorebar, results
├── ProfileScreen.js  Player profile select and create UI
├── Profiles.js       localStorage profile and stats management
├── Drawing.js        Touch/mouse stroke input
├── Sound.js          Web Audio procedural sounds + shot classifier
├── Effects.js        Particles, score popups, slow-mo, camera shake
└── WagonWheel.js     Canvas wagon wheel shot tracker

public/
└── assets/
    ├── stadium.png   IPL stadium background
    └── logos/        IPL team logo images
```

---

## 🛠️ Tech Stack

| | |
|---|---|
| 3D Engine | [Three.js](https://threejs.org/) r160 |
| Bundler | [Vite](https://vitejs.dev/) 5 |
| Audio | Web Audio API (procedural) |
| Storage | localStorage |
| Language | Vanilla JavaScript (ES Modules) |

---

## 📱 Controls

| Action | How |
|---|---|
| Hit the ball | Draw a stroke on screen toward where you want to hit |
| Loft the ball | Draw upward / flick the stroke up |
| Mute sound | 🔊 button top-right during gameplay |
| Wagon wheel | 🎯 button top-right during gameplay |
| Switch player | Tap your name badge on the main menu |
