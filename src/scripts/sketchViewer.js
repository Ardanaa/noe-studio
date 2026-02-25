/**
 * sketchViewer.js — Sketch Modal with Live Generative Canvas
 * 6 interactive sketches with prev/next navigation
 */

const sketches = [
  { title: 'Spiral Galaxy', fn: drawSpiralGalaxy },
  { title: 'Sine Ribbons', fn: drawSineRibbons },
  { title: 'Mondrian Grid', fn: drawMondrianGrid },
  { title: 'Orbital Dance', fn: drawOrbitalDance },
  { title: 'Terrain Lines', fn: drawTerrainLines },
  { title: 'Magnetic Field', fn: drawMagneticField },
];

let currentIndex = 0;
let animId = null;
let mouseX = 0.5, mouseY = 0.5;

export function initSketchViewer() {
  const modal = document.getElementById('sketch-modal');
  if (!modal) return;

  const canvas = document.getElementById('sketch-canvas');
  const closeBtn = document.getElementById('sketch-close');
  const prevBtn = document.getElementById('sketch-prev');
  const nextBtn = document.getElementById('sketch-next');
  const titleEl = document.getElementById('sketch-title');
  const numEl = document.getElementById('sketch-num');
  const backdrop = modal.querySelector('.sketch-modal-backdrop');

  // Open modal from card click
  document.querySelectorAll('.sketch-card').forEach((card) => {
    card.addEventListener('click', () => {
      const idx = parseInt(card.dataset.sketch, 10);
      openSketch(idx);
    });
  });

  function openSketch(idx) {
    currentIndex = idx;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    startSketch();
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    if (animId) cancelAnimationFrame(animId);
    animId = null;
  }

  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') { currentIndex = (currentIndex - 1 + sketches.length) % sketches.length; startSketch(); }
    if (e.key === 'ArrowRight') { currentIndex = (currentIndex + 1) % sketches.length; startSketch(); }
  });

  prevBtn.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + sketches.length) % sketches.length;
    startSketch();
  });

  nextBtn.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % sketches.length;
    startSketch();
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = (e.clientX - rect.left) / rect.width;
    mouseY = (e.clientY - rect.top) / rect.height;
  });

  // Touch support for mobile
  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    mouseX = (touch.clientX - rect.left) / rect.width;
    mouseY = (touch.clientY - rect.top) / rect.height;
  }, { passive: false });

  canvas.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    mouseX = (touch.clientX - rect.left) / rect.width;
    mouseY = (touch.clientY - rect.top) / rect.height;
    state.touchStartX = touch.clientX;
  });

  // Swipe left/right to navigate sketches
  const state = { touchStartX: 0 };
  canvas.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - state.touchStartX;
    if (Math.abs(dx) > 60) {
      if (dx < 0) { currentIndex = (currentIndex + 1) % sketches.length; }
      else { currentIndex = (currentIndex - 1 + sketches.length) % sketches.length; }
      startSketch();
    }
  });

  function startSketch() {
    if (animId) cancelAnimationFrame(animId);
    const sketch = sketches[currentIndex];
    titleEl.textContent = sketch.title;
    numEl.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(sketches.length).padStart(2, '0')}`;

    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth * window.devicePixelRatio;
    canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight;

    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, W, H);

    let time = 0;
    const state = sketch.fn(ctx, W, H, null, true); // init call

    function loop() {
      time += 0.016;
      sketch.fn(ctx, W, H, { time, mouseX, mouseY, state });
      animId = requestAnimationFrame(loop);
    }
    loop();
  }
}

// ===== SKETCH 0: Spiral Galaxy =====
function drawSpiralGalaxy(ctx, W, H, frame, init) {
  if (init) return null;
  const { time, mouseX: mx, mouseY: my } = frame;

  ctx.fillStyle = 'rgba(10, 10, 15, 0.06)';
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2 + (mx - 0.5) * 100;
  const cy = H / 2 + (my - 0.5) * 100;
  const arms = 5;
  const particles = 300;

  for (let i = 0; i < particles; i++) {
    const angle = (i / particles) * Math.PI * 2 * arms + time * 0.3;
    const radius = (i / particles) * Math.min(W, H) * 0.4;
    const wobble = Math.sin(i * 0.3 + time * 2) * 8;

    const x = cx + Math.cos(angle) * (radius + wobble);
    const y = cy + Math.sin(angle) * (radius + wobble);
    const hue = 140 + (i / particles) * 80;
    const size = 1 + (1 - i / particles) * 2;

    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = `hsla(${hue}, 70%, 60%, ${0.3 + (1 - i / particles) * 0.5})`;
    ctx.fill();
  }
}

// ===== SKETCH 1: Sine Ribbons =====
function drawSineRibbons(ctx, W, H, frame, init) {
  if (init) return null;
  const { time, mouseY: my } = frame;

  ctx.fillStyle = 'rgba(10, 10, 15, 0.08)';
  ctx.fillRect(0, 0, W, H);

  const layers = 12;
  for (let l = 0; l < layers; l++) {
    ctx.beginPath();
    const hue = 140 + l * 20;
    const amplitude = 30 + l * 10 + my * 60;
    const freq = 0.005 + l * 0.001;
    const offset = l * 0.5 + time;
    const yBase = H * 0.3 + l * (H * 0.04);

    for (let x = 0; x <= W; x += 2) {
      const y = yBase + Math.sin(x * freq + offset) * amplitude + Math.sin(x * freq * 3 + offset * 1.5) * (amplitude * 0.2);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.strokeStyle = `hsla(${hue}, 70%, 55%, ${0.15 + (1 - l / layers) * 0.3})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

