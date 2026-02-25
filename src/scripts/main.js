/**
 * main.js — Entry point
 * Orchestrates all modules: Three.js background, GSAP animations,
 * Barba.js transitions, Tone.js audio, HUD, and cursor
 */

import { initThreeBackground } from './threeBackground.js';
import { initBarbaTransitions } from './transitions.js';
import { initAudioEngine } from './audioEngine.js';
import { initHUD } from './hud.js';
import { initCursor } from './cursor.js';
import { initPageAnimations } from './animations.js';
import { initLabExperiments } from './labExperiments.js';
import { initSketchViewer } from './sketchViewer.js';

// Boot sequence
document.addEventListener('DOMContentLoaded', () => {
  // Core systems
  initThreeBackground();
  initHUD();
  initCursor();
  initAudioEngine();

  // Page-specific animations
  initPageAnimations();

  // Lab experiments (only on lab page)
  if (document.querySelector('[data-barba-namespace="lab"]')) {
    initLabExperiments();
  }

  // Sketch viewer (only on sketches page)
  if (document.querySelector('[data-barba-namespace="projects"]')) {
    initSketchViewer();
  }

  // Barba.js page transitions (last, so everything is ready)
  initBarbaTransitions();
});
