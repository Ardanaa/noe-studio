/**
 * labExperiments.js — Interactive Canvas Experiments
 * Perlin Flow Field, Audio Reactive, Physics Particles
 * (Glitch Typography is CSS-only)
 */

import { getAnalyser, isAudioActive } from './audioEngine.js';

// ========== PERLIN FLOW FIELD ==========

function initPerlinFlow() {
  const canvas = document.getElementById('perlin-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const W = canvas.width = canvas.offsetWidth;
  const H = canvas.height = canvas.offsetHeight;

  let mouseX = W / 2, mouseY = H / 2;
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  });

  // Touch support
  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    mouseX = touch.clientX - rect.left;
    mouseY = touch.clientY - rect.top;
  }, { passive: false });

  canvas.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    mouseX = touch.clientX - rect.left;
    mouseY = touch.clientY - rect.top;
  });

  // Simple noise function
  function noise(x, y, t) {
    return Math.sin(x * 0.01 + t) * Math.cos(y * 0.01 + t * 0.7) +
           Math.sin((x + y) * 0.008 + t * 1.3) * 0.5;
  }

  const PARTICLE_COUNT = 800;
  const particles = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push({
      x: Math.random() * W,
      y: Math.random() * H,
      speed: 0.5 + Math.random() * 1.5,
      hue: 140 + Math.random() * 60,
    });
  }

  let time = 0;
  let animId;

  function draw() {
    ctx.fillStyle = 'rgba(10, 10, 15, 0.08)';
    ctx.fillRect(0, 0, W, H);

    time += 0.01;

    particles.forEach((p) => {
      // Mouse influence on angle
      const dx = mouseX - p.x;
      const dy = mouseY - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const mouseInfluence = Math.max(0, 1 - dist / 200);

      const angle = noise(p.x, p.y, time) * Math.PI * 2 + mouseInfluence * Math.atan2(dy, dx);
      p.x += Math.cos(angle) * p.speed;
      p.y += Math.sin(angle) * p.speed;

      // Wrap around
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;

      const alpha = 0.3 + mouseInfluence * 0.5;
      ctx.fillStyle = `hsla(${p.hue + time * 10}, 80%, 60%, ${alpha})`;
      ctx.fillRect(p.x, p.y, 1.5, 1.5);
    });

    animId = requestAnimationFrame(draw);
  }

  draw();
  return () => cancelAnimationFrame(animId);
}

// ========== AUDIO REACTIVE VISUALIZER ==========