// ===== SKETCH 2: Mondrian Grid =====
function drawMondrianGrid(ctx, W, H, frame, init) {
  if (init) return { lastRedraw: -10, rects: [] };
  const { time, mouseX: mx, mouseY: my, state } = frame;

  // Regenerate every 4 seconds
  if (time - state.lastRedraw > 4) {
    state.lastRedraw = time;
    state.rects = [];
    const grid = 4 + Math.floor(my * 5);
    const cellW = W / grid;
    const cellH = H / grid;
    const count = 8 + Math.floor(mx * 12);
    const baseHue = mx * 360;

    for (let i = 0; i < count; i++) {
      const col = Math.floor(Math.random() * grid);
      const row = Math.floor(Math.random() * grid);
      const spanW = 1 + Math.floor(Math.random() * 2);
      const spanH = 1 + Math.floor(Math.random() * 2);
      const hue = [baseHue, baseHue + 120, baseHue + 240][Math.floor(Math.random() * 3)];
      const isDark = Math.random() > 0.5;
      state.rects.push({
        x: col * cellW, y: row * cellH,
        w: spanW * cellW, h: spanH * cellH,
        color: isDark ? '#0a0a0f' : `hsl(${hue % 360}, 70%, 55%)`,
        target: 1, current: 0,
      });
    }
  }

  ctx.fillStyle = '#0a0a0f';
  ctx.fillRect(0, 0, W, H);

  const gridLines = 4 + Math.floor(my * 5);
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 0.5;
  for (let x = 0; x <= W; x += W / gridLines) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y <= H; y += H / gridLines) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  const cursorX = mx * W, cursorY = my * H;

  state.rects.forEach((r) => {
    r.current += (r.target - r.current) * 0.06;
    const rw = r.w * r.current - 4;
    const rh = r.h * r.current - 4;
    const rx = r.x + 2, ry = r.y + 2;
    const hovered = cursorX >= rx && cursorX <= rx + rw && cursorY >= ry && cursorY <= ry + rh;

    ctx.fillStyle = r.color;
    ctx.globalAlpha = r.current * (hovered ? 1 : 0.6);
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = hovered ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.08)';
    ctx.lineWidth = hovered ? 2 : 0.5;
    ctx.globalAlpha = 1;
    ctx.strokeRect(rx, ry, rw, rh);
  });

  // Cursor crosshair
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 0.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(cursorX, 0); ctx.lineTo(cursorX, H); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, cursorY); ctx.lineTo(W, cursorY); ctx.stroke();
  ctx.setLineDash([]);
}

