import { soundtrackEnding, soundtrackTracks } from "./soundtrack-content.js";

const TARGET_VOLUME = 0.82;
const FADE_DURATION = 420;
const warnedAudioSources = new Set();

function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

function placeholderMarkup(track) {
  return `
    <div class="artwork-placeholder artwork-${track.id}" aria-label="Replaceable official artwork placeholder">
      <span class="artwork-placeholder-rank">LOVE WRAPPED / ${track.rank}</span>
      <span class="artwork-placeholder-title">${escapeHtml(track.artworkTitle || track.title)}</span>
      <span class="artwork-placeholder-note">OFFICIAL ARTWORK PLACEHOLDER</span>
    </div>
  `;
}

function artworkMarkup(track) {
  const image = track.artwork
    ? `<img class="soundtrack-art-image" src="${escapeHtml(track.artwork)}" alt="${escapeHtml(track.title)} official artwork">`
    : "";
  return `${placeholderMarkup(track)}${image}`;
}

function messageWords(text) {
  const words = text.split(/\s+/);
  return words
    .map(
      (word, index) =>
        `<span style="--word-index:${index}" aria-hidden="true">${escapeHtml(word)}${index < words.length - 1 ? " " : ""}</span>`,
    )
    .join("");
}

export class SoundtrackExperience {
  constructor() {
    this.audio = new Audio();
    this.audio.preload = "none";
    this.audio.volume = TARGET_VOLUME;
    this.activeTrackId = null;
    this.selectedTrackId = null;
    this.isOpen = false;
    this.isPlaying = false;
    this.playbackFailed = false;
    this.switchingTrack = false;
    this.playRevision = 0;
    this.volumeInterval = null;
    this.messageTimers = [];
    this.root = null;
    this.onKeydown = (event) => {
      if (event.key === "Escape" && this.isOpen) this.close();
    };
    this.onTimeUpdate = () => this.updateProgress();
    this.onMetadata = () => this.updateProgress();
    this.onPlaying = () => {
      this.isPlaying = true;
      this.syncPlaybackState();
      this.setStatus("Now playing");
    };
    this.onPause = () => {
      if (this.switchingTrack || this.playbackFailed) return;
      this.isPlaying = false;
      this.syncPlaybackState();
      if (this.isOpen && this.audio.currentSrc) this.setStatus("Paused");
    };
    this.onWaiting = () => {
      if (this.isOpen) this.setStatus("Loading track…");
    };
    this.onEnded = () => this.advanceAfterEnd();
    this.onError = () => this.handleAudioError();

    this.audioListenersBound = false;
  }

  bindAudioEvents() {
    if (this.audioListenersBound) return;
    this.audio.addEventListener("timeupdate", this.onTimeUpdate);
    this.audio.addEventListener("loadedmetadata", this.onMetadata);
    this.audio.addEventListener("durationchange", this.onMetadata);
    this.audio.addEventListener("playing", this.onPlaying);
    this.audio.addEventListener("pause", this.onPause);
    this.audio.addEventListener("waiting", this.onWaiting);
    this.audio.addEventListener("ended", this.onEnded);
    this.audio.addEventListener("error", this.onError);
    this.audioListenersBound = true;
  }

  unbindAudioEvents() {
    if (!this.audioListenersBound) return;
    this.audio.removeEventListener("timeupdate", this.onTimeUpdate);
    this.audio.removeEventListener("loadedmetadata", this.onMetadata);
    this.audio.removeEventListener("durationchange", this.onMetadata);
    this.audio.removeEventListener("playing", this.onPlaying);
    this.audio.removeEventListener("pause", this.onPause);
    this.audio.removeEventListener("waiting", this.onWaiting);
    this.audio.removeEventListener("ended", this.onEnded);
    this.audio.removeEventListener("error", this.onError);
    this.audioListenersBound = false;
  }