function initAudioReactive() {
  const canvas = document.getElementById('audio-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const W = canvas.width = canvas.offsetWidth;
  const H = canvas.height = canvas.offsetHeight;

  let animId;

  // Click the card/canvas to start audio
  const card = document.getElementById('exp-audio');
  if (card) {
    card.addEventListener('click', async () => {
      if (!isAudioActive()) {
        const toggleBtn = document.getElementById('audio-toggle');
        if (toggleBtn) toggleBtn.click();
        // Update status text
        const status = card.querySelector('.exp-status');
        if (status) status.textContent = 'ACTIVE';
      }
    }, { once: true });
  }

  function draw() {
    ctx.fillStyle = 'rgba(10, 10, 15, 0.15)';
    ctx.fillRect(0, 0, W, H);

    const analyser = getAnalyser();
    if (analyser && isAudioActive()) {
      const data = analyser.getValue();
      const barWidth = (W / data.length) * 0.85;
      const gap = (W / data.length) * 0.15;
      const centerY = H / 2;

      data.forEach((val, i) => {
        // Better normalization: Tone FFT returns dB (-Infinity to 0)
        const db = Math.max(val, -100);
        const amplitude = (db + 100) / 100;
        const barHeight = Math.pow(amplitude, 1.5) * H * 0.45;
        const x = i * (barWidth + gap);

        // Mirror bars with gradient colors
        const hue = 140 + i * 3;

        // Top bar (going up from center)
        ctx.fillStyle = `hsla(${hue}, 80%, 55%, ${0.4 + amplitude * 0.5})`;
        ctx.fillRect(x, centerY - barHeight, barWidth, barHeight);

        // Bottom reflection (dimmer)
        ctx.fillStyle = `hsla(${hue}, 70%, 45%, ${0.2 + amplitude * 0.2})`;
        ctx.fillRect(x, centerY + 1, barWidth, barHeight * 0.5);

        // Glow dot on peak
        if (barHeight > 5) {
          ctx.beginPath();
          ctx.arc(x + barWidth / 2, centerY - barHeight, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${hue}, 90%, 75%, ${0.6 + amplitude * 0.4})`;
          ctx.fill();
        }
      });

      // Center line
      ctx.strokeStyle = 'rgba(0, 255, 136, 0.15)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(W, centerY);
      ctx.stroke();
    } else {
      // Idle state: breathing circles + prompt
      const t = Date.now() * 0.001;
      for (let i = 0; i < 3; i++) {
        const r = 20 + Math.sin(t + i * 2) * 15;
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, r + i * 25, 0, Math.PI * 2);
        ctx.strokeStyle = `hsla(${140 + i * 40}, 60%, 50%, ${0.2 - i * 0.05})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0, 255, 136, 0.6)';
      ctx.font = '11px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('▶ CLICK THIS CARD TO ACTIVATE AUDIO', W / 2, H / 2 + 65);
    }

    animId = requestAnimationFrame(draw);
  }

  draw();
  return () => cancelAnimationFrame(animId);
}

// ========== PHYSICS PARTICLES ==========

function initPhysics() {
  const canvas = document.getElementById('physics-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const W = canvas.width = canvas.offsetWidth;
  const H = canvas.height = canvas.offsetHeight;

  let mouseX = W / 2, mouseY = H / 2;
  let mouseDown = false;

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  });

  canvas.addEventListener('mousedown', () => { mouseDown = true; });
  canvas.addEventListener('mouseup', () => { mouseDown = false; });

  // Touch support
  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    mouseX = touch.clientX - rect.left;
    mouseY = touch.clientY - rect.top;
  }, { passive: false });

  canvas.addEventListener('touchstart', (e) => {
    mouseDown = true;
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    mouseX = touch.clientX - rect.left;
    mouseY = touch.clientY - rect.top;
  });

  canvas.addEventListener('touchend', () => { mouseDown = false; });

  // Tap to spawn burst
  canvas.addEventListener('touchend', (e) => {
    const touch = e.changedTouches[0];
    const rect = canvas.getBoundingClientRect();
    const cx = touch.clientX - rect.left;
    const cy = touch.clientY - rect.top;
    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 4;
      particles.push({
        x: cx, y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.5 + Math.random() * 3,
        hue: 140 + Math.random() * 80,
        life: 1,
        decay: 0.003 + Math.random() * 0.005,
      });
    }
  });

  // Click to spawn burst
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 4;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.5 + Math.random() * 3,
        hue: 140 + Math.random() * 80,
        life: 1,
        decay: 0.003 + Math.random() * 0.005,
      });
    }
  });

  const particles = [];
  const GRAVITY = 0.08;
  const FRICTION = 0.99;

  // Initial particles
  for (let i = 0; i < 100; i++) {
    particles.push({
      x: Math.random() * W,
      y: Math.random() * H * 0.5,
      vx: (Math.random() - 0.5) * 2,
      vy: Math.random() * 2,
      radius: 1.5 + Math.random() * 3,
      hue: 140 + Math.random() * 80,
      life: 0.6 + Math.random() * 0.4,
      decay: 0.0005 + Math.random() * 0.001,
    });
  }

  let animId;

  function draw() {
    ctx.fillStyle = 'rgba(10, 10, 15, 0.12)';
    ctx.fillRect(0, 0, W, H);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];

      // Mouse repulsion
      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 80) {
        const force = (80 - dist) / 80 * 0.5;
        p.vx += (dx / dist) * force;
        p.vy += (dy / dist) * force;
      }

      // Physics
      p.vy += GRAVITY;
      p.vx *= FRICTION;
      p.vy *= FRICTION;
      p.x += p.vx;
      p.y += p.vy;

      // Bounce off walls
      if (p.x < p.radius) { p.x = p.radius; p.vx *= -0.7; }
      if (p.x > W - p.radius) { p.x = W - p.radius; p.vx *= -0.7; }
      if (p.y > H - p.radius) { p.y = H - p.radius; p.vy *= -0.7; }
      if (p.y < p.radius) { p.y = p.radius; p.vy *= -0.7; }

      p.life -= p.decay;

      // Draw
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 80%, 60%, ${p.life})`;
      ctx.fill();

      // Remove dead particles
      if (p.life <= 0) {
        particles.splice(i, 1);
        // Respawn
        particles.push({
          x: Math.random() * W,
          y: -10,
          vx: (Math.random() - 0.5) * 2,
          vy: Math.random() * 2,
          radius: 1.5 + Math.random() * 3,
          hue: 140 + Math.random() * 80,
          life: 0.6 + Math.random() * 0.4,
          decay: 0.0005 + Math.random() * 0.001,
        });
      }
    }

    animId = requestAnimationFrame(draw);
  }

  draw();
  return () => cancelAnimationFrame(animId);
}

// ========== INIT ALL ==========

let cleanups = [];

export function initLabExperiments() {
  // Clean up previous instances
  cleanups.forEach((fn) => fn && fn());
  cleanups = [];

  cleanups.push(initPerlinFlow());
  cleanups.push(initAudioReactive());
  cleanups.push(initPhysics());
  // Glitch Typography is CSS-only, no JS needed
}
