# Training week, players, buildings and staff

Run: `npx playwright test tests/week- --trace off` (about 5 minutes on one worker).

| ID | Feature | Source | Verified by |
|---|---|---|---|
| WEEK-01 | Talk to a player or praise them. Trust rises. Each once a day. | g_actions.js, f_ui.js | `WEEK-01 talking and praising change trust, each once per day` (tests/week-actions.spec.js) |
| WEEK-03 | Promise a training wish and keep it: trust rises. | g_actions.js | `WEEK-03 a training wish that is promised and kept raises trust` (tests/week-actions.spec.js) |
| WEEK-04 | Team training from a station gives points, costs fitness, uses one slot. | g_actions.js, z_flow.js, z_lineup3.js | `WEEK-04 team training gives points, costs fitness and uses one slot` (tests/week-actions.spec.js) |
| WEEK-06 | 1-on-1 training trains one player. Skills never pass potential. | g_actions.js | `WEEK-06 one-on-one training trains one player, never past the potential` (tests/week-actions.spec.js) |
| WEEK-08 | Squad screen, youth tab, player profile and its coach to-do list. | g_actions.js, z_pactions.js | `WEEK-08 squad screen, profile and the coach to-do on it` (tests/week-actions.spec.js) |
| WEEK-10 | Weekly event: the chosen answer applies its effects. | g_actions.js | `WEEK-10 a weekly event answer applies exactly its effects` (tests/week-actions.spec.js) |
| WEEK-11 | Recovery session, sponsor appointment, chairman budget request. | g_actions.js | `WEEK-11 recovery, sponsor appointment and budget request` (tests/week-actions.spec.js) |
| WEEK-14 | No training from the pitch or player bar on matchday. | f_ui.js | `WEEK-14 no training from the context bar on matchday` (tests/week-actions.spec.js) |
| WEEK-15 | **Bug (test marked as expected failure):** training a wish deletes a "you play on Saturday" promise. | g_actions.js, z_week.js | `WEEK-15 a "you play on Saturday" promise survives a training wish` (tests/week-actions.spec.js) |
| WEEK-16 | **Bug:** evening training works at the stations without floodlights. | f_ui.js, z_lineup3.js | `WEEK-16 training stations are closed in the evening without floodlights` (tests/week-actions.spec.js) |
| WEEK-17 | **Bug:** the wish a player says and the wish the game records differ. | g_actions.js | `WEEK-17 the training a player asks for is the training that is promised` (tests/week-actions.spec.js) |
| WEEK-20 | Week planner: 15 slots, pick session and intensity, templates, locked options. | z_week.js | `WEEK-20 the week plan can be edited and templates applied` (tests/week-planner.spec.js) |
| WEEK-21 | Next runs the planned slot. | z_week.js | `WEEK-21 Next runs the planned slot` (tests/week-planner.spec.js) |
| WEEK-22 | Skip to Saturday runs the whole week and gives points. | z_week.js, z_nextskip.js | `WEEK-22 Skip to Saturday runs the whole plan and pays out points` (tests/week-planner.spec.js) |
| WEEK-23 | Family day and outing effects, load warning, flight and hotel before away games. | z_week.js | `WEEK-23 family day, outing, load warnings and away travel` (tests/week-planner.spec.js) |
| WEEK-24 | Tips list: Later hides a tip, Build opens the build tree. | z_hints.js | `WEEK-24 the Tips list opens, a tip can be put off and Go opens the right screen` (tests/week-planner.spec.js) |
| WEEK-25 | **Bug:** the "tired players" tip starts real training on matchday. | z_hints.js | `WEEK-25 the Tips list offers no training on matchday` (tests/week-planner.spec.js) |
| WEEK-30 | Build tree: building costs points and money and reveals the next step. | r_tree.js, z_treeskin.js, c_core.js | `WEEK-30 building from the tree costs points and money and reveals the next step` (tests/week-build.spec.js) |
| WEEK-31 | Top gym levels are locked until a higher league. | r_tree.js, z_staffhub.js | `WEEK-31 the top gym levels are locked until a higher league` (tests/week-build.spec.js) |
| WEEK-32 | Effects: gym, recovery centre, ice baths, stations, pitch, main stand, clubhouse bar, boards, youth pitch. | c_core.js, g_actions.js | `WEEK-32 buildings change training, recovery, injuries, seats and weekly income` (tests/week-build.spec.js) |
| WEEK-33 | Padel, basketball and museum pay out weekly. | c_core.js | `WEEK-33 padel, basketball and museum pay out every week` (tests/week-build.spec.js) |
| WEEK-40 | Hire staff, send the core coach on a course, pay wages, release staff. | z_staffhub.js, z_backroom.js | `WEEK-40 staff can be hired, sent on a course and released` (tests/week-staff.spec.js) |
| WEEK-41 | Kitchen: choose a dish, weekly cost, restaurant income, fitness from a meal. | z_staffhub.js | `WEEK-41 the kitchen menu costs money and feeds the squad` (tests/week-staff.spec.js) |
| WEEK-42 | Medical centre: treatment, early return, weekly check-up and its bill. | z_staffhub.js | `WEEK-42 the medical centre treats, checks and brings players back early` (tests/week-staff.spec.js) |
| WEEK-43 | Bar price, gym programme, ice bath session, video insight. | z_backroom.js | `WEEK-43 bar prices, gym programme, ice bath and video insight` (tests/week-staff.spec.js) |
| WEEK-50 | Pitch care: water, roll, feed, job limit, ground staff wages. | z_grounds.js | `WEEK-50 pitch care raises the condition and takes the groundsman's job` (tests/week-world.spec.js) |
| WEEK-51 | Mow a new pitch pattern (with Skip). | z_grounds.js | `WEEK-51 mowing changes the pitch pattern` (tests/week-world.spec.js) |
| WEEK-52 | Court challenge once a day and the player of the week prize. | z_leisure.js | `WEEK-52 court challenge once a day and weekly prize` (tests/week-world.spec.js) |
| WEEK-53 | Book away travel, send a youth scout, sign a trialist. | z_leisure.js | `WEEK-53 booking away travel and signing a youth trialist` (tests/week-world.spec.js) |
| WEEK-54 | Youth intake and selling the wonderkid. | z_wonderkid.js | `WEEK-54 youth intake brings three kids and the wonderkid can be sold` (tests/week-world.spec.js) |
| WEEK-55 | Promised playing time: broken promise, answer, player wants to leave. | z_promises.js | `WEEK-55 a player who was promised games complains and can be answered` (tests/week-world.spec.js) |
| WEEK-56 | The "Believe" sign and the investor offer. | v_eggs.js | `WEEK-56 the Believe sign and the investor offer` (tests/week-world.spec.js) |
| WEEK-60 | Light, Normal and Hard training: points, fitness cost, injury risk. | g_actions.js, z_week.js | manual check: Train once per intensity on copies of the same save. Compare fitness (−3, −10, −18). Hard can injure. |
| WEEK-61 | Weekly events appear by chance; a person walks up to you. Only one answer effect is tested. | g_actions.js, p_drills.js | manual check: Play several weeks. Answer each event and check the numbers it names. |
| WEEK-62 | Brennan walks to a player who has a wish and records it. | p_drills.js | manual check: Stay on the grounds on a morning until the coach talks to a player with "!". |
| WEEK-63 | People on the grounds: staff, press, fans, delivery van, birds, mower. | n_life.js | manual check: Watch each time of day and matchday. Tap people and use Chat. |
| WEEK-64 | Drills players run on their own. | p_drills.js | manual check: Watch the pitch on a morning and an afternoon. |
| WEEK-65 | Staff circle: talk to all four staff in one evening. | v_eggs.js | manual check: In one evening talk to coach, groundsman, physio, chairman. A scene appears. |
| WEEK-66 | Mascot (tap the menu crest seven times) and documentary crew offer. | v_eggs.js | manual check: Do the taps. For the crew, lose three matches in a row and accept the offer. |
| WEEK-67 | Wonderkid story beats other than the offer, weekly growth, promotion. | z_wonderkid.js | manual check: Run `wkTest(0)` to `wkTest(5)` in the console and press each button. |
| WEEK-68 | Team bus seats, music, film, training camp and their kick-off effects. | z_leisure.js | manual check: Book each option, start the away match, read the match log and fitness. |
| WEEK-69 | Small-sided games focus and its bonus XP. | z_leisure.js | manual check: Build small pitches, pick a format, train and compare XP. |
| WEEK-70 | Youth scout result and open day. | z_leisure.js | manual check: Send a scout, finish the week, open Academy. Hold an open day. |
| WEEK-71 | Promise "rotation minutes" from a talk; role promises set at contract talks. | z_promises.js | manual check: Talk to a player, pick the star option, then bench them for several matches. |
| WEEK-72 | Effects of kit manager, analyst, scout, goalkeeping coach and bar specials. | z_backroom.js | manual check: Hire one, note the numbers, finish a week or start a match. |
| WEEK-73 | Buildings not measured above: team bus, fan and media buildings, stadium stands except main, sponsor lounge, tactics lab, secret pitch, big screen. | c_core.js | manual check: Build one and check the value named in its description. |
| WEEK-74 | Construction animation and 3D look of buildings, medical centre and pitch patterns. | g_actions.js, z_staffhub.js, z_grounds.js | manual check: Build and look. Tests do not draw pixels. |

## Known bugs

- WEEK-15: `startTraining` and `twDo` set `promise=null` when the wished skill is trained, even if the promise is `'play'`.
- WEEK-16: `ctxFor` for passing, shooting, duel and small-pitch stations checks only `slotFree()`, not floodlights.
- WEEK-17: `WISHQ` is ordered Passing, Shooting, Duels, Team play. `CK` is Duels, Passing, Shooting, Team play.
- WEEK-25: `tipsList` offers training without a day check, and `startTraining` has none either.

## Limits of these tests

- Several tests set up state in code (money, points, injuries, day) instead of playing up to it.
- Random weekly events are switched off in some tests.
- The tests wait for the game to boot before the shared fixture runs (see the top of each spec).
