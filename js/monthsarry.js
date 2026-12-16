import { personalContent } from "./content-config.js";
import { ChapterNavigation } from "./chapter-navigation.js";
import { ChapterTimer } from "./chapter-timer.js";
import { BackgroundMusic } from "./background-music.js";

function memoryStyle(memory) {
  return memory.image ? `style="background-image:linear-gradient(135deg,rgba(255,255,255,.12),rgba(0,0,0,.25)),url('${memory.image}')"` : "";
}

function relationshipMetrics() {
  if (!personalContent.relationshipStartDate) {
    return { years: "—", months: personalContent.manualMonthsTogether ?? "—" };
  }
  const start = Date.parse(personalContent.relationshipStartDate);
  const now = Date.now();
  const elapsed = Math.max(0, now - start);
  const days = Math.floor(elapsed / 86400000);
  const months = personalContent.manualMonthsTogether ?? Math.max(0, Math.floor(days / 30.4375));
  const years = Math.floor(months / 12);
  return { years: String(years), months: String(months) };
}

function countValue(value) {
  return value === null || value === undefined || value === "" ? "—" : String(value);
}

export class MonthsarryExperience {
  constructor(onClose) {
    this.onClose = onClose;
    this.current = 0;
    this.music = new BackgroundMusic();
    this.timer = new ChapterTimer((progress) => this.setTimerProgress(progress));
    this.videoAutoNavigation = false;
  }

  open() {
    const app = document.getElementById("app");
    app.innerHTML = `
      <main class="monthsarry open" aria-label="Our Love Wrapped">
        <div class="story-progress" aria-label="Chapter progress"></div>
        <div class="story-viewport">
          ${this.chaptersMarkup()}
        </div>
        <div class="chapter-timer" aria-hidden="true"><div class="chapter-timer-fill"></div></div>
        <div class="next-indicator" aria-hidden="true"><span>NEXT</span><span class="arrow">↓</span></div>
      </main>
    `;

    this.root = app.querySelector(".monthsarry");
    this.viewport = app.querySelector(".story-viewport");
    this.chapters = [...app.querySelectorAll(".story-chapter")];
    this.timerElement = app.querySelector(".chapter-timer");
    this.timerFill = app.querySelector(".chapter-timer-fill");
    this.nextIndicator = app.querySelector(".next-indicator");
    this.progressSegments = app.querySelector(".story-progress");
    this.progressSegments.innerHTML = this.chapters.map(() => "<span></span>").join("");

    this.bindChapterInteractions();
    this.navigation = new ChapterNavigation(this.viewport, (direction) => this.navigate(direction));
    this.navigation.bind();
    this.showChapter(0, null);
  }

