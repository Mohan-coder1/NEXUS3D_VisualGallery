import * as THREE from 'three';

/**
 * Checks whether WebGL rendering is supported in the current browser.
 * @returns {boolean}
 */
function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Generates a soft circular radial sprite texture for ambient 3D particles.
 * @returns {THREE.CanvasTexture}
 */
function createParticleTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.32, 'rgba(255, 255, 255, 0.72)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Initializes the interactive Three.js 3D hero scene with floating photography
 * frames, dual-depth ambient particles, mouse-responsive camera parallax,
 * raycasted hover/click inspection, visibility pausing, and WebGL fallback.
 */
export function initHeroScene({
  container,
  heroSection,
  items,
  onCardSelect,
  onCardHover,
  onFallback
}) {
  if (!container || !isWebGLAvailable()) {
    onFallback?.();
    return { dispose: () => {} };
  }

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isMobileViewport = () => window.innerWidth < 768;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    onFallback?.();
    return { dispose: () => {} };
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / Math.max(1, container.clientHeight),
    0.1,
    100
  );
  camera.position.set(0, 0, 12.2);

  const updatePixelRatio = () => {
    const cap = isMobileViewport() ? 1.4 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
  };
  updatePixelRatio();
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  // Subtle ambient & directional rim lights
  const ambientLight = new THREE.AmbientLight(0xf8fafc, 0.75);
  const violetLight = new THREE.PointLight(0x8b5cf6, 14, 24);
  violetLight.position.set(-4, 3, 6);
  const cyanLight = new THREE.PointLight(0x22d3ee, 12, 24);
  cyanLight.position.set(6, -2, 7);
  scene.add(ambientLight, violetLight, cyanLight);

  // Particle System
  const particleSprite = createParticleTexture();
  const particleCount = isMobileViewport() ? 130 : 380;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const palette = [
    new THREE.Color('#8B5CF6'),
    new THREE.Color('#22D3EE'),
    new THREE.Color('#F8FAFC')
  ];

  for (let i = 0; i < particleCount; i += 1) {
    positions[i * 3] = (Math.random() - 0.45) * 22;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 13;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2;

    const c = palette[i % palette.length];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const particleMat = new THREE.PointsMaterial({
    size: isMobileViewport() ? 0.14 : 0.12,
    map: particleSprite,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const particleCloud = new THREE.Points(particleGeo, particleMat);
  scene.add(particleCloud);

  // Floating 3D Photography Cards
  const cardCluster = new THREE.Group();
  scene.add(cardCluster);

  const desktopLayouts = [
    { pos: [1.85, 1.55, 1.2], rot: [0.06, -0.22, 0.03], w: 2.28, h: 1.52 },
    { pos: [4.85, 1.35, -0.3], rot: [-0.04, -0.32, -0.03], w: 1.65, h: 2.18 },
    { pos: [1.95, -1.55, 0.65], rot: [-0.08, -0.18, 0.03], w: 2.32, h: 1.55 },
    { pos: [4.75, -1.85, -1.05], rot: [0.06, -0.28, -0.03], w: 2.15, h: 1.48 },
    { pos: [3.35, 2.65, -2.65], rot: [0.1, -0.2, 0.02], w: 2.05, h: 1.38 },
    { pos: [6.25, -0.1, -2.4], rot: [0.03, -0.38, -0.04], w: 1.72, h: 2.22 }
  ];

  const mobileLayouts = [
    { pos: [0.85, 1.75, -2.4], rot: [0.06, -0.18, 0.03], w: 2.0, h: 1.45 },
    { pos: [-0.95, -1.8, -2.8], rot: [-0.06, 0.18, -0.03], w: 1.9, h: 1.4 },
    { pos: [1.35, -0.9, -3.6], rot: [0.04, -0.22, 0.02], w: 1.75, h: 2.1 }
  ];

  const activeLayouts = isMobileViewport() ? mobileLayouts : desktopLayouts;
  const loader = new THREE.TextureLoader();
  const cardGroups = [];
  const raycastTargets = [];
  const disposables = [particleGeo, particleMat, particleSprite];

  activeLayouts.forEach((layout, idx) => {
    const item = items[idx % items.length];
    if (!item) return;

    const group = new THREE.Group();
    group.position.set(...layout.pos);
    group.rotation.set(...layout.rot);

    // Photo Front Plane
    const photoGeo = new THREE.PlaneGeometry(layout.w, layout.h);
    const photoMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: isMobileViewport() ? 0.55 : 0.95
    });
    const photoMesh = new THREE.Mesh(photoGeo, photoMat);
    photoMesh.userData.cardGroup = group;

    loader.load(item.src, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      photoMat.map = tex;
      photoMat.needsUpdate = true;
      disposables.push(tex);
      if (reducedMotionQuery.matches) {
        renderer.render(scene, camera);
      }
    });

    // Subtle dark glass backing plate
    const backingGeo = new THREE.PlaneGeometry(layout.w + 0.14, layout.h + 0.14);
    const backingMat = new THREE.MeshBasicMaterial({
      color: 0x11131b,
      transparent: true,
      opacity: isMobileViewport() ? 0.45 : 0.85
    });
    const backingMesh = new THREE.Mesh(backingGeo, backingMat);
    backingMesh.position.z = -0.03;

    // Luminous Violet / Cyan Rim Frame
    const rimGeo = new THREE.EdgesGeometry(
      new THREE.PlaneGeometry(layout.w + 0.16, layout.h + 0.16)
    );
    const rimColor = idx % 2 === 0 ? 0x8b5cf6 : 0x22d3ee;
    const rimMat = new THREE.LineBasicMaterial({
      color: rimColor,
      transparent: true,
      opacity: isMobileViewport() ? 0.35 : 0.65
    });
    const rimLines = new THREE.LineSegments(rimGeo, rimMat);
    rimLines.position.z = 0.015;

    group.add(backingMesh, photoMesh, rimLines);
    group.userData = {
      item,
      basePos: new THREE.Vector3(...layout.pos),
      baseRot: new THREE.Euler(...layout.rot),
      phase: idx * 1.15,
      speed: 0.45 + (idx % 3) * 0.12,
      hoverMix: 0,
      rimMat,
      baseOpacity: isMobileViewport() ? 0.35 : 0.65
    };

    cardCluster.add(group);
    cardGroups.push(group);
    raycastTargets.push(photoMesh);
    disposables.push(photoGeo, photoMat, backingGeo, backingMat, rimGeo, rimMat);
  });

  // Pointer & Raycaster State
  const pointer = new THREE.Vector2(0, 0);
  const targetParallax = new THREE.Vector2(0, 0);
  const raycaster = new THREE.Raycaster();
  let hoveredGroup = null;
  let pointerDownPos = { x: 0, y: 0 };

  const updatePointer = (event) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    pointer.set(x, y);
    targetParallax.set(x, y);
  };

  const handlePointerMove = (event) => {
    if (reducedMotionQuery.matches) return;
    updatePointer(event);

    if (!isMobileViewport()) {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(raycastTargets, false);
      const hitGroup = hits.length > 0 ? hits[0].object.userData.cardGroup : null;

      if (hitGroup !== hoveredGroup) {
        hoveredGroup = hitGroup;
        renderer.domElement.style.cursor = hoveredGroup ? 'pointer' : '';
        onCardHover?.(hoveredGroup ? hoveredGroup.userData.item : null);
      }
    }
  };

  const handlePointerDown = (event) => {
    pointerDownPos = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event) => {
    const moved = Math.hypot(
      event.clientX - pointerDownPos.x,
      event.clientY - pointerDownPos.y
    );
    if (moved > 8 || isMobileViewport()) return;

    updatePointer(event);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(raycastTargets, false);
    if (hits.length > 0) {
      const hitItem = hits[0].object.userData.cardGroup?.userData?.item;
      if (hitItem) {
        onCardSelect?.(hitItem);
      }
    }
  };

  const handlePointerLeave = () => {
    targetParallax.set(0, 0);
    if (hoveredGroup) {
      hoveredGroup = null;
      renderer.domElement.style.cursor = '';
      onCardHover?.(null);
    }
  };

  heroSection.addEventListener('pointermove', handlePointerMove, { passive: true });
  heroSection.addEventListener('pointerdown', handlePointerDown, { passive: true });
  heroSection.addEventListener('pointerup', handlePointerUp, { passive: true });
  heroSection.addEventListener('pointerleave', handlePointerLeave);

  // Resize Handler
  const handleResize = () => {
    const w = container.clientWidth;
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    updatePixelRatio();
    renderer.setSize(w, h);
    if (reducedMotionQuery.matches) {
      renderer.render(scene, camera);
    }
  };
  window.addEventListener('resize', handleResize);

  // Context Loss Guard
  const handleContextLost = (event) => {
    event.preventDefault();
    stopLoop();
    onFallback?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

  // Animation Loop + Tab Visibility & IntersectionObserver Pause
  let rafId = null;
  let isHeroVisible = true;
  let isDisposed = false;
  const clock = new THREE.Clock();

  const tick = () => {
    if (isDisposed || document.hidden || !isHeroVisible || reducedMotionQuery.matches) {
      rafId = null;
      return;
    }

    const elapsed = clock.getElapsedTime();

    // Smooth camera parallax
    const camTargetX = targetParallax.x * 0.65;
    const camTargetY = targetParallax.y * 0.38;
    camera.position.x += (camTargetX - camera.position.x) * 0.05;
    camera.position.y += (camTargetY - camera.position.y) * 0.05;
    camera.lookAt(isMobileViewport() ? 0 : 0.7, 0, 0);

    // Subtle cluster rotation
    cardCluster.rotation.y += (targetParallax.x * 0.08 - cardCluster.rotation.y) * 0.04;
    cardCluster.rotation.x += (-targetParallax.y * 0.05 - cardCluster.rotation.x) * 0.04;

    // Gentle particle drift
    particleCloud.rotation.y = elapsed * 0.025;
    particleCloud.rotation.x = Math.sin(elapsed * 0.12) * 0.04;

    // Card floating + hover depth elevation
    for (const group of cardGroups) {
      const data = group.userData;
      const isHovered = group === hoveredGroup;
      data.hoverMix += ((isHovered ? 1 : 0) - data.hoverMix) * 0.1;

      const bobY = Math.sin(elapsed * data.speed + data.phase) * 0.16;
      const bobX = Math.cos(elapsed * (data.speed * 0.7) + data.phase) * 0.07;

      group.position.x = data.basePos.x + bobX;
      group.position.y = data.basePos.y + bobY;
      group.position.z = data.basePos.z + data.hoverMix * 0.65;

      group.rotation.x =
        data.baseRot.x + Math.sin(elapsed * 0.4 + data.phase) * 0.03 * (1 - data.hoverMix);
      group.rotation.y =
        data.baseRot.y + Math.cos(elapsed * 0.35 + data.phase) * 0.04 * (1 - data.hoverMix);

      data.rimMat.opacity = data.baseOpacity + data.hoverMix * 0.35;
    }

    renderer.render(scene, camera);
    rafId = window.requestAnimationFrame(tick);
  };

  const startLoop = () => {
    if (isDisposed || rafId !== null || document.hidden || !isHeroVisible) return;
    if (reducedMotionQuery.matches) {
      renderer.render(scene, camera);
      return;
    }
    clock.start();
    rafId = window.requestAnimationFrame(tick);
  };

  const stopLoop = () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const handleVisibilityChange = () => {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  };
  document.addEventListener('visibilitychange', handleVisibilityChange);

  const observer = new IntersectionObserver(
    (entries) => {
      isHeroVisible = entries[0]?.isIntersecting ?? true;
      if (isHeroVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    },
    { threshold: 0.05 }
  );
  observer.observe(heroSection);

  const handleMotionChange = () => {
    if (reducedMotionQuery.matches) {
      stopLoop();
      renderer.render(scene, camera);
    } else {
      startLoop();
    }
  };
  reducedMotionQuery.addEventListener('change', handleMotionChange);

  // Start rendering
  startLoop();

  return {
    dispose: () => {
      isDisposed = true;
      stopLoop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      reducedMotionQuery.removeEventListener('change', handleMotionChange);
      heroSection.removeEventListener('pointermove', handlePointerMove);
      heroSection.removeEventListener('pointerdown', handlePointerDown);
      heroSection.removeEventListener('pointerup', handlePointerUp);
      heroSection.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
