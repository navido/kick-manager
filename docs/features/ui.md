# UI, world and app features

Run: `npx playwright test tests/ui- --trace off --workers=1`. Offline app tests need `python3 pwa/pwa.py` first.

Expected failures mark known bugs. When a bug is fixed, remove `test.fail()` in that test.

| ID | Feature | Source | Verified by |
|---|---|---|---|
| UI-01 | The start wizard has eight steps with Next, Back and step dots. | z_wizard.js, z_women.js | UI-01 the wizard has eight steps with Next, Back and step dots |
| UI-02 | Every wizard choice (women or men, names, colours, crest, building style, kit, manager looks, stadium, division) is saved. | z_wizard.js | UI-02 every wizard choice is in the saved game after Found club |
| UI-03 | Skip founds a club with preset names, Division Five and the basic ground. | z_wizard.js | UI-03 Skip founds a club with the preset names, Division Five and an empty ground |
| UI-04 | Empty name fields get default names. | z_wizard.js, j_main.js | UI-04 empty name fields fall back to default names |
| UI-05 | The Suggest button fills in names. | z_wizard.js | UI-05 Suggest fills club, nickname, stadium and manager names |
| UI-06 | Picking the other flag colour swaps the two colours. | z_wizard.js | UI-06 choosing the other flag colour swaps the two colours |
| UI-07 | A higher start division gives its money, extra points and league. Only the top division is tested. | z_wizard.js, j_main.js | UI-07 starting in the top division gives its money, bonus points and league |
| UI-08 | "Fully built (test)" starts with all upgrades and unlimited money. | z_wizard.js, j_main.js | UI-08 "Fully built (test)" starts with every upgrade and unlimited money |
| UI-09 | How to play greets the manager after founding. The wizard does not return. | z_wizard.js, u_menu.js | UI-09 after founding, How to play welcomes the manager and the wizard does not come back |
| UI-10 | The menu pauses the game and shows the club. Continue closes it. | u_menu.js | UI-10 the menu pauses the game, shows the club and Continue closes it |
| UI-11 | Save in the menu writes the game. | u_menu.js | UI-11 Save in the menu writes the current game |
| UI-12 | Test mode gives unlimited money. Switching it off caps the money. | u_menu.js, j_main.js | UI-12 test mode gives unlimited money and switching it off caps the money |
| UI-13 | How to play has five steps with Next, Back, dots and Close. | u_menu.js | UI-13 How to play walks through five steps and returns to the game |
| UI-14 | Quit shows the title screen. Continue goes back. | u_menu.js | UI-14 Quit shows the title screen and Continue goes back |
| UI-15 | New game asks first, then deletes the save and starts the wizard. | u_menu.js, j_main.js | UI-15 New game asks first: Cancel keeps the save, Yes starts the wizard again |
| UI-16 | The save can be exported to a file and imported again. Wrong files are refused. Tested from the title screen only. | u_menu.js | UI-16 Export save downloads the game and Import save brings it back |
| UI-17 | A swipe from the left edge opens the menu. | u_menu.js | UI-17 swiping from the left edge opens the menu |
| UI-18 | The game is paused under How to play and the title screen. **Known bug**: it is not (expected failure; the test checks How to play). | u_menu.js | UI-18 the game stays paused under How to play opened from the menu |
| UI-20 | The bottom bar opens Plan, Squad, Build and Club. The Next button is covered by the week tests, not here. | a_head.html, b_css_match.html, j_main.js | UI-20 the dock opens Plan, Squad, Build and Club |
| UI-21 | The top bar shows day, date, money, position and the four points. | f_ui.js, b_css_match.html | UI-21 the top bar shows day, week, money, position and the four points |
| UI-22 | Drag moves the map, the mouse wheel zooms, Recenter returns to the grounds. | z_control.js, j_main.js | UI-22 dragging moves the map, the wheel zooms within limits and Recenter returns |
| UI-23 | Tap the manager, choose Control, drag to walk, Escape stops. A name tag reads "You". | z_control.js, j_main.js | UI-23 tapping the manager offers Control, a drag walks, Escape stops |
| UI-24 | Take over the groundsman, start and park the mower. | z_control.js | UI-24 the groundsman can be taken over to start and park the mower |
| UI-25 | Walking paths go around buildings (one building checked). | k_nav.js | UI-25 walking paths go around buildings |
| UI-26 | The manager rides a bike on long ways. | y_ride.js | UI-26 the manager takes a bike for long ways and gets off on arrival |
| UI-27 | Tapping a point in the top bar explains it. **Known bug**: nothing happens (expected failure). | z_statlook.js | UI-27 tapping a point in the top bar explains it |
| UI-30 | The Sound switch is remembered. | z_sound.js | UI-30 the Sound switch is remembered after a reload |
| UI-31 | The Simple graphics switch is saved. | z_look.js | UI-31 the Simple graphics switch is kept in the save |
| UI-32 | The club crest has 11 shapes and 28 emblems. A change is saved. | z_crest.js | UI-32 the crest has 11 shapes and 28 different emblems, and a new choice is saved |
| UI-33 | Building style: first change free, then 50,000. Too little money disables it. | z_arch.js | UI-33 building style: first change is free, later changes cost 50,000 |
| UI-34 | Fence, gate, cameras and VIP car park grow with the division. | z_secure.js | UI-34 fence, gate, cameras and VIP car park grow with the division |
| UI-35 | The day change scene can be skipped. | m_cine.js | UI-35 the day change scene can be skipped |
| UI-36 | The coach trip to an away match can be skipped. | m_cine.js | UI-36 a lower division drives to the match by coach and the trip can be skipped |
| UI-37 | The top two divisions fly to away matches. The flight can be skipped. | z_airport.js | UI-37 the top two divisions fly to away games and the flight can be skipped |
| UI-38 | "Drive yourself" lets the player drive the team bus. Leave ends it (touch). | z_bus.js | UI-38 "Drive yourself" hands the team bus to the player, Leave ends the drive |
| UI-39 | In winter, snow covers the pitch. Training clears it first. | z_snow.js | UI-39 winter snow: training clears the pitch first |
| UI-40 | A hired analyst gives a line-up tip with a counter formation. | z_analyst.js, z_lineup3.js | UI-40 an analyst gives a tip for the line-up and his formation can be taken over |
| UI-41 | The upgrade board has four themed tabs and a card per upgrade. Buying is not tested here. | z_treeskin.js | UI-41 the upgrade board has four tabs and a card for the tapped upgrade |
| UI-42 | The Leave button of the bus drive works with a mouse. **Known bug**: it does not (expected failure). Other mini games use the same button. | z_mini.js, z_bus.js | UI-42 the Leave button of the bus drive works with a mouse |
| UI-50 | The 3D world of a new club builds and draws a frame. Static objects are merged for speed. | d_world.js, d2_town.js, e_chars.js, s_perf.js, z_gfx_*.js | UI-50 the world of a fresh club builds and draws a frame |
| UI-51 | The fully built world builds and draws in all four building styles. | q_build.js, z_arch.js, z_gfx_*.js | UI-51 the fully built world draws in all four building styles |
| UI-60 | The offline app folder has manifest, icons, service worker and no external references. Skipped without pwa/dist. | pwa/pwa.py | UI-60 the app folder has a manifest, icons, a service worker and no external references |
| UI-61 | The app loads from localhost and reloads with the server off. | pwa/pwa.py | UI-61 the app loads from localhost and reloads with the server switched off |
| UI-70 | All 3D pictures look right: town, buildings, people, trees, light, shadows, sky. | d_world.js, d2_town.js, e_chars.js, z_gfx_*.js | Manual check: start a fully built club. Walk around, zoom in and out. Play through morning, afternoon and evening. Look for holes, flicker or missing objects. |
| UI-71 | The wizard shows each choice on a real object (sign, flag, kit, manager figure, stadium sign). Drag turns the figures. | z_wizard.js | Manual check: start a new game. Change every option and watch the object. Drag sideways on a figure. |
| UI-72 | Signs, flag, kit and buildings use the club name, colours and crest. | z_wizard.js, z_crest.js, z_arch.js | Manual check: pick unusual colours and a long name. Look at the club sign, flag, gate and stadium. |
| UI-73 | Clay look, mist, sunset, rain and matchday crowd. | z_look.js | Manual check: with Simple graphics off, look at each time of day and a Saturday. Then switch it on and compare. |
| UI-74 | Graphics quality lowers itself on a slow device. | z_gfx_light.js, z_look.js, s_perf.js | Manual check: play on an old phone for some minutes. It should stay usable. A toast may say Simple graphics on. |
| UI-75 | All sounds: clicks, birds, crickets, whistles, crowd, building, cash. | z_sound.js | Manual check: turn sound on. Tap buttons, train, build, sell a player, play a match. Then turn it off: silence. |
| UI-76 | Two-finger pinch zooms and turns the map. Flick scrolls on. | z_control.js | Manual check: on a phone, pinch, twist and flick the map. |
| UI-77 | Buildings turn see-through when they hide the chosen person. | k_nav.js | Manual check: control the manager and walk behind the clubhouse. |
| UI-78 | Control a player and shoot at goal. Mow the whole pitch to finish the job. | z_control.js | Manual check: take over a player on the pitch and press Shoot. Take over the groundsman and mow until 92 %. |
| UI-79 | The chairman drives a golf cart on long ways. | y_ride.js | Manual check: control the chairman and tap a far spot. |
| UI-80 | Name tags and ! / … markers above players, tap to talk. Only the "You" tag is tested. | j_main.js | Manual check: zoom in near players. Wait for a ! marker and tap it. |
| UI-81 | Player cars drive in and out. Car types follow the division. | m_cine.js | Manual check: end a day without skipping. Use the test button to jump divisions and look at the car park. |
| UI-82 | Flight scene: bus, gate, boarding, take-off, landing. | z_airport.js | Manual check: in Division Two or One, go to an away match and watch without skipping. |
| UI-83 | Bus drive game: road works, two late players, time limit, reward. | z_bus.js | Manual check: press Drive yourself, collect both players, reach the end. Check the result card, morale and fitness. Also fail once. |
| UI-84 | Snow plough can be driven and pushes snow away. | z_snow.js | Manual check: in a snowy week tap the pitch, choose Plough and clear it. |
| UI-85 | Security guards, moving gate and security incidents in higher divisions. | z_secure.js | Manual check: in Division Three or higher, watch the gate and play several weeks. |
| UI-86 | Ghost markers show the likely opponent line-up. | z_analyst.js | Manual check: hire an analyst and open the line-up on a Saturday. |
| UI-87 | How to play camera flights and swipe between steps. | u_menu.js | Manual check: open How to play, swipe left and right. |
| UI-88 | The app installs on a phone home screen and runs full screen. | pwa/pwa.py | Manual check: host pwa/dist over https, add to home screen, open in flight mode. |
| UI-89 | Page layout and styles on other screen sizes. Tests run at 390 x 844 only. | a_head.html, b_css_match.html | Manual check: open on a small phone, a tablet and a desktop window. |

## Start screen, languages, day clock

| ID | Feature | Source | Verified by |
|---|---|---|---|
| UI-90 | A start screen covers loading. A tap starts the game. | 0_intro.html, j_main.js | UI-90 the start screen waits for a tap and then shows the wizard |
| UI-91 | The player can choose English or German. The choice is saved. | 0_lang.js | UI-91 choosing German translates the page and is remembered |
| UI-92 | Translations keep the numbers and names of the English text. | lang/de.json | UI-92 every translation keeps the placeholders of the English text |
| UI-93 | A day runs by itself in 40 seconds. Open pages stop the clock. | z_dayclock.js | UI-93 a day runs by itself, and stops while a page is open |
| UI-94 | Each person has own looks, also in portraits. | z_people.js | manual check: open the squad and compare portraits with the people on the grounds |
| UI-95 | German texts are complete and fit on screen. | lang/de.json | manual check: play a week in German and read every screen |

