// @ts-expect-error The vendored Three.js bundle does not include declaration files.
import * as THREE from './libs/three/build/three.module.js';

declare global {
  interface ImportMeta {
    readonly env: { readonly BASE_URL: string };
  }

  interface Window {
    THREE: any;
    Ammo: any;
  }
}

window.THREE = THREE;

function loadAmmoScript(): Promise<() => Promise<any>> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `${import.meta.env.BASE_URL}libs/ammo/ammo.wasm.js`;
    script.onload = () => resolve(window.Ammo as () => Promise<any>);
    script.onerror = () => reject(new Error('Failed to load Ammo.js'));
    document.head.appendChild(script);
  });
}

async function startApp(): Promise<void> {
  const AmmoFactory = await loadAmmoScript();
  const AmmoLib = await AmmoFactory();
  window.Ammo = AmmoLib;

  // @ts-expect-error Main application is still in the JavaScript migration batch.
  const { startGameApp } = await import('./main.js');
  await startGameApp();
}

startApp().catch((error) => {
  console.error('Failed to initialize the game:', error);
});
