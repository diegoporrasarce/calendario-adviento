# Pixel-art advent calendar

**English** · [Español](README.es.md) · **[▶ Play now](https://diegoporrasarce.github.io/calendario-adviento/)**

<p align="center">
  <img src="docs/screenshots/edificio.png" width="420" alt="The building">
  <img src="docs/screenshots/minijuego.png" width="420" alt="Day 1 mini-game">
</p>

A web game made as a Christmas present (in Spanish): a six-floor pixel-art building with 24 doors. You walk around,
climb the stairs and open one door per day of December. **Behind each door there is a different mini-game**, and
together they tell a story that ends with a chase across the rooftops on the 24th.

## Highlights

- **24 hand-made mini-games** (puzzles, platforming, memory, a word search, a sleigh ride…), each one loaded only
  when its door is opened.
- **Shared mini-game engine** (`juegos/comun.js`): a scaled 320×240 canvas, unified input (keyboard, touch,
  on-screen D-pad or joystick), title/defeat/win screens, retries, a "skip" button and a pixel font.
- **All sound generated in code** with the Web Audio API: background music, a different public-domain or original
  carol for each mini-game, sound effects and character voices. No audio files.
- **Plays on desktop and mobile** (touch controls, landscape mode, fullscreen).
- Doors unlock by date and progress is saved in `localStorage`; a debug mode lets you simulate any day.
- **Vanilla HTML, CSS and JavaScript**: no framework, no build step, deployed on GitHub Pages.

## Controls

| Key | Action |
|---|---|
| ← / → | Walk |
| ↑ / ↓ (at the staircase) | Go up or down a floor |
| Space / Enter | Open a door |
| Esc | Close / exit fullscreen |

On mobile, touch buttons appear on screen.

## Running locally

`dias.json` is loaded with `fetch`, which browsers block on `file://`, so serve the folder with any static server:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/>. Add `?debug=1&dia=N` to simulate a date (for example `?debug=1&dia=12`) and
`&abrir=N` to open that door straight away.

## Project structure

```
index.html        Page and canvas
js/               Building, sprites, sound (Web Audio) and main loop
juegos/           One file per mini-game + the shared engine (comun.js)
dias.json         Content of each day
MINIJUEGOS.md     Story and design of every mini-game (Spanish)
```