  chaptersMarkup() {
    const metrics = relationshipMetrics();
    const stats = personalContent.statistics;
    return `
      <section class="story-chapter chapter-1 active" data-chapter="1">
        <div class="liquid-orb"></div>
        <div class="chapter-inner">
          <span class="chapter-number">01 / 10</span>
          <p class="chapter-kicker">Love Wrapped</p>
          <h1 class="chapter-title">This is<br/>our story.</h1>
          <p class="chapter-copy">Another month. Another reason to choose you.</p>
        </div>
      </section>

      <section class="story-chapter chapter-2" data-chapter="2">
        <div class="chapter-inner">
          <span class="chapter-number">02 / 10</span>
          <p class="chapter-kicker">Our time together</p>
          <div class="duration-hero">
            <div class="duration-block"><strong data-count="${metrics.years}" data-count-id="years">0</strong><span>years</span></div>
            <div class="duration-block"><strong data-count="${metrics.months}" data-count-id="months">0</strong><span>months</span></div>
          </div>
          <p class="chapter-copy">Every ordinary day, made more ours.</p>
        </div>
      </section>

      <section class="story-chapter chapter-3" data-chapter="3">
        <div class="chapter-inner">
          <span class="chapter-number">03 / 10</span>
          <p class="chapter-kicker">The numbers</p>
          <h2 class="chapter-title">A little<br/>proof.</h2>
          <div class="stats-grid">
            <div class="stat"><strong data-count="${countValue(stats.daysTogether)}">0</strong><span>Days together</span></div>
            <div class="stat"><strong data-count="${countValue(stats.monthsTogether)}">0</strong><span>Months together</span></div>
            <div class="stat"><strong data-count="${countValue(stats.sharedMemories)}">0</strong><span>Shared memories</span></div>
            <div class="stat"><strong data-count="${countValue(stats.favoriteStatistic)}">0</strong><span>A favorite number</span></div>
          </div>
        </div>
      </section>

      <section class="story-chapter chapter-4" data-chapter="4">
        <div class="memory-grid">
          ${personalContent.memories.map((memory) => `<div class="memory-slot" data-caption="${memory.caption}" ${memoryStyle(memory)}></div>`).join("")}
        </div>
        <div class="chapter-inner">
          <span class="chapter-number">04 / 10</span>
          <p class="chapter-kicker">Our memories</p>
          <h2 class="chapter-title">Moments<br/>with you.</h2>
        </div>
      </section>

      <section class="story-chapter chapter-5" data-chapter="5">
        <div class="chapter-inner">
          <span class="chapter-number">05 / 10</span>
          <p class="chapter-kicker">My five favorites</p>
          <h2 class="chapter-title">Five things I love about you.</h2>
          <div class="reasons-list">
            ${personalContent.reasons.map((reason, index) => `
              <button class="reason-row" type="button" aria-expanded="false">
                <span class="reason-number">${index + 1}</span>
                <span class="reason-label">Tap to reveal</span>
                <span class="reason-text">${reason}</span>
              </button>
            `).join("")}
          </div>
        </div>
      </section>

      <section class="story-chapter chapter-6" data-chapter="6">
        <div class="chapter-inner">
          <span class="chapter-number">06 / 10</span>
          <p class="chapter-kicker">Our favorite memory</p>
          <h2 class="chapter-title">One of<br/>all the ones.</h2>
          <p class="memory-caption">${personalContent.favoriteMemory.caption}</p>
        </div>
        <div class="memory-photo" ${personalContent.favoriteMemory.image ? `style="background-image:linear-gradient(145deg,rgba(255,255,255,.12),rgba(0,0,0,.38)),url('${personalContent.favoriteMemory.image}')"` : ""}></div>
      </section>

      <section class="story-chapter chapter-7" data-chapter="7">
        <div class="chapter-inner video-intro">
          <span class="chapter-number">07 / 10</span>
          <p class="chapter-kicker">A personal message</p>
          <h2 class="chapter-title">Someone wants to say hi...</h2>
          <button class="who-button" type="button">Who is it?</button>
        </div>
        <div class="video-screen">
          <video preload="metadata" playsinline ${personalContent.videoGreeting ? `src="${personalContent.videoGreeting}"` : ""}></video>
        </div>
      </section>

      <section class="story-chapter chapter-8" data-chapter="8">
        <div class="chapter-inner">
          <span class="chapter-number">08 / 10</span>
          <p class="chapter-kicker">A letter for you</p>
          <div class="letter" aria-live="polite"></div>
        </div>
      </section>

      <section class="story-chapter chapter-9" data-chapter="9">
        <div class="chapter-inner surprise-wrap">
          <span class="chapter-number">09 / 10</span>
          <p class="chapter-kicker">One last thing</p>
          <h2 class="chapter-title">Tap for a secret.</h2>
          <button class="surprise-button" type="button">Reveal</button>
          <div class="surprise-reveal">${personalContent.surprise}</div>
        </div>
      </section>

      <section class="story-chapter chapter-10" data-chapter="10">
        <div class="liquid-orb"></div>
        <div class="chapter-inner">
          <span class="chapter-number">10 / 10</span>
          <p class="chapter-kicker">The ending</p>
          <h2 class="chapter-title">I'd choose you again.</h2>
          <p class="chapter-copy">Happy Monthsarry, my love. Here's to more months, memories, and more us.</p>
          <button class="home-button" type="button">Return to the collection</button>
        </div>
      </section>
    `;
  }

