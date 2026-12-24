# Kick Manager, Godot port

A native version of the core game, built with [Godot 4.7](https://godotengine.org) (MIT licence). It can be exported to Android, iOS and the browser. The browser game in the folder above is separate and unchanged.

## Why Godot and not Unreal

- Unreal is not open source. The code can be read, but it has its own licence.
- Unreal has no official browser export today. This game is played in the browser.
- Unreal apps are large and need stronger phones. This game has simple 3D models.
- Godot is open source and small, and it exports to phones and browsers from one project.

## Run

Open this folder in Godot 4.7.2 or newer and press Play. The game saves after each step.

## Export

Install the export templates first (Editor > Manage Export Templates). Then run this in this folder:

    mkdir -p build/web && touch build/.gdignore
    godot --headless --export-release Web build/web/index.html
    godot --headless --export-debug Android build/kick-manager.apk

- Web: put the files on any web server. No special headers are needed.
- Android: set the Java, Android SDK and debug keystore paths in the editor settings first.
- iOS: add an iOS preset. The export needs a Mac with Xcode and an Apple developer account.

## Test

    node tools/extract_reference.js                    # needs only Node
    godot --headless res://tests/parity.tscn

The first command runs the original JavaScript rules. It writes `data/game_data.json` and `tests/reference.json`. The second command plays the same weeks in Godot and compares each value. Run both after a change to the rules in the browser game.

`tests/shots.gd` plays through the main screens and saves pictures. The command is at the top of the file.

## Folders

| Folder | Content |
| --- | --- |
| `core/` | Rules, match engine, save. No graphics. |
| `world/` | 3D models, club grounds, match view |
| `ui/` | Pages and match screen, all built in code |
| `data/` | Tables taken from the browser game |

## What is in the port

Club setup, five divisions, weekly slots, training, talks, events, all facilities, sponsors, campaigns, fans, press, kit, finances, squad, line-up, tactics, assistant coach, 3D matches with key moments, promotion and relegation, save.

## What is missing

- Transfer market, women's team, rivals, trophies, wonderkids, promises
- Staff hub, club shop details, leisure, matchday prices, mini games
- Airport and bus scenes, snow, sound, setup wizard, skill tree, stats history
- Import of a save from the browser game

## Known difference

In the browser game the text of a player's training wish can name the wrong drill. `WISHQ` lists the texts in the order creativity, threat, defence, chemistry. The wish itself uses the order defence, creativity, threat, chemistry. The port shows the text that matches the wish.

## Licences

Godot Engine: MIT. An app made with Godot must include the [Godot licence text](https://godotengine.org/license). The app does not show it yet. Barlow and Barlow Condensed: SIL Open Font License, see `fonts/OFL.txt`.
