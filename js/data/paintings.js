export const paintings = [
  {
    slug: "son-of-man",
    title: "The Son of Man",
    artist: "Rene Magritte",
    year: 1964,
    interaction: "falling-apple",
    image: "/assets/paintings/Apple_Man.png",
    localImagePath: "C:\\Users\\ripti\\OneDrive\\Desktop\\The Art Gallery\\assets\\paintings\\Apple_Man.png",
    assets: {
      apples: [
        "/assets/interactables/Apple 1.png",
        "/assets/interactables/Apple 2.png",
        "/assets/interactables/Apple 3.png",
        "/assets/interactables/Apple 4.png",
      ],
    },
    display: {
      ratio: 1366 / 768,
    },
    apple: {
      detachThresholdPercent: 12,
    },
  },
  {
    slug: "persistence-of-memory",
    title: "The Persistence of Memory",
    artist: "Salvador Dali",
    year: 1931,
    interaction: "melting-clock",
    image: "/assets/paintings/Dali.png",
    localImagePath: "C:\\Users\\ripti\\OneDrive\\Desktop\\The Art Gallery\\assets\\paintings\\Dali.png",
    assets: {
      overlay: "/assets/interactables/Clock.png",
    },
    clock: {
      anchorXPercent: 38.4,
      anchorYPercent: 21.0,
      stretchPerPixel: 0.0052,
      maxStretch: 0.74,
    },
    display: {
      ratio: 1366 / 768,
    },
  },
];

export function getPaintingBySlug(slug) {
  return paintings.find((painting) => painting.slug === slug) ?? null;
}

export function pickRandomPainting(excludeSlug) {
  if (!paintings.length) {
    return null;
  }

  const pool = excludeSlug
    ? paintings.filter((painting) => painting.slug !== excludeSlug)
    : paintings;
  const source = pool.length ? pool : paintings;
  const index = Math.floor(Math.random() * source.length);
  return source[index];
}
