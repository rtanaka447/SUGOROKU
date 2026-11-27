import * as THREE from './libs/three/build/three.module.js';

window.THREE = THREE;

function loadAmmoScript() {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `${import.meta.env.BASE_URL}libs/ammo/ammo.wasm.js`;
    script.onload = () => resolve(window.Ammo);
    script.onerror = () => reject(new Error('Failed to load Ammo.js'));
    document.head.appendChild(script);
  });
}

async function startApp() {
  const AmmoFactory = await loadAmmoScript();
  const AmmoLib = await AmmoFactory();
  window.Ammo = AmmoLib;

  const { startGameApp } = await import('./main.js');
  await startGameApp();
}

startApp().catch((error) => {
  console.error('Failed to initialize the game:', error);
});
