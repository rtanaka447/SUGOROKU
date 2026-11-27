import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

class MockAudio {
  loop = false;
  volume = 1;
  currentTime = 0;
  play = vi.fn().mockResolvedValue(undefined);

  constructor(readonly src: string) {}
}

describe('background and effect audio', () => {
  let audio: typeof import('../../src/sounds/bgmManager');
  let instances: MockAudio[];

  beforeAll(async () => {
    instances = [];
    vi.stubGlobal('Audio', class extends MockAudio {
      constructor(src: string) {
        super(src);
        instances.push(this);
      }
    });
    audio = await import('../../src/sounds/bgmManager');
  });

  afterAll(() => {
    vi.unstubAllGlobals();
  });

  it('loops background music and starts at the configured volume', () => {
    expect(instances[0].src).toBe('sounds/bgm.wav');
    expect(instances[0].loop).toBe(true);
    expect(instances[0].volume).toBe(0.4);

    audio.playBGM();

    expect(instances[0].play).toHaveBeenCalledOnce();
  });

  it('fades background music to the requested volume', () => {
    vi.useFakeTimers();
    audio.fadeVolume(1);
    vi.advanceTimersByTime(300);

    expect(instances[0].volume).toBe(1);
    vi.useRealTimers();
  });

  it('rewinds the effect sound before playing it', () => {
    const effect = instances[1];
    effect.currentTime = 2;

    audio.playEffect2xCutinSound();

    expect(effect.currentTime).toBe(0);
    expect(effect.play).toHaveBeenCalledOnce();
  });
});
