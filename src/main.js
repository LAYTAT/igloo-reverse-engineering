import * as THREE from "three";

const canvas = document.querySelector("#webgl");
const wireframeCanvas = document.querySelector("#wireframe");
const wireframeCtx = wireframeCanvas ? wireframeCanvas.getContext("2d") : null;
const transitionEl = document.querySelector("#transition-effects");
const glitchContainer = transitionEl
  ? transitionEl.querySelector(".glitch-bars")
  : null;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.physicallyCorrectLights = true;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xb8c0d2, 4, 18);
const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 0, 6);

const hemi = new THREE.HemisphereLight(0xffffff, 0x6a7285, 0.7);
scene.add(hemi);
const dir = new THREE.DirectionalLight(0xffffff, 1.3);
dir.position.set(4, 6, 3);
scene.add(dir);
const fill = new THREE.PointLight(0x8fb6ff, 0.6, 15);
fill.position.set(-4, 2, 4);
scene.add(fill);
const rim = new THREE.PointLight(0xeff3ff, 0.9, 20);
rim.position.set(0, -4, -6);
scene.add(rim);

const clock = new THREE.Clock();
const glitchBars = [];

const TRANSITION_START = 0.08;
const TRANSITION_END = 0.3;

function initGlitchBars(count = 10) {
  if (!glitchContainer) return;
  glitchContainer.innerHTML = "";
  glitchBars.length = 0;
  for (let i = 0; i < count; i += 1) {
    const bar = document.createElement("div");
    bar.className = "glitch-bar";
    glitchContainer.appendChild(bar);
    glitchBars.push(bar);
  }
}

function randomizeGlitchBars(effect) {
  if (!glitchBars.length) return;
  glitchBars.forEach((bar) => {
    const top = Math.random() * 100;
    const height = Math.random() * 3 + 0.5;
    const offset = (Math.random() - 0.5) * 30;
    const opacity = (Math.random() * 0.7 + 0.3) * effect;
    bar.style.top = `${top}%`;
    bar.style.height = `${height}%`;
    bar.style.transform = `translateX(${offset}px)`;
    bar.style.opacity = opacity.toFixed(3);
  });
}

function resizeWireframe() {
  if (!wireframeCanvas) return;
  wireframeCanvas.width = window.innerWidth;
  wireframeCanvas.height = window.innerHeight;
}

function drawWireframe(progress) {
  if (!wireframeCtx || !wireframeCanvas) return;
  const width = wireframeCanvas.width;
  const height = wireframeCanvas.height;
  const gridSize = 50;
  const lineWidth = 0.5;
  const baseOpacity = Math.max(0, 0.08 - progress * 0.15);

  wireframeCtx.clearRect(0, 0, width, height);
  if (baseOpacity <= 0) return;

  wireframeCtx.strokeStyle = `rgba(168, 173, 184, ${baseOpacity})`;
  wireframeCtx.lineWidth = lineWidth;

  wireframeCtx.beginPath();
  for (let x = -height; x < width + height; x += gridSize) {
    wireframeCtx.moveTo(x, 0);
    wireframeCtx.lineTo(x + height, height);
  }
  wireframeCtx.stroke();

  wireframeCtx.beginPath();
  for (let x = 0; x < width + height; x += gridSize) {
    wireframeCtx.moveTo(x, 0);
    wireframeCtx.lineTo(x - height, height);
  }
  wireframeCtx.stroke();

  wireframeCtx.fillStyle = `rgba(168, 173, 184, ${baseOpacity * 1.5})`;
  for (let i = 0; i < 20; i += 1) {
    const px = ((Math.sin(i * 0.7) + 1) / 2) * width;
    const py = ((Math.cos(i * 0.9) + 1) / 2) * height;
    wireframeCtx.beginPath();
    wireframeCtx.arc(px, py, 2, 0, Math.PI * 2);
    wireframeCtx.fill();
  }
}

class Section {
  constructor({ name, height, build, update }) {
    this.name = name;
    this.height = height;
    this.group = new THREE.Group();
    this.group.name = name;
    build(this.group);
    this.update = update;
    scene.add(this.group);
  }
}