  mount() {
    if (this.root) return;
    const app = document.getElementById("app");
    this.root = document.createElement("div");
    this.root.className = "soundtrack-player";
    this.root.setAttribute("aria-label", "Our Soundtrack player");
    this.root.innerHTML = `
      <div class="soundtrack-player-inner">
        <header class="soundtrack-player-topbar">
          <button class="player-back-button" type="button" aria-label="Back to Our Soundtrack">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 18-6-6 6-6M9 12h11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span>OUR SOUNDTRACK</span>
          </button>
          <span class="player-top-label">A SIDE / OUR STORY</span>
        </header>
        <div class="soundtrack-player-main">
          <section class="vinyl-column" aria-label="Selected song player">
            <div class="vinyl-stage">
              <div class="vinyl-record" role="img" aria-label="Spinning vinyl record">
                <div class="vinyl-reflection"></div>
                <div class="vinyl-label">
                  <div class="vinyl-art"></div>
                  <span class="vinyl-spindle"></span>
                </div>
              </div>
            </div>
            <div class="player-track-info">
              <p class="player-identity"></p>
              <h1 class="player-song-title"></h1>
              <p class="player-artist"></p>
              <p class="player-caption"></p>
            </div>
            <div class="player-controls">
              <div class="player-buttons">
                <button class="player-control previous-control" type="button" aria-label="Previous song">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h2v14H6zm13 1v12L9 12z"/></svg>
                </button>
                <button class="player-control play-control" type="button" aria-label="Play">
                  <svg class="play-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
                  <svg class="pause-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>
                </button>
                <button class="player-control next-control" type="button" aria-label="Next song">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 5h2v14h-2zM5 6v12l10-6z"/></svg>
                </button>
              </div>
              <div class="player-progress">
                <span class="playback-current">0:00</span>
                <input class="playback-seek" type="range" min="0" max="1000" value="0" aria-label="Seek through song">
                <span class="playback-duration">0:00</span>
              </div>
              <p class="playback-status" role="status" aria-live="polite"></p>
            </div>
          </section>
          <section class="song-story" aria-label="Why this song">
            <p class="story-section-label">WHY THIS SONG?</p>
            <h2 class="story-heading"></h2>
            <p class="story-message"></p>
            <div class="story-memory"></div>
          </section>
        </div>
        <section class="soundtrack-ending" aria-labelledby="soundtrack-ending-heading" hidden>
          <p class="story-section-label">THE LAST TRACK</p>
          <h1 id="soundtrack-ending-heading">${escapeHtml(soundtrackEnding.heading)}</h1>
          <p class="ending-message">${escapeHtml(soundtrackEnding.message)}</p>
          <p class="ending-support">${escapeHtml(soundtrackEnding.support)}</p>
          <p class="ending-closing">${escapeHtml(soundtrackEnding.closing)}</p>
          <div class="ending-artworks" aria-label="All three songs">
            ${soundtrackTracks.map((track) => `<div class="ending-artwork" data-ending-art="${track.id}">${artworkMarkup(track)}</div>`).join("")}
          </div>
          <div class="ending-actions">
            <button class="ending-back-button" type="button">BACK TO OUR SOUNDTRACK</button>
            <button class="ending-home-button" type="button">RETURN TO HOMEPAGE</button>
          </div>
        </section>
      </div>
    `;
    app.append(this.root);

    this.vinyl = this.root.querySelector(".vinyl-record");
    this.vinylArt = this.root.querySelector(".vinyl-art");
    this.identity = this.root.querySelector(".player-identity");
    this.title = this.root.querySelector(".player-song-title");
    this.artist = this.root.querySelector(".player-artist");
    this.caption = this.root.querySelector(".player-caption");
    this.storyHeading = this.root.querySelector(".story-heading");
    this.storyMessage = this.root.querySelector(".story-message");
    this.storyMemory = this.root.querySelector(".story-memory");
    this.playButton = this.root.querySelector(".play-control");
    this.currentTime = this.root.querySelector(".playback-current");
    this.duration = this.root.querySelector(".playback-duration");
    this.seek = this.root.querySelector(".playback-seek");
    this.status = this.root.querySelector(".playback-status");
    this.playerMain = this.root.querySelector(".soundtrack-player-main");
    this.ending = this.root.querySelector(".soundtrack-ending");

    this.root
      .querySelector(".player-back-button")
      .addEventListener("click", () => this.close());
    this.playButton.addEventListener("click", () => this.togglePlayback());
    this.root
      .querySelector(".previous-control")
      .addEventListener("click", () => this.selectRelative(-1));
    this.root
      .querySelector(".next-control")
      .addEventListener("click", () => this.selectRelative(1));
    this.seek.addEventListener("input", () => this.seekToPosition());
    this.root
      .querySelector(".ending-back-button")
      .addEventListener("click", () => this.close());
    this.root
      .querySelector(".ending-home-button")
      .addEventListener("click", () => this.returnHome());
    this.root.querySelectorAll(".soundtrack-art-image").forEach((image) => {
      image.addEventListener(
        "error",
        () => {
          console.warn(
            `[Love Wrapped] Soundtrack artwork could not be loaded: ${image.src}`,
          );
          image.remove();
        },
        { once: true },
      );
    });
  }

