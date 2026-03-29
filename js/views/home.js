import { pickRandomPainting } from "../data/paintings.js";
import { goToPainting } from "../router.js";

export function renderHomeView(root) {
  const view = document.createElement("main");
  view.className = "home";
  view.innerHTML = `
    <section class="home-panel">
      <h1 class="site-title">The Art Gallery</h1>
      <p class="home-line">Some paintings watch you back if you wait.</p>
      <button class="start-button" data-action="take-me-somewhere">Take Me Somewhere</button>
    </section>
  `;

  const button = view.querySelector('[data-action="take-me-somewhere"]');
  button.addEventListener("click", () => {
    const nextPainting = pickRandomPainting();
    if (nextPainting) {
      goToPainting(nextPainting.slug);
    }
  });

  root.replaceChildren(view);
}
