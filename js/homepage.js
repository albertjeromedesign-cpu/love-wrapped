import { formatCountdown, pad } from "./countdown.js";
import { soundtrackTracks } from "./soundtrack-content.js";

const devPreviewEnabled = import.meta.env.VITE_ENABLE_DEV_PREVIEW === "true";

const events = [
  { id: "monthsarry", title: "Monthsary", artworkTitle: "MONTHSARY", lockedName: "Monthsary", date: "December 22, 2026", displayDate: "DEC 22, 2026", datetime: "2026-12-22", recurrence: "EVERY 22ND", timestamp: "2026-12-22T00:00:00+08:00", art: "monthsarry" },
  { id: "christmas", title: "Christmas", artworkTitle: "CHRISTMAS", lockedName: "Christmas", date: "December 25, 2026", displayDate: "DEC 25, 2026", datetime: "2026-12-25", timestamp: "2026-12-25T00:00:00+08:00", art: "christmas" },
  { id: "newyear", title: "New Year", artworkTitle: "NEW YEAR", lockedName: "New Year", date: "January 01, 2027", displayDate: "JAN 01, 2027", datetime: "2027-01-01", timestamp: "2027-01-01T00:00:00+08:00", art: "newyear" },
];

const countdownUnits = [
  { key: "days", label: "DAY" },
  { key: "hours", label: "HOUR" },
  { key: "minutes", label: "MIN" },
  { key: "seconds", label: "SEC" },
];

function lockIcon() {
  return `<svg class="lock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
    <rect x="5" y="10" width="14" height="11" rx="2"></rect><path d="M8 10V7a4 4 0 0 1 8 0v3"></path>
  </svg>`;
}

function unlockIcon() {
  return `<svg class="unlock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <path d="M7 10V7a4 4 0 0 1 7.7-1.6M5 10h14v11H5zM9 15l2 2 4-4"></path>
  </svg>`;
}

function coverArt(event) {
  const heart = event.art === "monthsarry"
    ? `<svg class="heart-shape" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="monthsary-heart-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ff9ec7"></stop>
            <stop offset="50%" stop-color="#d86ce6"></stop>
            <stop offset="100%" stop-color="#6b3fa0"></stop>
          </linearGradient>
        </defs>
        <path d="M50 90C43 84 8 61 5 40 2 23 14 9 30 9c9 0 17 5 20 14 3-9 11-14 20-14 16 0 28 14 25 31-3 21-38 44-45 50Z" fill="url(#monthsary-heart-gradient)"></path>
      </svg>`
    : "";
  return `<div class="cover-art ${event.art}-art">${heart}<span class="cover-title">${event.artworkTitle}</span></div>`;
}

