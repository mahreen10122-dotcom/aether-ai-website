import * as THREE from "three";

const container = document.querySelector("#brain-scene");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelector("#year").textContent = new Date().getFullYear();

// Mobile navigation
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");
menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}));

// Procedural 3D neural brain: paired hemispheres, luminous neural nodes and links.
if (container) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 8.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  container.appendChild(renderer.domElement);

  const brain = new THREE.Group();
  scene.add(brain);

  const purple = new THREE.Color("#9d7aff");
  const cyan = new THREE.Color("#63e9f5");
  const nodes = [];
  const pointPositions = [];

  // Build a softly irregular hemisphere from a deformed ellipsoid surface.
  function createHemisphere(side) {
    const geometry = new THREE.BufferGeometry();
    const positions = [];
    const colors = [];
    const count = 1750;
    for (let i = 0; i < count; i++) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.acos(2 * Math.random() - 1);
      let x = Math.sin(v) * Math.cos(u) * 1.16;
      let y = Math.cos(v) * 1.42;
      let z = Math.sin(v) * Math.sin(u) * 0.82;
      // A slight midline cleft and softly lobed contour make the silhouette brain-like.
      x = side * (0.10 + Math.abs(x));
      const lobe = 1 + 0.055 * Math.sin(v * 9 + u * 3) + 0.025 * Math.cos(u * 7 - v * 5);
      x *= lobe; y *= lobe; z *= lobe;
      z += 0.08 * Math.sin(u * 4 + v * 3);
      positions.push(x, y, z);
      const blend = (Math.sin(u * 3 + v * 4) + 1) / 2;
      const c = purple.clone().lerp(cyan, blend * 0.48);
      colors.push(c.r, c.g, c.b);
      if (i % 5 === 0) pointPositions.push(new THREE.Vector3(x, y, z));
    }
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({
      size: 0.022, vertexColors: true, transparent: true, opacity: 0.88,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true
    });
    const cloud = new THREE.Points(geometry, material);
    cloud.position.x = side * -0.08;
    brain.add(cloud);
  }
  createHemisphere(-1);
  createHemisphere(1);

  // Fine luminous connections between nearby neural points.
  const linePositions = [];
  for (let i = 0; i < pointPositions.length; i += 2) {
    const a = pointPositions[i];
    let nearest = -1, nearestDistance = 0.48;
    for (let j = i + 3; j < pointPositions.length; j += 3) {
      const d = a.distanceTo(pointPositions[j]);
      if (d < nearestDistance) { nearestDistance = d; nearest = j; }
    }
    if (nearest >= 0) {
      linePositions.push(a.x, a.y, a.z, pointPositions[nearest].x, pointPositions[nearest].y, pointPositions[nearest].z);
    }
  }
  const linksGeometry = new THREE.BufferGeometry();
  linksGeometry.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
  brain.add(new THREE.LineSegments(linksGeometry, new THREE.LineBasicMaterial({
    color: 0x9b82ff, transparent: true, opacity: 0.17, blending: THREE.AdditiveBlending
  })));

  // Neural activity nodes distributed over the brain.
  const nodeGeometry = new THREE.BufferGeometry();
  const nodeArray = new Float32Array(pointPositions.length * 3);
  pointPositions.forEach((p, i) => nodeArray.set([p.x, p.y, p.z], i * 3));
  nodeGeometry.setAttribute("position", new THREE.BufferAttribute(nodeArray, 3));
  const nodeMaterial = new THREE.PointsMaterial({
    color: 0xb9a7ff, size: 0.035, transparent: true, opacity: 0.9,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  brain.add(new THREE.Points(nodeGeometry, nodeMaterial));

  // Outer atmospheric particles.
  const dustCount = 850;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustSpeeds = [];
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 8;
    dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 7;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 5;
    dustSpeeds.push(0.001 + Math.random() * 0.004);
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
  const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({
    color: 0x8d83cf, size: 0.012, transparent: true, opacity: 0.58,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  scene.add(dust);

  // Soft central glow.
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0x7651d9, transparent: true, opacity: 0.045 })
  );
  brain.add(glow);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  container.addEventListener("pointermove", event => {
    const rect = container.getBoundingClientRect();
    pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 0.65;
    pointer.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 0.45;
  });
  container.addEventListener("pointerleave", () => { pointer.tx = 0; pointer.ty = 0; });

  function resize() {
    const width = container.clientWidth || 1;
    const height = container.clientHeight || 1;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    pointer.x += (pointer.tx - pointer.x) * 0.035;
    pointer.y += (pointer.ty - pointer.y) * 0.035;
    if (!reducedMotion) {
      brain.rotation.y = t * 0.10 + pointer.x;
      brain.rotation.x = Math.sin(t * 0.22) * 0.08 + pointer.y;
      brain.rotation.z = Math.sin(t * 0.16) * 0.025;
      brain.position.y = Math.sin(t * 0.7) * 0.07;
      dust.rotation.y = t * 0.012;
      dust.rotation.x = Math.sin(t * 0.08) * 0.04;
      glow.scale.setScalar(1 + Math.sin(t * 1.4) * 0.035);
    }
    renderer.render(scene, camera);
  }
  animate();

  // Clean up the WebGL renderer if the page is unloaded.
  window.addEventListener("beforeunload", () => {
    observer.disconnect();
    renderer.dispose();
  });
}


// Scroll reveals and subtle pointer-responsive depth for the visual cards.
const revealTargets = document.querySelectorAll(
  ".section-heading, .feature-card, .tech-copy, .tech-row, .insight-card, .about-orb, .about-copy, .final-cta > *"
);
if (!reducedMotion && "IntersectionObserver" in window) {
  document.documentElement.classList.add("reveal-ready");
  revealTargets.forEach((element, index) => {
    element.classList.add("reveal-item");
    element.style.transitionDelay = `${(index % 4) * 75}ms`;
  });
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  revealTargets.forEach(element => revealObserver.observe(element));
} else {
  revealTargets.forEach(element => element.classList.add("is-visible"));
}

if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.querySelectorAll(".feature-card, .insight-card").forEach(card => {
    card.addEventListener("pointermove", event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty("--spot-x", `${x * 100}%`);
      card.style.setProperty("--spot-y", `${y * 100}%`);
      const tiltX = (0.5 - y) * 3.5;
      const tiltY = (x - 0.5) * 4;
      card.style.transform = `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
      card.style.setProperty("--spot-x", "50%");
      card.style.setProperty("--spot-y", "50%");
    });
  });
}


// Direct 3D parallax for the artwork itself (not only its surrounding card).
if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const depthTargets = document.querySelectorAll(
    ".feature-art, .wide-art, .insight-graphic, .about-orb"
  );
  depthTargets.forEach(art => {
    art.addEventListener("pointermove", event => {
      const rect = art.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const rotateX = (0.5 - y) * 11;
      const rotateY = (x - 0.5) * 13;
      art.style.setProperty("--art-x", `${x * 100}%`);
      art.style.setProperty("--art-y", `${y * 100}%`);
      art.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px) scale(1.025)`;
    });
    art.addEventListener("pointerleave", () => {
      art.style.transform = "";
      art.style.setProperty("--art-x", "50%");
      art.style.setProperty("--art-y", "50%");
    });
  });
}
