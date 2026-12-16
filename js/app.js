import "../css/main.css";
import "../css/homepage.css";
import "../css/soundtrack.css";
import "../css/monthsarry.css";
import { renderHomepage } from "./homepage.js";
import { MonthsarryExperience } from "./monthsarry.js";
import { SoundtrackExperience } from "./soundtrack-player.js";

let experience = null;
let soundtrack = null;

function renderHome() {
  soundtrack?.destroy();
  soundtrack = new SoundtrackExperience();
  renderHomepage(openMonthsarry, (trackId) => soundtrack.open(trackId));
}

function openMonthsarry() {
  soundtrack?.close();
  const app = document.getElementById("app");
  if (app._countdownInterval) {
    clearInterval(app._countdownInterval);
    app._countdownInterval = null;
  }
  if (experience) experience.destroy();
  experience = new MonthsarryExperience(() => closeMonthsarry());
  experience.open();
}

function closeMonthsarry() {
  if (experience) {
    experience.destroy();
    experience = null;
  }
  renderHome();
}

renderHome();
