import { getPaintingBySlug, pickRandomPainting } from "../data/paintings.js";
import { mountFallingAppleInteraction } from "../interactions/sonOfManApple.js";
import { mountMeltingClockInteraction } from "../interactions/meltingClock.js";
import { getWhiteToAlphaImage } from "../utils/whiteToAlpha.js";
import { goHome, goToPainting } from "../router.js";

let unmountInteraction = null;
let renderToken = 0;

export function clearPaintingView() {
  renderToken += 1;
  if (unmountInteraction) {
    unmountInteraction();
    unmountInteraction = null;
  }
}

export function renderPaintingView(root, slug) {
  clearPaintingView();
  const painting = getPaintingBySlug(slug);

  if (!painting) {
    renderMissingPainting(root);
    return;
  }

  const currentRenderToken = renderToken;
  if (painting.slug === "son-of-man") {
    renderSonOfManView(root, painting, currentRenderToken);
    return;
  }

  if (painting.slug === "persistence-of-memory") {
    renderDaliView(root, painting, currentRenderToken);
    return;
  }

  const hasFallingApple = painting.interaction === "falling-apple";
  const hasMeltingClock = painting.interaction === "melting-clock";
  let interactionLayer = "";
  if (hasFallingApple) {
    interactionLayer = `
        <div class="apple-layer" aria-hidden="true">
          <img class="apple apple-back" data-role="apple-back" alt="" />
          <img class="apple apple-front" data-role="apple-front" alt="" />
        </div>
      `;
  }

  if (hasMeltingClock) {
    interactionLayer = `
        <div class="clock-layer" aria-hidden="true">
          <div class="clock-anchor" data-role="clock-anchor">
            <img class="clock-draggable" data-role="clock-draggable" alt="" />
          </div>
        </div>
      `;
  }

  const view = document.createElement("main");
  view.className = "painting-view";
  view.innerHTML = buildPaintingTemplate(painting, { interactionLayer });

  const paintingImage = view.querySelector('[data-role="painting-image"]');
  const fallback = view.querySelector('[data-role="painting-placeholder"]');

  paintingImage.src = painting.image ?? "";
  paintingImage.alt = `${painting.title} by ${painting.artist}`;
  paintingImage.addEventListener("error", () => {
    fallback.hidden = false;
  });
  paintingImage.addEventListener("load", () => {
    fallback.hidden = true;
  });

  view.querySelectorAll('[data-action="home"]').forEach((element) => {
    element.addEventListener("click", (event) => {
      event.preventDefault();
      goHome();
    });
  });

  const anotherButton = view.querySelector('[data-action="another"]');
  anotherButton?.addEventListener("click", (event) => {
    event.preventDefault();
    const nextPainting = pickRandomPainting(painting.slug);
    if (nextPainting) {
      goToPainting(nextPainting.slug);
    }
  });

  root.replaceChildren(view);

  if (hasFallingApple) {
    void setupFallingApple(view, painting, currentRenderToken);
    return;
  }

  if (hasMeltingClock) {
    setupMeltingClock(view, painting);
  }
}

function renderSonOfManView(root, painting, currentRenderToken) {
  const ratio = painting.display?.ratio ?? (1366 / 768);
  const view = document.createElement("main");
  view.className = "painting-view painting-view--minimal";
  view.innerHTML = `
    <a href="#/" class="back-corner" data-action="home">Back</a>
    <div class="stage-wrap">
      <section class="painting-stage" data-role="painting-stage" style="--painting-ratio-number: ${ratio}">
        <div class="apple-layer" aria-hidden="true">
          <img class="apple apple-back" data-role="apple-back" alt="" />
          <img class="apple apple-front" data-role="apple-front" alt="" />
        </div>
      </section>
    </div>
  `;

  view.querySelector('[data-action="home"]').addEventListener("click", (event) => {
    event.preventDefault();
    goHome();
  });

  root.replaceChildren(view);

  const stage = view.querySelector('[data-role="painting-stage"]');
  void applySceneBackground(stage, painting, currentRenderToken, "assets/paintings/Apple_Man.png");
  void setupFallingApple(view, painting, currentRenderToken);
}

function renderDaliView(root, painting, currentRenderToken) {
  const ratio = painting.display?.ratio ?? (1366 / 768);
  const view = document.createElement("main");
  view.className = "painting-view painting-view--minimal";
  view.innerHTML = `
    <a href="#/" class="back-corner" data-action="home">Back</a>
    <div class="stage-wrap">
      <section class="painting-stage" data-role="painting-stage" style="--painting-ratio-number: ${ratio}">
        <div class="clock-layer" aria-hidden="true">
          <div class="clock-anchor" data-role="clock-anchor">
            <img class="clock-draggable" data-role="clock-draggable" alt="" />
          </div>
        </div>
      </section>
    </div>
  `;

  view.querySelector('[data-action="home"]').addEventListener("click", (event) => {
    event.preventDefault();
    goHome();
  });

  root.replaceChildren(view);

  const stage = view.querySelector('[data-role="painting-stage"]');
  void applySceneBackground(stage, painting, currentRenderToken, "assets/paintings/Dali.png");
  setupMeltingClock(view, painting);
}

