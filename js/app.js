import "../css/main.css";
import "../css/homepage.css";
import "../css/monthsarry.css";
import { renderHomepage } from "./homepage.js";
import { MonthsarryExperience } from "./monthsarry.js";

let experience = null;

function openMonthsarry() {
  if (experience) experience.destroy();
  experience = new MonthsarryExperience(() => closeMonthsarry());
  experience.open();
}

function closeMonthsarry() {
  if (experience) {
    experience.destroy();
    experience = null;
  }
  renderHomepage(openMonthsarry);
}

renderHomepage(openMonthsarry);