  open(trackId) {
    const track = soundtrackTracks.find((item) => item.id === trackId);
    if (!track) return;
    this.mount();
    this.bindAudioEvents();
    this.root.querySelector(".soundtrack-player-topbar").hidden = false;
    this.playerMain.hidden = false;
    this.ending.hidden = true;
    this.setTrack(track, true);
    this.isOpen = true;
    document.addEventListener("keydown", this.onKeydown);
    this.root.classList.add("is-open");
    document.documentElement.classList.add("soundtrack-player-open");
    document.body.classList.add("soundtrack-player-open");
    this.playMemoryVideo();
    requestAnimationFrame(() => this.root?.classList.add("is-visible"));
  }

  setTrack(track, startPlayback) {
    this.clearVolumeFade();
    this.clearMessageTimers();
    this.activeTrackId = track.id;
    this.selectedTrackId = track.id;
    this.playbackFailed = false;
    this.playRevision += 1;
    const revision = this.playRevision;
    const sourceChanged =
      !this.audio.currentSrc || !this.audio.currentSrc.endsWith(track.audio);

    this.root.querySelector(".vinyl-label").classList.remove("artwork-loaded");
    this.vinylArt.innerHTML = artworkMarkup(track);
    this.bindArtworkImage(this.vinylArt);
    this.identity.textContent = track.identity;
    this.title.textContent = track.title;
    this.artist.textContent = track.artist;
    this.caption.textContent = track.caption;
    this.storyHeading.textContent = track.storyHeading;
    this.storyMessage.setAttribute("aria-label", track.message);
    this.storyMessage.innerHTML = messageWords(track.message);
    this.revealMessage();
    this.renderMemory(track);
    this.root.querySelectorAll(".ending-artwork").forEach((element) => {
      const endingTrack = soundtrackTracks.find(
        (item) => item.id === element.dataset.endingArt,
      );
      element.innerHTML = artworkMarkup(endingTrack);
      this.bindArtworkImage(element);
    });
    this.currentTime.textContent = "0:00";
    this.duration.textContent = "0:00";
    this.seek.value = "0";
    this.root.querySelector(".previous-control").disabled =
      soundtrackTracks.indexOf(track) === 0;
    this.root.querySelector(".next-control").disabled =
      soundtrackTracks.indexOf(track) === soundtrackTracks.length - 1;
    this.setStatus("Starting track…");

    if (sourceChanged) {
      this.switchingTrack = true;
      this.audio.pause();
      this.audio.volume = 0;
      this.audio.src = track.audio;
      this.audio.load();
      this.switchingTrack = false;
    }

    this.root.classList.remove("is-final");
    this.syncPlaybackState();
    if (startPlayback) this.playCurrentTrack(revision, sourceChanged);
    if (this.isOpen) this.playMemoryVideo();
  }

  playCurrentTrack(revision, sourceChanged) {
    const shouldFadeIn = sourceChanged || this.audio.volume < TARGET_VOLUME;
    if (shouldFadeIn) this.audio.volume = 0;
    let playback;
    try {
      playback = this.audio.play();
    } catch (error) {
      this.handlePlaybackFailure(error, revision);
      return;
    }
    if (!playback || typeof playback.then !== "function") {
      this.isPlaying = true;
      this.syncPlaybackState();
      if (shouldFadeIn) this.fadeVolumeIn(revision);
      return;
    }
    playback
      .then(() => {
        if (revision !== this.playRevision || !this.isOpen) return;
        this.isPlaying = true;
        this.syncPlaybackState();
        if (shouldFadeIn) this.fadeVolumeIn(revision);
        this.setStatus("Now playing");
      })
      .catch((error) => this.handlePlaybackFailure(error, revision));
  }

  handlePlaybackFailure(error, revision) {
    if (revision !== this.playRevision || error?.name === "AbortError") return;
    this.playbackFailed = true;
    this.isPlaying = false;
    this.audio.pause();
    this.syncPlaybackState();
    const track = soundtrackTracks.find(
      (item) => item.id === this.activeTrackId,
    );
    const message =
      error?.name === "NotAllowedError"
        ? "Playback was blocked by the browser. Tap play to try again."
        : `Audio unavailable. Check that ${track?.audio.replace(/^\//, "")} exists and is a playable MP3.`;
    this.setStatus(message);
    this.warnAudioFailure(track, error);
  }

  warnAudioFailure(track, error) {
    if (!track || warnedAudioSources.has(track.audio)) return;
    warnedAudioSources.add(track.audio);
    console.warn(
      `[Love Wrapped] Soundtrack playback failed for ${track.audio}. Verify the MP3 exists and is playable.`,
      {
        name: error?.name || null,
        message: error?.message || null,
        mediaErrorCode: this.audio.error?.code || null,
        networkState: this.audio.networkState,
        readyState: this.audio.readyState,
      },
    );
  }

