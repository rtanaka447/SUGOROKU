const bgm = new Audio("sounds/bgm.wav");
bgm.loop = true;
bgm.volume = 0.4;

export function playBGM(): void {
  bgm.play();
}

export function fadeVolume(target: number): void {
  const start = bgm.volume;
  const diff = target - start;
  const steps = 30;
  const duration = 300;
  let count = 0;

  const interval = setInterval(() => {
    count++;
    bgm.volume = start + diff * (count / steps);

    if (count >= steps) clearInterval(interval);
  }, duration / steps);
}

const effect2xSound = new Audio("sounds/effect2x.mp3");

export function playEffect2xCutinSound(): void {
  effect2xSound.currentTime = 0;
  effect2xSound.play();
}
