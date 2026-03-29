export function getRouteFromHash(hash = window.location.hash) {
  const clean = (hash || "#/").replace(/^#/, "");

  if (!clean || clean === "/") {
    return { name: "home" };
  }

  const paintingMatch = clean.match(/^\/painting\/([^/?#]+)/i);
  if (paintingMatch) {
    return {
      name: "painting",
      slug: decodeURIComponent(paintingMatch[1]),
    };
  }

  return { name: "not-found" };
}

export function goHome() {
  window.location.hash = "#/";
}

export function goToPainting(slug) {
  window.location.hash = `#/painting/${encodeURIComponent(slug)}`;
}