  handleAudioError() {
    const track = soundtrackTracks.find(
      (item) => item.id === this.activeTrackId,
    );
    if (!track || !this.isOpen) return;
    this.playbackFailed = true;
    this.isPlaying = false;
    this.syncPlaybackState();
    this.setStatus(
      `Audio unavailable. Check that ${track.audio.replace(/^\//, "")} exists and is a playable MP3.`,
    );
    this.warnAudioFailure(track, this.audio.error);
  }

  fadeVolumeIn(revision) {
    this.clearVolumeFade();
    const started = performance.now();
    this.volumeInterval = setInterval(() => {
      if (revision !== this.playRevision || !this.isOpen || this.audio.paused) {
        this.clearVolumeFade();
        return;
      }
      const progress = Math.min(
        1,
        (performance.now() - started) / FADE_DURATION,
      );
      this.audio.volume = TARGET_VOLUME * progress;
      if (progress === 1) this.clearVolumeFade();
    }, 16);
  }

  clearVolumeFade() {
    if (this.volumeInterval) clearInterval(this.volumeInterval);
    this.volumeInterval = null;
  }

  revealMessage() {
    const words = [...this.storyMessage.children];
    words.forEach((word, index) => {
      const timer = setTimeout(
        () => word.classList.add("is-revealed"),
        index * 36,
      );
      this.messageTimers.push(timer);
    });
  }

  clearMessageTimers() {
    this.messageTimers.forEach((timer) => clearTimeout(timer));
    this.messageTimers = [];
  }

  renderMemory(track) {
    this.releaseMemoryVideo();
    if (track.memoryVideo) {
      const figure = document.createElement("figure");
      figure.className = "story-memory-video";
      const video = document.createElement("video");
      video.src = track.memoryVideo;
      video.autoplay = true;
      video.setAttribute("autoplay", "");
      video.muted = true;
      video.setAttribute("muted", "");
      video.loop = true;
      video.setAttribute("loop", "");
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.preload = "auto";
      video.setAttribute("preload", "auto");
      video.controls = false;
      video.setAttribute("aria-label", "Personal memory video");
      video.addEventListener("canplay", () => {
        if (this.storyMemory.querySelector("video") === video) {
          this.playMemoryVideo();
        }
      }, { once: true });
      figure.append(video);
      if (track.memoryCaption) {
        const caption = document.createElement("figcaption");
        caption.textContent = track.memoryCaption;
        figure.append(caption);
      }
      const status = document.createElement("p");
      status.className = "story-memory-video-error";
      status.setAttribute("role", "status");
      status.hidden = true;
      figure.append(status);
      this.storyMemory.replaceChildren(figure);
      video.addEventListener("error", () => {
        if (!video.isConnected) return;
        const error = video.error;
        console.warn(
          `[Love Wrapped] Personal memory video failed to load: ${video.currentSrc || video.src}`,
          {
            mediaErrorCode: error?.code || null,
            mediaErrorMessage: error?.message || null,
            networkState: video.networkState,
            readyState: video.readyState,
          },
        );
        status.textContent = "This memory video could not be loaded.";
        status.hidden = false;
      }, { once: true });
    } else if (track.memoryImage) {
      this.storyMemory.innerHTML = `<figure class="story-memory-photo"><img src="${escapeHtml(track.memoryImage)}" alt="${escapeHtml(track.memoryCaption || "A shared memory")}"><figcaption>${escapeHtml(track.memoryCaption)}</figcaption></figure>`;
    } else {
      this.storyMemory.innerHTML = `<div class="story-memory-placeholder"><span>OPTIONAL MEMORY PHOTO</span><small>Add a real shared photo in soundtrack-content.js</small></div>`;
    }
  }

  async playMemoryVideo() {
    const video = this.storyMemory?.querySelector("video");
    if (!this.isOpen || !video || video.dataset.playAttempted) return;
    if (video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) return;
    video.dataset.playAttempted = "true";
    if (!video.paused) return;
    try {
      await video.play();
    } catch (error) {
      if (
        !video.isConnected ||
        this.storyMemory.querySelector("video") !== video ||
        !this.isOpen ||
        error?.name === "AbortError"
      ) {
        return;
      }
      const status = this.storyMemory.querySelector(".story-memory-video-error");
      status.textContent = "This memory video could not start automatically.";
      status.hidden = false;
      console.warn("[Love Wrapped] Personal memory video autoplay was blocked.", error);
    }
  }

