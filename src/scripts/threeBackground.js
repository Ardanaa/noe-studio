/**
 * threeBackground.js — Minimal Dot Grid
 * Clean, subtle grid of dots with gentle wave distortion
 */

import * as THREE from 'three';

export function initThreeBackground() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 18);
  camera.lookAt(0, 0, 0);

  // Create a grid of dots
  const COLS = 40;
  const ROWS = 25;
  const SPACING = 0.7;
  const TOTAL = COLS * ROWS;

  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(TOTAL * 3);
  const basePositions = new Float32Array(TOTAL * 3);
  const sizes = new Float32Array(TOTAL);

  const offsetX = (COLS - 1) * SPACING * 0.5;
  const offsetY = (ROWS - 1) * SPACING * 0.5;

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const i = row * COLS + col;
      const i3 = i * 3;
      const x = col * SPACING - offsetX;
      const y = row * SPACING - offsetY;

      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = 0;

      basePositions[i3] = x;
      basePositions[i3 + 1] = y;
      basePositions[i3 + 2] = 0;

      sizes[i] = 1.0;
    }
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(999, 999) },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uAccent: { value: new THREE.Color(0x00ff88) },
    },
    vertexShader: `
      attribute float size;
      uniform float uTime;
      uniform vec2 uMouse;
      uniform float uPixelRatio;
      varying float vAlpha;
      varying float vHighlight;

      void main() {
        vec3 pos = position;

        // Gentle wave displacement
        float wave1 = sin(pos.x * 0.4 + uTime * 0.3) * cos(pos.y * 0.3 + uTime * 0.2) * 0.3;
        float wave2 = sin(pos.x * 0.2 - uTime * 0.15 + pos.y * 0.25) * 0.2;
        pos.z = wave1 + wave2;

        // Mouse proximity glow
        float dist = length(pos.xy - uMouse * 10.0);
        float mouseInfluence = smoothstep(5.0, 0.0, dist);
        pos.z += mouseInfluence * 0.8;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        // Size: base + mouse boost
        float baseSize = 1.5;
        float sizeBoost = mouseInfluence * 3.0;
        gl_PointSize = (baseSize + sizeBoost) * uPixelRatio * (10.0 / -mvPosition.z);

        // Alpha: subtle base, brighter near mouse
        vAlpha = 0.08 + mouseInfluence * 0.35;
        vHighlight = mouseInfluence;
      }
    `,
    fragmentShader: `
      uniform vec3 uAccent;
      varying float vAlpha;
      varying float vHighlight;

      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float circle = smoothstep(0.5, 0.15, d);

        // Blend from dim white to accent color near mouse
        vec3 baseColor = vec3(0.35);
        vec3 color = mix(baseColor, uAccent, vHighlight * 0.6);

        gl_FragColor = vec4(color, circle * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
  });

  const dots = new THREE.Points(geometry, material);
  scene.add(dots);

  // Mouse tracking (normalized -1 to 1)
  const mouse = { x: 999, y: 999 };
  document.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  // Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Animate
  let time = 0;

  function animate() {
    time += 0.016;
    material.uniforms.uTime.value = time;
    material.uniforms.uMouse.value.set(mouse.x, mouse.y);

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  animate();
}