// ===== SKETCH 3: Orbital Dance =====
function drawOrbitalDance(ctx, W, H, frame, init) {
  if (init) return null;
  const { time, mouseX: mx } = frame;

  ctx.fillStyle = 'rgba(10, 10, 15, 0.05)';
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2, cy = H / 2;
  const rings = 6;
  const speed = 0.3 + mx * 0.8;

  for (let r = 0; r < rings; r++) {
    const radius = 40 + r * 45;
    const count = 8 + r * 4;
    const hue = 140 + r * 25;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + time * speed * (r % 2 === 0 ? 1 : -1);
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      const size = 2 + (rings - r) * 0.5;

      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${hue}, 70%, 60%, 0.6)`;
      ctx.fill();
    }

    // Draw orbit ring
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = `hsla(${hue}, 50%, 40%, 0.1)`;
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }
}

// ===== SKETCH 4: Terrain Lines =====
function drawTerrainLines(ctx, W, H, frame, init) {
  if (init) return null;
  const { time, mouseY: my } = frame;

  ctx.fillStyle = '#0a0a0f';
  ctx.fillRect(0, 0, W, H);

  const rows = 35;
  const elevation = 30 + my * 50;

  for (let row = 0; row < rows; row++) {
    const yBase = (row / rows) * H * 0.9 + H * 0.05;
    const hue = 140 + row * 3;

    ctx.beginPath();
    for (let x = 0; x <= W; x += 3) {
      const nx = x * 0.005 + time * 0.15;
      const ny = row * 0.3 + time * 0.05;
      const noise = Math.sin(nx * 3 + ny * 2) * Math.cos(nx * 1.5 + ny) * elevation;
      const y = yBase - noise + Math.sin(nx * 7) * 5;

      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.strokeStyle = `hsla(${hue}, 60%, 50%, ${0.15 + (row / rows) * 0.3})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

// ===== SKETCH 5: Magnetic Field =====
function drawMagneticField(ctx, W, H, frame, init) {
  if (init) {
    const pts = [];
    for (let i = 0; i < 500; i++) {
      pts.push({ x: Math.random() * W, y: Math.random() * H, speed: 0.5 + Math.random() * 1.5 });
    }
    return pts;
  }
  const { time, mouseX: mx, mouseY: my, state: particles } = frame;

  ctx.fillStyle = 'rgba(10, 10, 15, 0.06)';
  ctx.fillRect(0, 0, W, H);

  // Two poles: mouse and center
  const pole1x = mx * W, pole1y = my * H;
  const pole2x = W - mx * W, pole2y = H - my * H;

  particles.forEach((p) => {
    // Field from two magnetic poles
    const dx1 = pole1x - p.x, dy1 = pole1y - p.y;
    const d1 = Math.sqrt(dx1 * dx1 + dy1 * dy1) + 1;
    const dx2 = pole2x - p.x, dy2 = pole2y - p.y;
    const d2 = Math.sqrt(dx2 * dx2 + dy2 * dy2) + 1;

    // Field direction (attract to nearest pole)
    const fx = (dx1 / d1 / d1 * 5000 - dx2 / d2 / d2 * 5000);
    const fy = (dy1 / d1 / d1 * 5000 - dy2 / d2 / d2 * 5000);

    const angle = Math.atan2(fy, fx);
    p.x += Math.cos(angle) * p.speed;
    p.y += Math.sin(angle) * p.speed;

    // Wrap
    if (p.x < 0) p.x = W;
    if (p.x > W) p.x = 0;
    if (p.y < 0) p.y = H;
    if (p.y > H) p.y = 0;

    const closeDist = Math.min(d1, d2);
    const brightness = Math.min(1, 200 / closeDist);
    const hue = d1 < d2 ? 140 : 280;

    ctx.fillStyle = `hsla(${hue}, 70%, 55%, ${brightness * 0.5})`;
    ctx.fillRect(p.x, p.y, 1.5, 1.5);
  });

  // Draw poles
  [{ x: pole1x, y: pole1y, c: '#00ff88' }, { x: pole2x, y: pole2y, c: '#ff00aa' }].forEach(({ x, y, c }) => {
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.strokeStyle = c;
    ctx.globalAlpha = 0.2;
    ctx.lineWidth = 0.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  });
}
