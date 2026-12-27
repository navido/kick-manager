# Kick Manager

[![Pages](https://github.com/navido/kick-manager-src/actions/workflows/pages.yml/badge.svg)](https://github.com/navido/kick-manager-src/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A free football manager game for the phone browser, with 3D club grounds, matches, transfers and mini games.

**[Play the game](https://navido.github.io/kick-manager/)**

## About

This is an open source hobby project. It tests the state of the art of AI game development in 2026: how far can one person get with an AI coding agent? The game is built together with [Claude](https://claude.com/claude-code).

It has no commercial goal. The code uses plain JavaScript and three.js, without a framework.

## Play

Open the link in Safari or Chrome and choose "Add to Home Screen". The game then runs full screen and offline.

## Development

You need Python 3 and Node.js.

```sh
npm ci
npx playwright install chromium   # once
npm test                          # builds the game and runs all tests
```

| Command | Result |
|---|---|
| `python3 build.py` | Joins the source files into `index.html` |
| `python3 pwa/pwa.py` | Builds the offline app in `pwa/dist` (needs `pip install pillow`) |

- [Features and tests](docs/features/README.md)
- [Rules for changes](CLAUDE.md)

## Languages

The source text is English. The game uses the browser language if a translation exists. Players can change the language in the game.

To add a language:

1. Copy `lang/de.json` to `lang/<code>.json` and translate the values. Keep placeholders such as `{0}`, `{0#one|many}` and `[men|women]`.
2. Add the code, name and flag to `KML.list` in `0_lang.js`.

Missing texts stay English.

## Credits

- Created by [Navid Heidemann](https://github.com/navido) with [Claude](https://claude.com/claude-code) by Anthropic
- [three.js](https://threejs.org) r128, MIT License
- Fonts from [Fontsource](https://fontsource.org): Barlow, Barlow Condensed, Bebas Neue, Caveat, Cormorant Garamond and Space Mono (SIL Open Font License), Permanent Marker (Apache License 2.0)

## License

[MIT](LICENSE)
