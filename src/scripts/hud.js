/**
 * hud.js — HUD Controller
 * Updates FPS, time, and mouse coordinate displays
 */

export function initHUD() {
  const fpsEl = document.getElementById('hud-fps');
  const timeEl = document.getElementById('hud-time');
  const mxEl = document.getElementById('hud-mx');
  const myEl = document.getElementById('hud-my');

  // FPS counter
  let lastTime = performance.now();
  let frameCount = 0;
  let fps = 60;

  function updateFPS() {
    frameCount++;
    const now = performance.now();
    if (now - lastTime >= 500) {
      fps = (frameCount / ((now - lastTime) / 1000)).toFixed(1);
      if (fpsEl) fpsEl.textContent = fps;
      frameCount = 0;
      lastTime = now;
    }
    requestAnimationFrame(updateFPS);
  }
  updateFPS();

  // Time display
  function updateTime() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    if (timeEl) timeEl.textContent = `${h}:${m}:${s}`;
  }
  setInterval(updateTime, 1000);
  updateTime();

  // Mouse coordinates
  document.addEventListener('mousemove', (e) => {
    const nx = ((e.clientX / window.innerWidth) * 2 - 1).toFixed(2);
    const ny = (-(e.clientY / window.innerHeight) * 2 + 1).toFixed(2);
    if (mxEl) mxEl.textContent = nx;
    if (myEl) myEl.textContent = ny;
  });
}
