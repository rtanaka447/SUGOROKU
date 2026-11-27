// @ts-expect-error The vendored Three.js bundle does not include declaration files.
import * as THREE from './libs/three/build/three.module.js';

declare global {
  interface ImportMeta {
    readonly env: { readonly BASE_URL: string };
  }

  interface Window {
    THREE: typeof import('three');
    Ammo: unknown;
    currentEventType: string | null;
  }
}

window.THREE = THREE as unknown as typeof import('three');

function loadAmmoScript(): Promise<AmmoFactory> {
  return new Promise<AmmoFactory>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `${import.meta.env.BASE_URL}libs/ammo/ammo.wasm.js`;
    script.onload = () => {
      const factory = window.Ammo;
      if (typeof factory !== 'function') {
        reject(new Error('Ammo.js did not expose its factory'));
        return;
      }
      resolve(factory as AmmoFactory);
    };
    script.onerror = () => reject(new Error('Failed to load Ammo.js'));
    document.head.appendChild(script);
  });
}

async function startApp(): Promise<void> {
  const AmmoFactory = await loadAmmoScript();
  const AmmoLib = await AmmoFactory();
  window.Ammo = AmmoLib;

  const { startGameApp } = await import('./main.ts');
  await startGameApp();
}

startApp().catch((error) => {
  console.error('Failed to initialize the game:', error);
});