  releaseMemoryVideo() {
    const video = this.storyMemory?.querySelector("video");
    if (!video) return;
    video.pause();
    video.remove();
    video.removeAttribute("src");
    video.load();
  }

  bindArtworkImage(container) {
    const image = container.querySelector(".soundtrack-art-image");
    if (!image) return;
    image.addEventListener(
      "load",
      () => {
        container.classList.add("artwork-loaded");
      },
      { once: true },
    );
    image.addEventListener(
      "error",
      () => {
        console.warn(
          `[Love Wrapped] Soundtrack artwork could not be loaded: ${image.src}`,
        );
        image.remove();
      },
      { once: true },
    );
  }

  syncPlaybackState() {
    if (!this.root) return;
    this.root.classList.toggle(
      "is-playing",
      this.isPlaying && !this.audio.paused,
    );
    this.playButton?.setAttribute(
      "aria-label",
      this.isPlaying && !this.audio.paused ? "Pause" : "Play",
    );
  }

  setStatus(message) {
    if (this.status) this.status.textContent = message;
  }

  updateProgress() {
    if (!this.currentTime || !this.duration || !this.seek) return;
    const duration = this.audio.duration;
    const position = this.audio.currentTime || 0;
    this.currentTime.textContent = formatTime(position);
    this.duration.textContent = formatTime(duration);
    this.seek.value =
      Number.isFinite(duration) && duration > 0
        ? String(Math.round((position / duration) * 1000))
        : "0";
  }

  seekToPosition() {
    const duration = this.audio.duration;
    if (Number.isFinite(duration) && duration > 0) {
      this.audio.currentTime = (Number(this.seek.value) / 1000) * duration;
      this.updateProgress();
    }
  }

  togglePlayback() {
    if (!this.activeTrackId) return;
    if (this.audio.paused) {
      this.playbackFailed = false;
      this.playRevision += 1;
      this.playCurrentTrack(this.playRevision, false);
      this.setStatus("Loading track…");
      return;
    }
    this.audio.pause();
    this.isPlaying = false;
    this.syncPlaybackState();
    this.setStatus("Paused");
  }

  selectRelative(direction) {
    const index = soundtrackTracks.findIndex(
      (track) => track.id === this.activeTrackId,
    );
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= soundtrackTracks.length) return;
    this.setTrack(soundtrackTracks[nextIndex], true);
  }

  advanceAfterEnd() {
    const index = soundtrackTracks.findIndex(
      (track) => track.id === this.activeTrackId,
    );
    if (index >= 0 && index < soundtrackTracks.length - 1) {
      this.setTrack(soundtrackTracks[index + 1], true);
      return;
    }
    this.isPlaying = false;
    this.syncPlaybackState();
    this.clearVolumeFade();
    this.audio.currentTime = 0;
    this.updateProgress();
    this.playerMain.hidden = true;
    this.ending.hidden = false;
    this.root.querySelector(".soundtrack-player-topbar").hidden = false;
    this.root.classList.add("is-final");
    this.root.querySelector(".player-back-button span").textContent =
      "OUR SOUNDTRACK";
  }

  close({ scrollToCollection = true } = {}) {
    document.documentElement.classList.remove("soundtrack-player-open");
    document.body.classList.remove("soundtrack-player-open");
    if (!this.root || !this.isOpen) return;
    this.isOpen = false;
    this.playRevision += 1;
    this.releaseMemoryVideo();
    this.audio.pause();
    this.clearVolumeFade();
    this.clearMessageTimers();
    this.isPlaying = false;
    this.syncPlaybackState();
    this.unbindAudioEvents();
    document.removeEventListener("keydown", this.onKeydown);
    this.root.classList.remove("is-visible");
    setTimeout(() => {
      if (!this.isOpen) this.root?.classList.remove("is-open", "is-final");
    }, 360);
    if (scrollToCollection) {
      document
        .getElementById("our-soundtrack")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    document
      .querySelector(`[data-soundtrack="${this.selectedTrackId}"]`)
      ?.focus({ preventScroll: true });
  }

  returnHome() {
    this.close({ scrollToCollection: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  destroy() {
    this.close({ scrollToCollection: false });
    this.clearVolumeFade();
    this.clearMessageTimers();
    this.audio.pause();
    this.audio.removeAttribute("src");
    this.audio.load();
    this.unbindAudioEvents();
    document.removeEventListener("keydown", this.onKeydown);
    this.root?.remove();
    this.root = null;
  }
}