export function renderHomepage(onMonthsarryOpen, onSoundtrackOpen) {
  const app = document.getElementById("app");
  if (app._countdownInterval) clearInterval(app._countdownInterval);
  app.innerHTML = `
    <main class="homepage">
      <header class="home-header" aria-label="Love Wrapped">
        <div class="home-brand">LOVE WRAPPED</div>
        <p class="home-credit">MADE WITH LOVE BY ALBERT</p>
      </header>
      <section class="recipient-intro" aria-labelledby="recipient-name">
        <p class="recipient-eyebrow">MADE FOR</p>
        <h1 id="recipient-name">Charisse Jayvelyn</h1>
        <p class="recipient-copy">A little world made just for you.</p>
      </section>
      <section class="wrapped-section" aria-labelledby="wrapped-heading">
        <header class="wrapped-section-heading">
          <h2 id="wrapped-heading">OUR WRAPPED</h2>
          <span class="wrapped-season">2026 / 2027</span>
        </header>
        <div class="album-grid" aria-label="Event choices">
          ${events.map((event) => `
            <article class="event-album" data-event="${event.id}" data-unlock="${event.timestamp}">
              <button class="cover-button" type="button" aria-label="${event.title}, ${event.date}">
                ${coverArt(event)}
                <span class="cover-lock" aria-hidden="true">${lockIcon()}${unlockIcon()}</span>
              </button>
              <div class="album-meta">
                <p class="album-date"><time datetime="${event.datetime}">${event.displayDate}</time>${event.recurrence ? ` <span class="album-recurrence">${event.recurrence}</span>` : ""}</p>
                <h3 class="album-name">${event.title}</h3>
                <div class="countdown" aria-live="off">
                  ${countdownUnits.map(({ key, label }) => `
                    <div class="countdown-unit"><strong data-unit="${key}">00</strong><span>${label}</span></div>
                  `).join("")}
                </div>
              </div>
            </article>
          `).join("")}
        </div>
      </section>
      ${devPreviewEnabled ? `<div class="home-preview-row"><button class="preview-button" type="button" id="monthsarry-preview">DEV preview</button></div>` : ""}
      <section class="home-soundtrack" id="our-soundtrack" aria-labelledby="soundtrack-heading">
        <header class="soundtrack-section-heading">
          <div>
            <p class="soundtrack-kicker">A LITTLE COLLECTION</p>
            <h2 id="soundtrack-heading">OUR SOUNDTRACK</h2>
          </div>
          <p class="soundtrack-section-copy">Three songs that somehow became a part of us.</p>
        </header>
        <div class="soundtrack-grid" aria-label="Choose a song">
          ${soundtrackTracks.map((track) => `
            <article class="soundtrack-card">
              <button class="soundtrack-poster" type="button" data-soundtrack="${track.id}" aria-label="Play ${track.title} by ${track.artist}">
                <span class="soundtrack-poster-art artwork-${track.id}">
                  <span class="poster-placeholder-content">
                    <span class="poster-placeholder-note">OFFICIAL ARTWORK PLACEHOLDER</span>
                    <span class="poster-placeholder-title">${track.artworkTitle || track.title}</span>
                  </span>
                  ${track.artwork ? `<img class="soundtrack-art-image" src="${track.artwork}" alt="">` : ""}
                </span>
                <span class="soundtrack-poster-play" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"></path></svg>
                </span>
              </button>
              <div class="soundtrack-card-meta">
                <h3>${track.title}</h3>
                <p class="soundtrack-artist">SONG &bull; ${track.artist}</p>
              </div>
            </article>
          `).join("")}
        </div>
      </section>
      <div class="locked-toast" role="status"></div>
    </main>
  `;

  const toast = app.querySelector(".locked-toast");
  let toastTimer;
  const showLocked = (title) => {
    clearTimeout(toastTimer);
    toast.textContent = `${title} is still a little secret. Come back on its date!`;
    toast.classList.add("show");
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  };

  const update = () => {
    app.querySelectorAll(".event-album").forEach((album) => {
      const event = events.find((item) => item.id === album.dataset.event);
      const values = formatCountdown(album.dataset.unlock);
      Object.entries(values).forEach(([unit, value]) => {
        album.querySelector(`[data-unit="${unit}"]`).textContent = pad(value);
      });
      const unlocked = Date.now() >= Date.parse(album.dataset.unlock);
      album.classList.toggle("unlocked", unlocked);
      const coverButton = album.querySelector(".cover-button");
      coverButton.dataset.unlocked = String(unlocked);
      coverButton.setAttribute("aria-label", `${event.title}, ${event.date}, ${unlocked ? "available" : "locked"}`);
    });
  };

  app.querySelectorAll(".event-album").forEach((album) => {
    album.querySelector(".cover-button").addEventListener("click", () => {
      const event = events.find((item) => item.id === album.dataset.event);
      const unlocked = Date.now() >= Date.parse(event.timestamp);
      if (event.id === "monthsarry" && unlocked) onMonthsarryOpen();
      else if (!unlocked) showLocked(event.lockedName);
      else showLocked(`${event.lockedName} experience`);
    });
  });

  if (devPreviewEnabled) {
    const preview = app.querySelector("#monthsarry-preview");
    if (preview) preview.addEventListener("click", onMonthsarryOpen);
  }
  app.querySelectorAll("[data-soundtrack]").forEach((poster) => {
    poster.addEventListener("click", () => onSoundtrackOpen(poster.dataset.soundtrack));
  });
  app.querySelectorAll(".soundtrack-poster .soundtrack-art-image").forEach((image) => {
    image.addEventListener("load", () => image.parentElement.classList.add("artwork-loaded"), { once: true });
    image.addEventListener("error", () => {
      console.warn(`[Love Wrapped] Soundtrack artwork could not be loaded: ${image.src}`);
      image.remove();
    }, { once: true });
  });

  update();
  const interval = setInterval(update, 1000);
  app._countdownInterval = interval;
}
