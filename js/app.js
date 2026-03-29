import { getRouteFromHash, goHome } from "./router.js";
import { renderHomeView } from "./views/home.js";
import { clearPaintingView, renderPaintingView } from "./views/painting.js";

const root = document.getElementById("app");

function renderNotFound() {
  clearPaintingView();

  const view = document.createElement("main");
  view.className = "not-found";
  view.innerHTML = `
    <section>
      <h1 class="site-title">The Art Gallery</h1>
      <p>The hallway bends. The page does not exist.</p>
      <a class="ghost-link" href="#/" data-action="back-home">Return Home</a>
    </section>
  `;

  view.querySelector('[data-action="back-home"]').addEventListener("click", (event) => {
    event.preventDefault();
    goHome();
  });

  root.replaceChildren(view);
}

function renderCurrentRoute() {
  const route = getRouteFromHash(window.location.hash);

  if (route.name === "home") {
    clearPaintingView();
    renderHomeView(root);
    return;
  }

  if (route.name === "painting") {
    renderPaintingView(root, route.slug);
    return;
  }

  renderNotFound();
}

window.addEventListener("hashchange", renderCurrentRoute);
window.addEventListener("DOMContentLoaded", () => {
  if (!window.location.hash) {
    window.location.hash = "#/";
    return;
  }
  renderCurrentRoute();
});
