const RETURN_EASING = "cubic-bezier(0.16, 1, 0.3, 1)";
const DEFAULTS = {
  anchorXPercent: 50,
  anchorYPercent: 28,
  stretchPerPixel: 0.0039,
  maxStretch: 0.5,
};

export function mountMeltingClockInteraction(stage, config = {}) {
  const anchor =
    stage.querySelector('[data-role="clock-anchor"]') ??
    stage.querySelector(".clock-anchor");
  const clock = stage.querySelector('[data-role="clock-draggable"]');
  if (!anchor || !clock) {
    return () => {};
  }

  const settings = { ...DEFAULTS, ...config };
  const state = {
    dragging: false,
    pointerId: null,
    startX: 0,
    startY: 0,
  };

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function layoutToAnchor() {
    const rect = stage.getBoundingClientRect();
    const anchorX = (rect.width * settings.anchorXPercent) / 100;
    const anchorY = (rect.height * settings.anchorYPercent) / 100;

    anchor.style.left = `${anchorX}px`;
    anchor.style.top = `${anchorY}px`;

    clock.style.width = `${rect.width}px`;
    clock.style.height = `${rect.height}px`;
    clock.style.left = `${-anchorX}px`;
    clock.style.top = `${-anchorY}px`;
    clock.style.transformOrigin = `${anchorX}px ${anchorY}px`;
  }

  function applyTransform(dy) {
    const downward = Math.max(0, dy);
    const stretch = clamp(
      downward * settings.stretchPerPixel,
      0,
      settings.maxStretch,
    );
    const scaleY = 1 + stretch;
    const scaleX = 1;

    clock.style.transform = `
      scale(${scaleX}, ${scaleY})
    `;
  }

  function resetTransform() {
    clock.style.transition = `transform 680ms ${RETURN_EASING}`;
    clock.style.transform = "translate3d(0, 0, 0) rotate(0deg) skewX(0deg) scale(1, 1)";
    window.setTimeout(() => {
      clock.style.transition = "";
    }, 720);
  }

  function releasePointer(pointerId) {
    if (pointerId !== null && clock.hasPointerCapture(pointerId)) {
      clock.releasePointerCapture(pointerId);
    }
    state.dragging = false;
    state.pointerId = null;
    clock.classList.remove("dragging");
  }

  function onPointerDown(event) {
    state.dragging = true;
    state.pointerId = event.pointerId;
    state.startX = event.clientX;
    state.startY = event.clientY;
    clock.classList.add("dragging");
    clock.style.transition = "";
    clock.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event) {
    if (!state.dragging || event.pointerId !== state.pointerId) {
      return;
    }

    const dy = event.clientY - state.startY;
    applyTransform(dy);
  }

  function onPointerUp(event) {
    if (!state.dragging || event.pointerId !== state.pointerId) {
      return;
    }

    releasePointer(event.pointerId);
    resetTransform();
  }

  function onPointerCancel(event) {
    if (!state.dragging || event.pointerId !== state.pointerId) {
      return;
    }

    releasePointer(event.pointerId);
    resetTransform();
  }

  function onLostCapture() {
    if (!state.dragging) {
      return;
    }

    state.dragging = false;
    state.pointerId = null;
    clock.classList.remove("dragging");
    resetTransform();
  }

  layoutToAnchor();
  window.addEventListener("resize", layoutToAnchor);
  clock.addEventListener("pointerdown", onPointerDown);
  clock.addEventListener("pointermove", onPointerMove);
  clock.addEventListener("pointerup", onPointerUp);
  clock.addEventListener("pointercancel", onPointerCancel);
  clock.addEventListener("lostpointercapture", onLostCapture);

  return () => {
    if (state.pointerId !== null && clock.hasPointerCapture(state.pointerId)) {
      clock.releasePointerCapture(state.pointerId);
    }

    window.removeEventListener("resize", layoutToAnchor);
    clock.removeEventListener("pointerdown", onPointerDown);
    clock.removeEventListener("pointermove", onPointerMove);
    clock.removeEventListener("pointerup", onPointerUp);
    clock.removeEventListener("pointercancel", onPointerCancel);
    clock.removeEventListener("lostpointercapture", onLostCapture);
  };
}
