import { backgroundMusic } from "./content-config.js";

const FADE_DURATION = 450;
const TARGET_VOLUME = 0.32;

export class BackgroundMusic {
  constructor() {
    this.audio = null;
    this.activeSource = null;
    this.loadingSource = null;
    this.desiredTrack = null;
    this.transition = null;
    this.revision = 0;
    this.fadeInterval = null;
    this.cancelFade = null;
    this.failedSource = null;
    this.warnedSources = new Set();
    this.onVisibilityChange = () => this.handleVisibility();
    document.addEventListener("visibilitychange", this.onVisibilityChange);
  }

  ensureAudio() {
    if (this.audio) return this.audio;

    const audio = new Audio();
    this.audio = audio;
    audio.loop = true;
    audio.preload = "none";
    audio.addEventListener("error", () => {
      const source = this.loadingSource || this.activeSource;
      if (source) this.warnUnavailable(source, audio.error);
    });
    return audio;
  }

  warnUnavailable(source, error) {
    if (this.warnedSources.has(source)) return;
    this.warnedSources.add(source);
    console.warn(
      `[Love Wrapped] Background track failed at ${source}; verify that the MP3 exists and the URL returns audio.`,
      this.errorDetails(error),
    );
  }

  warnPlaybackRejected(source, error) {
    console.warn(
      `[Love Wrapped] audio.play() was rejected for ${source}.`,
      this.errorDetails(error),
    );
  }

  errorDetails(error) {
    const mediaError = this.audio?.error;
    const mediaErrorCodes = {
      1: "MEDIA_ERR_ABORTED",
      2: "MEDIA_ERR_NETWORK",
      3: "MEDIA_ERR_DECODE",
      4: "MEDIA_ERR_SRC_NOT_SUPPORTED",
    };
    return {
      name: error?.name || null,
      message: error?.message || null,
      mediaErrorCode: mediaError?.code || null,
      mediaError: mediaErrorCodes[mediaError?.code] || null,
      mediaErrorMessage: mediaError?.message || null,
      source: this.loadingSource || this.activeSource || null,
      networkState: this.audio?.networkState ?? null,
      readyState: this.audio?.readyState ?? null,
    };
  }

  fadeTo(volume, duration = FADE_DURATION) {
    const audio = this.audio;
    if (!audio) return Promise.resolve();

    if (this.fadeInterval) clearInterval(this.fadeInterval);
    if (this.cancelFade) this.cancelFade();

    const startVolume = audio.volume;
    const startTime = performance.now();
    if (duration <= 0 || startVolume === volume) {
      audio.volume = volume;
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        if (this.fadeInterval) clearInterval(this.fadeInterval);
        this.fadeInterval = null;
        this.cancelFade = null;
        resolve();
      };
      this.cancelFade = finish;
      this.fadeInterval = setInterval(() => {
        const progress = Math.min(1, (performance.now() - startTime) / duration);
        audio.volume = startVolume + (volume - startVolume) * progress;
        if (progress === 1) finish();
      }, 16);
    });
  }

  releaseAudio(audio = this.audio) {
    if (!audio) return;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    audio.volume = 0;
    if (audio === this.audio) {
      this.activeSource = null;
      this.loadingSource = null;
    }
  }

  playChapter(chapterNumber) {
    const source = backgroundMusic[chapterNumber] || null;
    return this.requestTrack(chapterNumber, source);
  }

  stopAll({ immediate = false } = {}) {
    this.revision += 1;
    this.desiredTrack = { chapter: 7, source: null };
    if (immediate) {
      if (this.fadeInterval) clearInterval(this.fadeInterval);
      this.fadeInterval = null;
      if (this.cancelFade) this.cancelFade();
      this.releaseAudio();
    }
    return this.run();
  }

  requestTrack(chapter, source) {
    this.revision += 1;
    if (this.desiredTrack?.source !== source) this.failedSource = null;
    this.desiredTrack = { chapter, source };
    return this.run();
  }

  run() {
    if (!this.transition) {
      const revision = this.revision;
      const transition = this.runTransitions().finally(() => {
        if (this.transition === transition) this.transition = null;
        if (this.revision !== revision && !document.hidden) this.run();
      });
      this.transition = transition;
    }
    return this.transition;
  }

  async runTransitions() {
    while (this.desiredTrack) {
      const requested = this.desiredTrack;
      const audio = requested.source ? this.ensureAudio() : this.audio;

      if (document.hidden) {
        audio?.pause();
        return;
      }

      if (!requested.source) {
        if (this.activeSource) {
          await this.fadeTo(0);
          if (requested !== this.desiredTrack) continue;
          this.releaseAudio();
        }
        return;
      }

      if (requested.source === this.failedSource) return;

      if (requested.source === this.activeSource) {
        if (audio.paused) {
          try {
            await audio.play();
          } catch (error) {
            if (requested === this.desiredTrack) {
              this.failedSource = requested.source;
              this.warnPlaybackRejected(requested.source, error);
            }
          }
        }
        if (requested === this.desiredTrack && audio.volume < TARGET_VOLUME) {
          await this.fadeTo(TARGET_VOLUME);
        }
        return;
      }

      if (this.activeSource) {
        await this.fadeTo(0);
        this.releaseAudio();
        if (requested !== this.desiredTrack) continue;
      }

      if (requested !== this.desiredTrack || document.hidden) continue;

      this.loadingSource = requested.source;
      audio.src = requested.source;
      audio.preload = "auto";
      audio.volume = 0;
      audio.load();

      try {
        const playback = audio.play();
        await playback;
      } catch (error) {
        if (requested === this.desiredTrack) {
          this.failedSource = requested.source;
          this.warnPlaybackRejected(requested.source, error);
        }
        this.releaseAudio(audio);
        if (requested !== this.desiredTrack) continue;
        return;
      }

      if (requested !== this.desiredTrack || document.hidden) {
        this.releaseAudio(audio);
        continue;
      }

      this.activeSource = requested.source;
      this.loadingSource = null;
      await this.fadeTo(TARGET_VOLUME);
    }
  }

  handleVisibility() {
    if (document.hidden) {
      this.audio?.pause();
      return;
    }
    if (this.desiredTrack) {
      this.revision += 1;
      this.run();
    }
  }

  destroy() {
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
    if (this.fadeInterval) clearInterval(this.fadeInterval);
    this.fadeInterval = null;
    if (this.cancelFade) this.cancelFade();
    this.desiredTrack = null;
    this.releaseAudio();
    this.audio?.removeAttribute("src");
    this.audio = null;
  }
}