function setGroupOpacity(group, alpha) {
  group.traverse((child) => {
    if (child.material) {
      child.material.transparent = true;
      if (child.material.userData.baseOpacity === undefined) {
        child.material.userData.baseOpacity = child.material.opacity ?? 1;
      }
      child.material.opacity = child.material.userData.baseOpacity * alpha;
    }
  });
}

const iglooSection = new Section({
  name: "igloo",
  height: 1.2,
  build(group) {
    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.2, 1),
      new THREE.MeshPhysicalMaterial({
        color: 0xd9e7ff,
        roughness: 0.12,
        metalness: 0.05,
        transmission: 0.55,
        thickness: 1.2,
        ior: 1.3,
        clearcoat: 0.2,
        transparent: true,
        opacity: 0.95,
      })
    );
    shell.position.set(0, 0.2, 0);

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 1.6, 0.4, 32),
      new THREE.MeshStandardMaterial({ color: 0xb5c1d6, roughness: 0.55 })
    );
    base.position.set(0, -1.2, 0);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.05, 16, 120),
      new THREE.MeshStandardMaterial({ color: 0x7f93b5, roughness: 0.2 })
    );
    ring.name = "ring";
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = -0.1;

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.7, 0.08, 12, 120),
      new THREE.MeshBasicMaterial({
        color: 0x9ac0ff,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
      })
    );
    halo.name = "halo";
    halo.rotation.x = Math.PI * 0.5;
    halo.position.y = 0.3;

    const sparkleCount = 400;
    const sparklePositions = new Float32Array(sparkleCount * 3);
    for (let i = 0; i < sparkleCount; i += 1) {
      sparklePositions[i * 3 + 0] = THREE.MathUtils.randFloatSpread(4);
      sparklePositions[i * 3 + 1] = THREE.MathUtils.randFloat(0.2, 2.5);
      sparklePositions[i * 3 + 2] = THREE.MathUtils.randFloatSpread(4);
    }
    const sparkleGeom = new THREE.BufferGeometry();
    sparkleGeom.setAttribute(
      "position",
      new THREE.BufferAttribute(sparklePositions, 3)
    );
    const sparkleMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.03,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparkles = new THREE.Points(sparkleGeom, sparkleMat);
    sparkles.name = "sparkles";

    group.add(shell, base, ring, halo, sparkles);
  },
  update(group, progress, time) {
    group.rotation.y = time * 0.2 + progress * 0.5;
    group.position.z = THREE.MathUtils.lerp(1.0, 0.0, progress);
    const halo = group.children.find((child) => child.name === "halo");
    if (halo) {
      halo.scale.setScalar(1 + Math.sin(time * 1.2) * 0.02);
    }
    const sparkles = group.children.find((child) => child.name === "sparkles");
    if (sparkles) {
      sparkles.rotation.y = time * 0.15;
    }
  },
});

const cubesSection = new Section({
  name: "cubes",
  height: 1.6,
  build(group) {
    const palette = [0xc9d8f0, 0xaec6f4, 0xd6e2f5, 0x9cb6e2, 0xb0c7ee, 0xc2d6f4];

    const count = 6;
    for (let i = 0; i < count; i += 1) {
      const cube = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 1.2, 1.2),
        new THREE.MeshStandardMaterial({
          color: palette[i % palette.length],
          roughness: 0.25,
          metalness: 0.15,
        })
      );
      cube.position.set(0, (i - count / 2) * 1.4, 0);
      cube.userData.offset = i * 0.5;

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(cube.geometry, 20),
        new THREE.LineBasicMaterial({
          color: 0xeff4ff,
          transparent: true,
          opacity: 0.35,
        })
      );
      cube.add(edges);

      group.add(cube);
    }
  },
  update(group, progress, time) {
    group.rotation.y = progress * Math.PI * 0.75;
    group.position.y = THREE.MathUtils.lerp(1.5, -1.5, progress);
    group.children.forEach((child) => {
      child.rotation.x = time * 0.3 + child.userData.offset;
      child.rotation.y = time * 0.2 + progress;
    });
  },
});

