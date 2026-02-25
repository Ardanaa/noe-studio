/**
 * animations.js — GSAP Page Animations
 * Scroll-driven reveals, skill bars, stagger effects
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initPageAnimations() {
  // Kill old ScrollTriggers to prevent duplicates on page transition
  ScrollTrigger.getAll().forEach((t) => t.kill());

  // ----- Scroll Section Reveals -----
  const sections = document.querySelectorAll('.scroll-section');
  sections.forEach((section) => {
    gsap.fromTo(
      section,
      { opacity: 0, y: 60 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      }
    );
  });

  // ----- Split Text Animation (page titles) -----
  const splitTexts = document.querySelectorAll('.split-text');
  splitTexts.forEach((title) => {
    // Wrap each letter
    const text = title.innerHTML;
    const lines = text.split('<br>');
    title.innerHTML = lines
      .map(
        (line) =>
          `<span class="split-line">${line
            .split('')
            .map((char) => `<span class="split-char">${char}</span>`)
            .join('')}</span>`
      )
      .join('<br>');

    const chars = title.querySelectorAll('.split-char');
    gsap.fromTo(
      chars,
      { opacity: 0, y: '100%', rotateX: -90 },
      {
        opacity: 1,
        y: '0%',
        rotateX: 0,
        duration: 0.8,
        stagger: 0.03,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: title,
          start: 'top 80%',
        },
      }
    );
  });

  // ----- Philosophy Cards -----
  const philCards = document.querySelectorAll('.phil-card');
  if (philCards.length) {
    gsap.fromTo(
      philCards,
      { opacity: 0, y: 40, scale: 0.95 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: philCards[0].parentElement,
          start: 'top 75%',
        },
      }
    );
  }

  // ----- Skill Bars -----
  const skillBars = document.querySelectorAll('.skill-bar');
  skillBars.forEach((bar) => {
    const level = bar.getAttribute('data-level');
    bar.style.setProperty('--level', level);
    ScrollTrigger.create({
      trigger: bar,
      start: 'top 85%',
      onEnter: () => bar.classList.add('animated'),
    });
  });

  // ----- Timeline Items -----
  const timelineItems = document.querySelectorAll('.timeline-item');
  if (timelineItems.length) {
    gsap.fromTo(
      timelineItems,
      { opacity: 0, x: -30 },
      {
        opacity: 1,
        x: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: timelineItems[0],
          start: 'top 80%',
        },
      }
    );
  }

  // ----- Experiment Cards -----
  const expCards = document.querySelectorAll('.experiment-card');
  if (expCards.length) {
    gsap.fromTo(
      expCards,
      { opacity: 0, y: 50, scale: 0.95 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: expCards[0],
          start: 'top 80%',
        },
      }
    );
  }

  // ----- Project Cards -----
  const projectCards = document.querySelectorAll('.project-card');
  if (projectCards.length) {
    gsap.fromTo(
      projectCards,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: projectCards[0],
          start: 'top 80%',
        },
      }
    );

    // 3D tilt on hover
    projectCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        gsap.to(card, {
          rotateY: x * 8,
          rotateX: -y * 8,
          transformPerspective: 800,
          duration: 0.4,
          ease: 'power2.out',
        });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          rotateY: 0,
          rotateX: 0,
          duration: 0.6,
          ease: 'power3.out',
        });
      });
    });
  }

  // ----- Project Filter -----
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      document.querySelectorAll('.project-card').forEach((card) => {
        const categories = card.dataset.category || '';
        const show = filter === 'all' || categories.includes(filter);

        gsap.to(card, {
          opacity: show ? 1 : 0.15,
          scale: show ? 1 : 0.95,
          duration: 0.4,
          ease: 'power2.out',
        });
      });
    });
  });
}
