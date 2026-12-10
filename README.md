# Bassmate 🎸

> **Free interactive fretboard explorer for bass guitar** — works in the browser, installs as a PWA, no sign-up required.

**[→ Open the app](https://bassmate.it)** · [Donate ☕](https://bassmate.it/donate.html) · [Report a bug](https://github.com/RobyPisco/bassmate/issues)

---

## What is Bassmate?

A browser-based practice tool built by a bassist, for bassists. Pick a root note and a scale, and the fretboard lights up instantly. Play the audio, run the quiz, tap the metronome — all without leaving your browser, even offline.

No account. No ads. TypeScript source compiles to a small static app that loads in under a second.

---

## Features

| Feature | Details |
|---|---|
| **Interactive fretboard** | 4 / 5 / 6 strings, frets 0–17, box view |
| **Scale & arpeggio generator** | 20+ types: Major, Minor, Modes, Blues, Harmonic, Melodic, Pentatonic… |
| **Tunings** | Standard 4/5/6, Drop D, Drop C, B Standard, half-step down, Viola, New Standard (6) |
| **Audio playback** | Hear the scale ascending/descending |
| **Chromatic tuner** | Microphone-based, works on mobile |
| **Metronome** | BPM trainer + groove presets (Rock, Funk, Jazz, Bossa, Shuffle) |
| **Drum backing tracks** | Practice with a full drum loop |
| **Fretboard quiz** | Note recognition trainer with score tracking |
| **Chord library** | Tuning-driven diagrams for 4/5/6 strings, auto-derived voicings |
| **Blank grids** | Printable blank fretboard templates for teachers |
| **Favorites** | Save scale/tuning combos locally |
| **PWA / offline** | Installable on iOS and Android, works without internet |
| **Bilingual** | Full Italian (solfeggio) and English (scientific notation) |

---

## Tech Stack

- **TypeScript source** — the app lives in `src/` as ES modules. Strings are ordered low→high (index 0 = lowest string).
- **esbuild build** — `npm run build` transpiles `src/` to plain ES modules in `dist/` and copies the static assets. There is no runtime bundle and no framework.
- **Vitest** — unit and property-based tests for the theory core, chord derivation, tuner DSP, and i18n.
- **Playwright** — end-to-end browser tests against the built site.
- **Web Audio API** — audio playback and tuner (autocorrelation algorithm)
- **Service Worker** — cache-first offline strategy with user-controlled update banner
- **CSS custom properties** — dark theme, responsive across mobile/desktop
- **SVG** — fretboard and chord-diagram rendering; blank grids export via `print()`

The deployed site is the `dist/` folder. It has no server-side code.

---

## Getting Started (local dev)

A dev container is included. It provides Node 22, the npm dependencies, and Chromium for the end-to-end tests.

1. Open the repository in VS Code or Dev Containers CLI, then rebuild and open the container.
2. The container install runs automatically. It installs the npm packages and downloads Chromium.
3. Make sure that the tests pass before you change code:

```bash
npm run typecheck   # TypeScript, no emit
npm test            # Vitest unit + property tests
npm run build       # src/ -> dist/
npx playwright test # end-to-end tests against dist/
```

To preview the built app locally:

```bash
npm run build
npx serve dist
```

## Deploy to GitHub Pages

The `gh-pages` branch uses the sibling worktree at `../bassmate-pages`.

Create the branch and worktree the first time with this command:

```bash
git worktree add --orphan -b gh-pages ../bassmate-pages
```

Run this command to build the static site in that worktree:

```bash
npm run deploy
```

Commit and push the `gh-pages` worktree separately.

Without the dev container, install Node 22 and run `npm install` yourself. The test commands are the same.

---

## Who is this for?

- Bassists learning scales and positions on the fretboard
- Teachers who need printable blank grid templates
- Players who want a quick metronome or tuner without installing an app
- Anyone who prefers tools that are fast, free, and work offline

---

## Contributing

Issues and pull requests are welcome. The runtime stays framework-free: `dist/` contains plain ES modules with no bundler. Run the gates (`npm run typecheck`, `npm test`, `npm run build`) before you open a pull request.

---

## Support

If Bassmate helped your practice, consider buying me a coffee:  
[☕ Donate via PayPal](https://bassmate.it/donate.html)

---

*Built with love in Italy by [Roberto Pisconti](https://github.com/RobyPisco) · Happy grooving! 🤘*
