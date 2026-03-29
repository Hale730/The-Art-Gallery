# The Art Gallery

A minimal art-based website with one button that routes to a random painting page and a small uncanny interaction.

## Run

Use any static server from the project root.

Examples:

- `python -m http.server 8080`
- `npx serve .`

Open `http://localhost:8080`.

## Structure

- `index.html` - app shell
- `style.css` - visual style and layout
- `js/app.js` - route rendering
- `js/router.js` - hash route parsing/navigation helpers
- `js/data/paintings.js` - painting registry array
- `js/views/home.js` - home page view
- `js/views/painting.js` - painting page view
- `js/interactions/sonOfManApple.js` - draggable/falling apple interaction
- `js/utils/whiteToAlpha.js` - runtime white-pixel removal for apple overlays
- `assets/paintings/Apple_Man.png` - Son of Man base image
- `assets/interactables/Apple 1.png ... Apple 4.png` - apple overlay variations

## Add A Second Painting

1. Add a new folder in `assets/paintings/<new-slug>/` with artwork files.
2. Add a new object to `paintings` in `js/data/paintings.js`:

```js
{
  slug: "new-work",
  title: "New Work",
  artist: "Artist Name",
  year: 1900,
  interaction: "none",
  assets: {
    base: "./assets/paintings/new-work/painting-base.jpg"
  },
  display: {
    ratio: 16 / 9
  }
}
```

3. If it needs custom behavior, create a new interaction module in `js/interactions/` and mount it from `js/views/painting.js`.
