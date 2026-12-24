# Kick Manager · Club Grounds

A free football manager game for the phone browser. Isometric 3D club grounds, matches, transfers, mini games.

## Play

Open the GitHub Pages link in Safari or Chrome. Choose "Add to Home Screen". The game then runs full screen and offline.

## Build

    python3 build.py          # writes index.html from the parts
    pip install pillow
    python3 pwa/pwa.py        # writes pwa/dist (needs npm)

The order of the parts is listed in `build.py`.

## Test

    npm ci
    npm test

The list of features and how each one is checked is in [docs/features](docs/features/README.md). Rules for changes are in [CLAUDE.md](CLAUDE.md).

## Third party

- [three.js](https://threejs.org) r128, MIT License
- Fonts via Fontsource, SIL Open Font License: Barlow, Barlow Condensed, Caveat, Cormorant Garamond, Space Mono, Bebas Neue. Permanent Marker is under the Apache License 2.0.
