# Project Titan — Rise of the Multiverse

A self-contained, browser-based 3D superhero action game built with Three.js. It uses procedural geometry and synthesized Web Audio; it does not need a build system or external asset downloads.

## Run the game

1. Extract this ZIP completely.
2. Open the `PROJECT_TITAN_2` folder in VS Code.
3. Install the **Live Server** extension if you do not already have it.
4. Right-click `index.html` and choose **Open with Live Server**.
5. Use the game in a current desktop version of Chrome or Edge. Hardware acceleration / WebGL must be enabled.

You can also run a local server from the project folder:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Controls

| Input | Action |
|---|---|
| W / A / S / D | Move |
| Mouse | Look around |
| Mouse wheel | Camera zoom |
| Space | Jump; double-tap to toggle flight |
| Hold Space / C | Fly up / down |
| Shift | Sprint / boost |
| Left click | Punch |
| Right click | Aim |
| F | Energy blast |
| G | Ground slam |
| R | Energy shield |
| Q | Ultimate (unlocks at level 2) |
| E | Activate a beacon / interact |
| Esc or P | Pause |

Click the game after returning to it if the browser releases mouse capture. The game also pauses when its tab is hidden.

## Progress and settings

Mission progress, score, XP, and settings are stored locally in your browser (`localStorage`). Clearing browser site data will remove those saves. Each 300 XP grants a level, increasing damage and maximum health.

## What was improved in this repair

- Reworked the page structure and responsive HUD/menu styling, including a viewport meta tag and clearer mobile-sized HUD layout.
- Added a readable WebGL startup error instead of failing with an unexplained blank screen.
- Removed the unexpected pause that could happen whenever pointer lock was lost; Esc/P and tab hiding still pause the game.
- Added clearer mouse-capture feedback and prevented gameplay keys from scrolling the page.
- Moved mission beacons away from building collision footprints so they can be reached and activated.
- Added beacon glow/ground rings and safer enemy spawn placement to reduce enemies appearing inside buildings.
- Reset camera, combat, and flight state consistently when a mission starts.
- Kept all game assets local; no CDN or network dependency is required.

## Troubleshooting

- **Black screen / WebGL error:** enable browser hardware acceleration, update the graphics driver, and try current Chrome or Edge.
- **No sound:** click a menu button once, check Settings, and make sure the browser tab is not muted. Browsers require a user gesture before audio can start.
- **Low frame rate:** open Settings and switch Graphics to Low.
- **Mouse look not working:** click inside the game to let the browser capture the mouse. Some browsers or embedded previews block pointer lock; use Live Server in a normal browser tab.
- **Save missing:** saves are local to the browser profile and origin used to launch the game.

## Project files

- `index.html` — page entry point
- `style.css` — menus and HUD
- `src/game.js` — player, missions, enemies, combat, camera, save system
- `src/world.js` — procedural city and shared 3D helpers
- `src/audio.js` — synthesized music and sound effects
- `lib/three.min.js` — bundled Three.js library
- `lib/THREE-LICENSE` — Three.js license

## Current scope

The game is designed for desktop keyboard and mouse. It currently does not include touch controls, pedestrians, story cinematics, external character models, or a separate upgrade shop.