function renderMissingPainting(root) {
  const view = document.createElement("main");
  view.className = "not-found";
  view.innerHTML = `
    <section>
      <h1 class="site-title">The Art Gallery</h1>
      <p>This room is not open yet.</p>
      <a class="ghost-link" href="#/" data-action="back-home">Return Home</a>
    </section>
  `;
  view.querySelector('[data-action="back-home"]').addEventListener("click", (event) => {
    event.preventDefault();
    goHome();
  });
  root.replaceChildren(view);
}

function buildPaintingTemplate(painting, { interactionLayer }) {
  const ratio = painting.display?.ratio ?? 0.75;
  return `
    <div class="stage-wrap">
      <section class="painting-stage" data-role="painting-stage" style="--painting-ratio-number: ${ratio}">
        <img class="painting-image" data-role="painting-image" alt="" />
        <div class="painting-placeholder" data-role="painting-placeholder" hidden>
          <p>Artwork file not found.</p>
        </div>
        ${interactionLayer}
      </section>
    </div>
    <footer class="painting-meta">
      <div class="painting-caption">
        <h2 class="painting-title">${painting.title}</h2>
        <p class="painting-artist">${painting.artist}, ${painting.year}</p>
      </div>
      <nav class="ghost-links">
        <a href="#/" class="ghost-link" data-action="home">Home</a>
        <a href="#/" class="ghost-link" data-action="another">Another Painting</a>
      </nav>
    </footer>
  `;
}

async function setupFallingApple(view, painting, currentRenderToken) {
  const stage = view.querySelector('[data-role="painting-stage"]');
  const backApple = view.querySelector('[data-role="apple-back"]');
  const frontApple = view.querySelector('[data-role="apple-front"]');
  if (!stage || !backApple || !frontApple) {
    return;
  }

  const applePool = painting.assets.apples?.length
    ? painting.assets.apples
    : (painting.assets.apple ? [painting.assets.apple] : []);

  if (!applePool.length) {
    return;
  }

  const overlayResults = await Promise.allSettled(
    applePool.map((source) => getWhiteToAlphaImage(source)),
  );

  if (currentRenderToken !== renderToken || !view.isConnected) {
    return;
  }

  const overlays = overlayResults.map((result, index) => {
    if (result.status === "fulfilled") {
      return result.value;
    }
    return { src: applePool[index] };
  }).filter((overlay) => overlay?.src);

  if (!overlays.length) {
    return;
  }

  frontApple.src = overlays[0].src;
  backApple.src = (overlays[1] ?? overlays[0]).src;
  unmountInteraction = mountFallingAppleInteraction(stage, {
    overlays,
  });
}

function setupMeltingClock(view, painting) {
  const stage = view.querySelector('[data-role="painting-stage"]');
  const clockOverlay = view.querySelector('[data-role="clock-draggable"]');
  if (!stage || !clockOverlay) {
    return;
  }

  clockOverlay.src = painting.assets.overlay ?? "";
  unmountInteraction = mountMeltingClockInteraction(stage, painting.clock ?? {});
}

async function applySceneBackground(stage, painting, currentRenderToken, fallbackRelativePath) {
  if (!stage) {
    return;
  }

  const candidates = getBackgroundCandidates(painting, fallbackRelativePath);
  const source = await pickFirstLoadableImage(candidates);
  if (currentRenderToken !== renderToken || !stage.isConnected) {
    return;
  }

  if (source) {
    stage.style.backgroundColor = "#000";
    stage.style.backgroundImage = `url("${source}")`;
    stage.style.backgroundPosition = "center";
    stage.style.backgroundSize = "cover";
    stage.style.backgroundRepeat = "no-repeat";
  } else {
    stage.style.background = "#000";
  }
}

function getBackgroundCandidates(painting, fallbackRelativePath) {
  const candidates = [];
  if (painting.image) {
    candidates.push(painting.image);
  }

  if (fallbackRelativePath) {
    candidates.push(fallbackRelativePath);
  }

  if (painting.localImagePath) {
    const localFileUrl = windowsPathToFileUrl(painting.localImagePath);
    if (localFileUrl) {
      candidates.push(localFileUrl);
    }
  }

  return [...new Set(candidates)];
}

function windowsPathToFileUrl(pathValue) {
  if (!pathValue) {
    return "";
  }

  const normalized = pathValue.replace(/\\/g, "/");
  if (!/^[A-Za-z]:\//.test(normalized)) {
    return "";
  }

  return `file:///${encodeURI(normalized)}`;
}

async function pickFirstLoadableImage(candidates) {
  for (const source of candidates) {
    const canLoad = await testImageSource(source);
    if (canLoad) {
      return source;
    }
  }
  return "";
}

function testImageSource(source) {
  return new Promise((resolve) => {
    const image = new Image();
    const timeout = window.setTimeout(() => finish(false), 2500);

    function finish(result) {
      window.clearTimeout(timeout);
      image.onload = null;
      image.onerror = null;
      resolve(result);
    }

    image.onload = () => finish(true);
    image.onerror = () => finish(false);
    image.src = source;
  });
}
