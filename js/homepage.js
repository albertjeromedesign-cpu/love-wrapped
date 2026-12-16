import { formatCountdown, pad } from "./countdown.js";

const events = [
  { id: "monthsarry", title: "Monthsarry", date: "December 22, 2026", timestamp: "2026-12-22T00:00:00+08:00", art: "monthsarry" },
  { id: "christmas", title: "Christmas", date: "December 25, 2026", timestamp: "2026-12-25T00:00:00+08:00", art: "christmas" },
  { id: "newyear", title: "New Year", date: "January 1, 2027", timestamp: "2027-01-01T00:00:00+08:00", art: "newyear" },
];

function lockIcon() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
    <rect x="5" y="10" width="14" height="11" rx="2"></rect><path d="M8 10V7a4 4 0 0 1 8 0v3"></path>
  </svg>`;
}

function coverArt(event) {
  if (event.art === "monthsarry") return `<div class="cover-art monthsarry-art"><div class="heart-shape"></div><div class="cover-title">Our<br/>Wrapped</div></div>`;
  if (event.art === "christmas") return `<div class="cover-art christmas-art"><div class="cover-title">Christmas</div></div>`;
  return `<div class="cover-art newyear-art"><div class="cover-title">Midnight</div></div>`;
}

export function renderHomepage(onMonthsarryOpen) {
  const app = document.getElementById("app");
  app.innerHTML = `
    <main class="homepage">
      <header class="home-header">
        <div class="home-brand">LOVE <span>WRAPPED</span></div>
        <div class="home-kicker">Three dates / One story</div>
      </header>
      <section class="album-grid" aria-label="Event choices">
        ${events.map((event) => `
          <article class="event-album" data-event="${event.id}" data-unlock="${event.timestamp}">
            <button class="cover-button" type="button" aria-label="${event.title}, ${event.date}">
              ${coverArt(event)}
              <div class="cover-lock">${lockIcon()}</div>
            </button>
            <div class="album-meta">
              <p class="album-date">${event.date}</p>
              <h2 class="album-name">${event.title}</h2>
              <div class="countdown" aria-live="off">
                ${["days","hours","minutes","seconds"].map((unit) => `
                  <div class="countdown-unit"><strong data-unit="${unit}">00</strong><span>${unit.slice(0,3)}</span></div>
                `).join("")}
              </div>
            </div>
          </article>
        `).join("")}
      </section>
      ${import.meta.env.DEV ? `<button class="preview-button" type="button" id="monthsarry-preview">DEV preview</button>` : ""}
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
      album.querySelector(".cover-lock").setAttribute("aria-hidden", String(!unlocked));
      album.querySelector(".cover-button").dataset.unlocked = String(unlocked);
    });
  };

  app.querySelectorAll(".event-album").forEach((album) => {
    album.querySelector(".cover-button").addEventListener("click", () => {
      const event = events.find((item) => item.id === album.dataset.event);
      const unlocked = Date.now() >= Date.parse(event.timestamp);
      if (event.id === "monthsarry" && unlocked) onMonthsarryOpen();
      else if (!unlocked) showLocked(event.title);
      else showLocked(`${event.title} experience`);
    });
  });

  const preview = app.querySelector("#monthsarry-preview");
  if (preview) preview.addEventListener("click", onMonthsarryOpen);

  update();
  const interval = setInterval(update, 1000);
  app._countdownInterval = interval;
}
