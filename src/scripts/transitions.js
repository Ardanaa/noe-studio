/**
 * transitions.js — Barba.js smooth page transitions
 * Cinematic shutter transition with GSAP
 */

import barba from '@barba/core';
import gsap from 'gsap';
import { initPageAnimations } from './animations.js';
import { initLabExperiments } from './labExperiments.js';
import { initSketchViewer } from './sketchViewer.js';

export function initBarbaTransitions() {
  const overlay = document.getElementById('transition-overlay');
  if (!overlay) return;

  const shutterTop = overlay.querySelector('.shutter-half.top');
  const shutterBottom = overlay.querySelector('.shutter-half.bottom');
  const labels = overlay.querySelectorAll('.shutter-label');

  barba.init({
    preventRunning: true,
    transitions: [
      {
        name: 'shutter',
        async leave(data) {
          // Page exit: shutters close
          const tl = gsap.timeline();
          tl.set(overlay, { pointerEvents: 'all' })
            .to(shutterTop, {
              scaleY: 1,
              duration: 0.5,
              ease: 'power3.inOut',
            }, 0)
            .to(shutterBottom, {
              scaleY: 1,
              duration: 0.5,
              ease: 'power3.inOut',
            }, 0)
            .to(labels, {
              opacity: 1,
              duration: 0.3,
              ease: 'power2.out',
            }, 0.3)
            .to(data.current.container, {
              opacity: 0,
              duration: 0.3,
            }, 0);

          await tl;
        },

        async enter(data) {
          // Page enter: shutters open
          const tl = gsap.timeline();
          tl.set(data.next.container, { opacity: 0 })
            .to(labels, {
              opacity: 0,
              duration: 0.2,
            }, 0)
            .to(shutterTop, {
              scaleY: 0,
              duration: 0.6,
              ease: 'power3.inOut',
            }, 0.1)
            .to(shutterBottom, {
              scaleY: 0,
              duration: 0.6,
              ease: 'power3.inOut',
            }, 0.1)
            .to(data.next.container, {
              opacity: 1,
              duration: 0.4,
            }, 0.3)
            .set(overlay, { pointerEvents: 'none' });

          await tl;
        },

        after(data) {
          // Re-init page-specific animations
          initPageAnimations();

          // Re-init lab experiments if we navigated to lab
          if (data.next.namespace === 'lab') {
            initLabExperiments();
          }

          // Re-init sketch viewer if we navigated to sketches
          if (data.next.namespace === 'projects') {
            initSketchViewer();
          }

          // Scroll to top
          window.scrollTo(0, 0);
        },
      },
    ],
  });
}
