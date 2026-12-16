export class ChapterNavigation {
  constructor(viewport, onNavigate) {
    this.viewport = viewport;
    this.onNavigate = onNavigate;
    this.touchStart = null;
    this.locked = false;
    this.wheelAccumulator = 0;
    this.wheelTimer = null;
  }

  isInteractive(target) {
    return target.closest("button, a, input, textarea, video");
  }

  bind() {
    this.touchStartHandler = (event) => {
      if (this.isInteractive(event.target)) return;
      const touch = event.changedTouches[0];
      this.touchStart = { x: touch.clientX, y: touch.clientY, time: performance.now() };
    };
    this.touchEndHandler = (event) => {
      if (!this.touchStart || this.isInteractive(event.target)) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - this.touchStart.x;
      const dy = touch.clientY - this.touchStart.y;
      const elapsed = performance.now() - this.touchStart.time;
      this.touchStart = null;
      if (elapsed > 900 || Math.abs(dy) < 48 || Math.abs(dy) < Math.abs(dx) * 1.15) return;
      if (dy < 0) this.navigate(1);
      else this.navigate(-1);
    };

    this.wheelHandler = (event) => {
      if (this.isInteractive(event.target)) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      this.wheelAccumulator += event.deltaY;
      clearTimeout(this.wheelTimer);
      this.wheelTimer = setTimeout(() => { this.wheelAccumulator = 0; }, 180);
      if (this.locked || Math.abs(this.wheelAccumulator) < 70) return;
      const direction = this.wheelAccumulator > 0 ? 1 : -1;
      this.wheelAccumulator = 0;
      this.navigate(direction);
    };

    this.keyHandler = (event) => {
      if (event.key === "ArrowDown" || event.key === "PageDown") this.navigate(1);
      if (event.key === "ArrowUp" || event.key === "PageUp") this.navigate(-1);
    };

    this.viewport.addEventListener("touchstart", this.touchStartHandler, { passive: true });
    this.viewport.addEventListener("touchend", this.touchEndHandler, { passive: true });
    this.viewport.addEventListener("wheel", this.wheelHandler, { passive: false });
    window.addEventListener("keydown", this.keyHandler);
  }

  navigate(direction) {
    if (this.locked) return;
    this.locked = true;
    this.onNavigate(direction);
    setTimeout(() => { this.locked = false; }, 520);
  }

  destroy() {
    this.viewport.removeEventListener("touchstart", this.touchStartHandler);
    this.viewport.removeEventListener("touchend", this.touchEndHandler);
    this.viewport.removeEventListener("wheel", this.wheelHandler);
    window.removeEventListener("keydown", this.keyHandler);
  }
}
