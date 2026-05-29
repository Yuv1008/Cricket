import * as THREE from 'three';
import { EffectComposer }  from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass }      from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass }      from 'three/addons/postprocessing/OutputPass.js';
import { Game } from './Game.js';
import { ProfileScreen } from './ProfileScreen.js';
import { preloadCharacterTextures } from './Characters.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled   = true;
renderer.shadowMap.type      = THREE.PCFSoftShadowMap;
renderer.toneMapping         = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.4;   
renderer.outputColorSpace    = THREE.SRGBColorSpace;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x050818, 0.004);

new THREE.TextureLoader().load('/assets/stadium.png', tex => {
  tex.colorSpace = THREE.SRGBColorSpace;
  scene.background = tex;
});

const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 600);

camera.position.set(0, 52, -58);
camera.lookAt(0, 0, 18);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.55, 
  0.35, 
  0.90  
));
composer.addPass(new OutputPass());

await preloadCharacterTextures();

const game = new Game(renderer, scene, camera);

new ProfileScreen(() => {
  
  document.getElementById('mainMenu').style.display = 'flex';
  game.ui.reloadProfileSave();
});

window.addEventListener('resize', () => {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
});

let last = performance.now();
(function loop() {
  requestAnimationFrame(loop);
  const now = performance.now();
  const dt  = Math.min((now - last) / 1000, 0.05);
  last = now;
  game.update(dt);
  composer.render();
})();
