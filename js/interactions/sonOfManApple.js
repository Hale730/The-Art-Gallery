const DEFAULTS = {
  gravity: 2100,
  releaseMinFallSpeed: 260,
};

export function mountFallingAppleInteraction(stage, config = {}) {
  const appleFront = stage.querySelector('[data-role="apple-front"]');
  const appleBack = stage.querySelector('[data-role="apple-back"]');
  const appleLayer = stage.querySelector(".apple-layer") ?? stage;
  if (!appleFront || !appleBack) {
    return () => {};
  }

  const settings = { ...DEFAULTS, ...config };
  const overlays = normalizeOverlays(config, appleFront, appleBack);
  if (!overlays.length) {
    return () => {};
  }

  const state = {
    dragging: false,
    pointerId: null,
    startClientX: 0,
    startClientY: 0,
    startTx: 0,
    startTy: 0,
    tx: 0,
    ty: 0,
    rotation: 0,
    frontOverlay: null,
    backOverlay: null,
    fallers: [],
    rafId: 0,
    lastTick: 0,
  };

  function pickRandomOverlay(excludeSrc) {
    if (!overlays.length) {
      return null;
    }

    if (overlays.length === 1) {
      return overlays[0];
    }

    let candidate = overlays[Math.floor(Math.random() * overlays.length)];
    let guard = 0;
    while (excludeSrc && candidate.src === excludeSrc && guard < 8) {
      candidate = overlays[Math.floor(Math.random() * overlays.length)];
      guard += 1;
    }
    return candidate;
  }

  function paintFront() {
    appleFront.style.transform = `translate3d(${state.tx}px, ${state.ty}px, 0) rotate(${state.rotation}deg)`;
  }

  function applyStackSources() {
    if (state.frontOverlay?.src) {
      appleFront.src = state.frontOverlay.src;
    }

    if (state.backOverlay?.src) {
      appleBack.src = state.backOverlay.src;
    } else if (state.frontOverlay?.src) {
      appleBack.src = state.frontOverlay.src;
    }
  }

  function resetFrontPose() {
    state.tx = 0;
    state.ty = 0;
    state.rotation = 0;
    appleFront.style.visibility = "visible";
    paintFront();
  }

  function ensureStack() {
    if (!state.frontOverlay) {
      state.frontOverlay = pickRandomOverlay();
    }

    if (!state.backOverlay) {
      state.backOverlay = pickRandomOverlay(state.frontOverlay?.src);
    }

    applyStackSources();
    resetFrontPose();
  }

  function pointHitsApple(clientX, clientY) {
    const overlay = state.frontOverlay;
    if (!overlay?.alphaMap || !overlay.width || !overlay.height) {
      return true;
    }

    const rect = stage.getBoundingClientRect();
    const stageX = clientX - rect.left - state.tx;
    const stageY = clientY - rect.top - state.ty;
    if (stageX < 0 || stageY < 0 || stageX > rect.width || stageY > rect.height) {
      return false;
    }

    const imageX = Math.floor((stageX / rect.width) * overlay.width);
    const imageY = Math.floor((stageY / rect.height) * overlay.height);
    if (imageX < 0 || imageY < 0 || imageX >= overlay.width || imageY >= overlay.height) {
      return false;
    }

    const alpha = overlay.alphaMap[(imageY * overlay.width) + imageX];
    return alpha > 12;
  }

  function releasePointer(pointerId) {
    if (pointerId !== null && appleFront.hasPointerCapture(pointerId)) {
      appleFront.releasePointerCapture(pointerId);
    }

    state.dragging = false;
    state.pointerId = null;
    appleFront.classList.remove("dragging");
  }

  function spawnFallingApple() {
    const src = state.frontOverlay?.src || appleFront.src;
    if (!src) {
      return;
    }

    const faller = document.createElement("img");
    faller.className = "apple apple-falling";
    faller.alt = "";
    faller.setAttribute("aria-hidden", "true");
    faller.src = src;
    faller.style.zIndex = "7";
    faller.style.pointerEvents = "none";
    faller.style.transform = `translate3d(${state.tx}px, ${state.ty}px, 0) rotate(${state.rotation}deg)`;
    appleLayer.appendChild(faller);

    state.fallers.push({
      element: faller,
      tx: state.tx,
      ty: state.ty,
      vx: state.tx * 3.4,
      vy: Math.max(state.ty * 4.6, settings.releaseMinFallSpeed),
      rotation: state.rotation,
      rotationVelocity: (state.tx || 20) * 0.08,
    });

    const currentFrontSrc = state.frontOverlay?.src;
    state.frontOverlay = state.backOverlay ?? pickRandomOverlay(currentFrontSrc);
    state.backOverlay = pickRandomOverlay(state.frontOverlay?.src);
    applyStackSources();
    resetFrontPose();
  }

  function tickFallers(timestamp) {
    state.rafId = 0;
    if (!state.fallers.length) {
      return;
    }

    const dt = state.lastTick
      ? Math.min(0.034, (timestamp - state.lastTick) / 1000)
      : 0.016;
    state.lastTick = timestamp;

    const rect = stage.getBoundingClientRect();
    for (let i = state.fallers.length - 1; i >= 0; i -= 1) {
      const apple = state.fallers[i];
      apple.vy += settings.gravity * dt;
      apple.tx += apple.vx * dt;
      apple.ty += apple.vy * dt;
      apple.rotation += apple.rotationVelocity * dt;
      apple.element.style.transform = `translate3d(${apple.tx}px, ${apple.ty}px, 0) rotate(${apple.rotation}deg)`;

      const outOfView =
        apple.ty > rect.height * 1.7 ||
        apple.tx < -rect.width * 1.4 ||
        apple.tx > rect.width * 1.4;
      if (outOfView) {
        apple.element.remove();
        state.fallers.splice(i, 1);
      }
    }

    if (state.fallers.length) {
      state.rafId = requestAnimationFrame(tickFallers);
    }
  }

  function ensureFallLoop() {
    if (state.rafId) {
      return;
    }
    state.lastTick = performance.now();
    state.rafId = requestAnimationFrame(tickFallers);
  }

  function beginFallFromFront() {
    spawnFallingApple();
    ensureFallLoop();
  }

  function onPointerDown(event) {
    if (!pointHitsApple(event.clientX, event.clientY)) {
      return;
    }

    state.dragging = true;
    state.pointerId = event.pointerId;
    state.startClientX = event.clientX;
    state.startClientY = event.clientY;
    state.startTx = state.tx;
    state.startTy = state.ty;
    appleFront.classList.add("dragging");
    appleFront.style.transition = "";
    appleFront.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event) {
    if (!state.dragging || event.pointerId !== state.pointerId) {
      return;
    }

    const dx = event.clientX - state.startClientX;
    const dy = event.clientY - state.startClientY;
    state.tx = state.startTx + dx;
    state.ty = state.startTy + dy;
    state.rotation = state.tx * 0.03;
    paintFront();
  }

  function onPointerUp(event) {
    if (!state.dragging || event.pointerId !== state.pointerId) {
      return;
    }

    releasePointer(event.pointerId);
    beginFallFromFront();
  }

  function onPointerCancel(event) {
    if (!state.dragging || event.pointerId !== state.pointerId) {
      return;
    }

    releasePointer(event.pointerId);
    beginFallFromFront();
  }

  function onLostCapture() {
    if (!state.dragging) {
      return;
    }

    state.dragging = false;
    state.pointerId = null;
    appleFront.classList.remove("dragging");
    beginFallFromFront();
  }

  ensureStack();
  appleFront.addEventListener("pointerdown", onPointerDown);
  appleFront.addEventListener("pointermove", onPointerMove);
  appleFront.addEventListener("pointerup", onPointerUp);
  appleFront.addEventListener("pointercancel", onPointerCancel);
  appleFront.addEventListener("lostpointercapture", onLostCapture);

  return () => {
    if (state.pointerId !== null && appleFront.hasPointerCapture(state.pointerId)) {
      appleFront.releasePointerCapture(state.pointerId);
    }

    cancelAnimationFrame(state.rafId);
    state.fallers.forEach((apple) => apple.element.remove());
    state.fallers = [];
    appleFront.removeEventListener("pointerdown", onPointerDown);
    appleFront.removeEventListener("pointermove", onPointerMove);
    appleFront.removeEventListener("pointerup", onPointerUp);
    appleFront.removeEventListener("pointercancel", onPointerCancel);
    appleFront.removeEventListener("lostpointercapture", onLostCapture);
  };
}

function normalizeOverlays(config, appleFront, appleBack) {
  const provided = Array.isArray(config.overlays) ? config.overlays : [];
  const normalized = provided
    .map((overlay) => {
      if (!overlay) {
        return null;
      }

      if (typeof overlay === "string") {
        return { src: overlay };
      }

      if (typeof overlay.src === "string" && overlay.src) {
        return overlay;
      }

      return null;
    })
    .filter(Boolean);

  if (normalized.length) {
    return normalized;
  }

  const fallbacks = [];
  if (appleFront.getAttribute("src")) {
    fallbacks.push({ src: appleFront.getAttribute("src") });
  }
  if (appleBack.getAttribute("src")) {
    fallbacks.push({ src: appleBack.getAttribute("src") });
  }

  return fallbacks;
}