  bindChapterInteractions() {
    this.root.querySelectorAll(".reason-row").forEach((row) => {
      row.addEventListener("click", () => {
        const open = row.classList.toggle("open");
        row.setAttribute("aria-expanded", String(open));
      });
    });

    const whoButton = this.root.querySelector(".who-button");
    const videoScreen = this.root.querySelector(".video-screen");
    const video = this.root.querySelector("video");
    whoButton.addEventListener("click", () => {
      videoScreen.classList.add("open");
      this.timer.stop();
      this.music.stopAll({ immediate: true });
      video.play().catch(() => {});
    });

    video.addEventListener("loadedmetadata", () => {
      if (videoScreen.classList.contains("open") && Number.isFinite(video.duration)) {
        this.timer.start(7, video.duration * 1000);
      }
    });
    video.addEventListener("ended", () => {
      videoScreen.classList.remove("open");
      this.navigate(1);
    });

    this.root.querySelector(".surprise-button").addEventListener("click", (event) => {
      event.currentTarget.classList.add("hidden");
      this.root.querySelector(".surprise-reveal").classList.add("open");
    });

    this.root.querySelector(".home-button").addEventListener("click", () => this.onClose());
  }

  setTimerProgress(progress) {
    const activeSegment = this.progressSegments?.querySelector(".active");
    if (activeSegment) activeSegment.style.setProperty("--story-fill", progress.toFixed(4));
    if (progress >= 1) {
      this.timerFill.style.setProperty("--timer-progress", "1");
      this.timerElement.classList.add("done");
      this.nextIndicator.classList.add("show");
      return;
    }
    this.timerElement.classList.remove("done");
    this.nextIndicator.classList.remove("show");
    this.timerFill.style.setProperty("--timer-progress", progress.toFixed(4));
  }

  animateCount(element) {
    const raw = element.dataset.count;
    if (!/^[-+]?\d+$/.test(raw)) {
      element.textContent = raw;
      return;
    }
    const target = Number(raw);
    const duration = 1100;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      element.textContent = String(Math.round(target * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  showChapter(index, direction) {
    this.timer.stop();
    this.timerElement.classList.remove("done");
    this.nextIndicator.classList.remove("show");
    this.timerFill.style.setProperty("--timer-progress", "0");

    this.chapters.forEach((chapter, chapterIndex) => {
      chapter.classList.remove("active", "enter-up", "enter-down", "exit-up", "exit-down");
      if (chapterIndex === index) {
        chapter.classList.add("active");
        if (direction) chapter.classList.add(direction > 0 ? "enter-up" : "enter-down");
      }
    });

    [...this.progressSegments.children].forEach((segment, segmentIndex) => {
      segment.classList.toggle("complete", segmentIndex < index);
      segment.classList.toggle("active", segmentIndex === index);
      segment.style.setProperty("--story-fill", "0");
    });

    this.current = index;
    this.music.playChapter(index + 1);

    if (index === 7) this.startLetter();
    if (index !== 6) this.timer.start(index + 1);
    if (index === 1) {
      this.chapters[index].querySelectorAll("[data-count]").forEach((element) => this.animateCount(element));
    }
    if (index === 2) {
      this.chapters[index].querySelectorAll("[data-count]").forEach((element) => this.animateCount(element));
    }
  }

  startLetter() {
    const element = this.root.querySelector(".chapter-8 .letter");
    element.textContent = "";
    element.classList.add("letter-cursor");
    const text = personalContent.letter;
    let position = 0;
    const tick = () => {
      if (this.current !== 7) {
        element.classList.remove("letter-cursor");
        return;
      }
      position++;
      element.textContent = text.slice(0, position);
      if (position < text.length) setTimeout(tick, 28);
      else element.classList.remove("letter-cursor");
    };
    tick();
  }

  navigate(direction) {
    const next = this.current + direction;
    if (next < 0 || next >= this.chapters.length) return;
    this.showChapter(next, direction);
  }

  destroy() {
    this.timer.stop();
    this.music.stopAll();
    if (this.navigation) this.navigation.destroy();
  }
}
