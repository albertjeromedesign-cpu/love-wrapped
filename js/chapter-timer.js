import { timerDurations } from "./content-config.js";

export class ChapterTimer {
  constructor(onProgress) {
    this.frame = null;
    this.onProgress = onProgress;
  }

  stop() {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = null;
  }

  start(chapterNumber, durationOverride) {
    this.stop();
    const duration = durationOverride || timerDurations[chapterNumber];
    if (!duration) return;

    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      this.onProgress(progress);
      if (progress < 1) {
        this.frame = requestAnimationFrame(tick);
      }
    };
    this.frame = requestAnimationFrame(tick);
  }
}