const particlesSection = new Section({
  name: "particles",
  height: 1.2,
  build(group) {
    const count = 3000;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3 + 0] = THREE.MathUtils.randFloatSpread(4);
      positions[i * 3 + 1] = THREE.MathUtils.randFloatSpread(3);
      positions[i * 3 + 2] = THREE.MathUtils.randFloatSpread(4);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0xcde2ff,
      size: 0.03,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geometry, material);
    points.userData.basePositions = positions.slice();
    group.add(points);
  },
  update(group, progress, time) {
    const points = group.children[0];
    const positions = points.geometry.attributes.position.array;
    const base = points.userData.basePositions;

    for (let i = 0; i < positions.length; i += 3) {
      const phase = (i / positions.length) * Math.PI * 2;
      positions[i] = base[i] + Math.sin(time + phase) * 0.2;
      positions[i + 1] = base[i + 1] + Math.cos(time + phase) * 0.15;
      positions[i + 2] = base[i + 2];
    }

    points.geometry.attributes.position.needsUpdate = true;
    group.rotation.y = time * 0.1;
    group.position.z = THREE.MathUtils.lerp(0.5, -0.5, progress);
  },
});

const sections = [iglooSection, cubesSection, particlesSection];
const totalHeight = sections.reduce((sum, s) => sum + s.height, 0);

const scroll = {
  target: 0,
  current: 0,
  velocity: 0,
  range: 1,
};

function updateScrollTarget() {
  const docHeight = document.documentElement.scrollHeight;
  scroll.range = Math.max(1, docHeight - window.innerHeight);
  const ratio = scroll.range === 0 ? 0 : window.scrollY / scroll.range;
  scroll.target = THREE.MathUtils.clamp(ratio * totalHeight, 0, totalHeight);
}

window.addEventListener("scroll", updateScrollTarget, { passive: true });

function updateSections(time) {
  let cursor = 0;
  sections.forEach((section) => {
    const start = cursor;
    const end = cursor + section.height;
    const progress = THREE.MathUtils.clamp(
      (scroll.current - start) / (end - start),
      0,
      1
    );

    const inRange = scroll.current >= start - 0.2 && scroll.current <= end + 0.2;
    section.group.visible = inRange;
    setGroupOpacity(section.group, inRange ? 1.0 : 0.0);
    section.update(section.group, progress, time);

    cursor = end;
  });
}

function animate() {
  const time = clock.getElapsedTime();
  scroll.current = THREE.MathUtils.lerp(scroll.current, scroll.target, 0.08);
  scroll.velocity = Math.abs(scroll.current - scroll.target);

  const scrollProgress = totalHeight === 0 ? 0 : scroll.current / totalHeight;
  drawWireframe(scrollProgress);
  updateTransitionEffects(scrollProgress);
  applyCameraParallax();
  updateSections(time);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  resizeWireframe();
  updateScrollTarget();
}

const cursor = new THREE.Vector2(0, 0);
window.addEventListener("pointermove", (event) => {
  cursor.x = (event.clientX / window.innerWidth) * 2 - 1;
  cursor.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener("resize", onResize);

function applyCameraParallax() {
  const targetX = cursor.x * 0.35;
  const targetY = cursor.y * 0.25;
  camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.05);
  camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.05);
  camera.lookAt(0, 0, 0);
}

function updateTransitionEffects(progress) {
  if (!transitionEl) return;
  const transitionProgress = Math.min(
    1,
    Math.max(0, (progress - TRANSITION_START) / (TRANSITION_END - TRANSITION_START))
  );
  const effect = Math.sin(transitionProgress * Math.PI);
  const isActive = progress >= TRANSITION_START && progress <= TRANSITION_END;

  transitionEl.style.setProperty("--effect-opacity", isActive ? effect.toFixed(3) : "0");
  transitionEl.style.setProperty(
    "--aberration",
    `${(effect * 25).toFixed(2)}px`
  );
  transitionEl.style.setProperty(
    "--noise-opacity",
    (effect * 0.5).toFixed(3)
  );
  transitionEl.style.setProperty("--fog-opacity", (effect * 0.85).toFixed(3));

  if (isActive && Math.random() > 0.7) {
    randomizeGlitchBars(effect);
  }
}

resizeWireframe();
initGlitchBars(10);
updateScrollTarget();
animate();
