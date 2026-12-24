# Match day, mini games and seasons

Files: `h_match.js`, `i_mview.js`, `z_lineup2.js`, `z_lineup3.js`, `z_autoskip.js`, `z_mini.js`, `z_rivals.js`, `z_season.js`, `z_stats.js`, `z_trophies.js`, `z_women.js`, and the season rules in `g_actions.js`.

Run: `npx playwright test tests/match-`

"Known bug" means the test is marked `test.fail()`. Remove that mark when the bug is fixed.
The tests reach into the game code, move the match clock by hand and set up states directly. They do not check pictures, sound or vibration.

## Line-up and match

| ID | Feature | Source | Verified by |
|---|---|---|---|
| MATCH-01 | The best eleven follows the formation and leaves out injured players. | h_match.js | `MATCH-01 the best eleven follows the formation and leaves out injured players` |
| MATCH-02 | Swap a player with one from the bench. "Best XI" restores the best team. | h_match.js | `MATCH-02 the line-up screen swaps a player with one from the bench` |
| MATCH-03 | Choose formation, approach and pressing before kick-off. | z_lineup3.js | `MATCH-03 formation, approach and pressing can be chosen before kick-off` |
| MATCH-04 | The assistant coach picks tactics for the opponent. Your own choice switches the assistant off. | h_match.js, z_lineup3.js | `MATCH-04 the assistant coach sets formation, approach and pressing for the opponent` |
| MATCH-05 | Players out of position are marked and make the match harder. | z_lineup2.js | `MATCH-05 the line-up shows who is out of position and the match punishes it`. Colour labels on the pitch: manual check 1. |
| MATCH-06 | Kick-off opens the match. Play, pause and speed. | i_mview.js | `MATCH-06 kick-off opens the match screen and play, pause and speed work` |
| MATCH-07 | "End" plays the rest of the match at once. | i_mview.js | `MATCH-07 the End button plays the rest of the match at once` |
| MATCH-08 | Score, shots, ratings, points, gate money and fitness after a match. | h_match.js | `MATCH-08 a finished match has a consistent score, shots, ratings and points` |
| MATCH-09 | All ten clubs play each matchday and the table adds up. | h_match.js, z_rivals.js | `MATCH-09 every club plays once per matchday and the table adds up` |
| MATCH-10 | Three substitutions. A player who left cannot return. | h_match.js, i_mview.js | `MATCH-10 up to three substitutions, and nobody comes back on` |
| MATCH-11 | Shouts last 10 minutes and are ready again after 35. | h_match.js | `MATCH-11 a shout lasts ten minutes and can be used again after 35` |
| MATCH-12 | High pressing, attacking and "Press" cost energy. The approach can change during the match. | h_match.js | `MATCH-12 high pressing, attacking play and the Press shout cost more energy`. The effect of tactics on the score is not tested. |
| MATCH-13 | Half time with a team talk. | h_match.js, j_main.js | `MATCH-13 half time stops the match and the team talk starts it again`. Only "Get loud" is tapped. |
| MATCH-14 | Key moments: Shot, Through ball, Cross, Hold. | h_match.js | `MATCH-14 key moments stop the match and each choice has a result` |
| MATCH-15 | A key moment decides itself after 15 seconds. | i_mview.js | `MATCH-15 an unanswered key moment is decided by itself after 15 seconds` |
| MATCH-16 | Training walls add the Chip and One-two choices. | h_match.js | `MATCH-16 the training walls add the Chip and One-two choices` |
| MATCH-17 | Ticker, line-up and stats tabs. | i_mview.js | `MATCH-17 the ticker, line-up and stats tabs show the match data`. The drawn pitch: manual check 2. |
| MATCH-18 | "Back to the grounds" goes to Sunday and shows a result card. | z_stats.js | `MATCH-18 Back to the grounds leaves the match and moves on to Sunday` |
| MATCH-19 | Half time continues after 20 s, full time after 30 s. | z_autoskip.js | `MATCH-19 half time continues after 20 seconds and full time after 30` |
| MATCH-20 | A sent-off goalkeeper takes no more part. | h_match.js | **Known bug**: `MATCH-20 a sent-off goalkeeper takes no more part in the match` |
| MATCH-21 | A sent-off outfield player takes no more part. | h_match.js | `MATCH-21 a sent-off outfield player takes no more part and loses rating`. How often cards happen is not tested. |
| MATCH-22 | A match works with fewer than eleven fit players. | h_match.js, i_mview.js | **Known bug**: `MATCH-22 a match can be played with fewer than eleven fit players` |
| MATCH-23 | Pick a training session right in the action bar. | z_lineup3.js | `MATCH-23 the action bar picks a training session without a second dialog`. The 1-on-1 buttons: manual check 3. |

## Mini games

| ID | Feature | Source | Verified by |
|---|---|---|---|
| MATCH-30 | Free kick and penalty practice: swipe to shoot, Leave to stop. | z_mini.js | `MATCH-30 free kick practice takes a swiped shot and Leave ends it`. Aim and curve feel: manual check 4. |
| MATCH-31 | Five shots give a score and a record. | z_mini.js | `MATCH-31 five practice shots end with a score and a record` |
| MATCH-32 | Practice gives points once a day. | z_mini.js | `MATCH-32 practice gives points only once a day` |
| MATCH-33 | Goalkeeper practice: dive to save. | z_mini.js | `MATCH-33 in goalkeeper practice the right dive saves and the wrong one concedes`. The swipe to dive: manual check 4. |
| MATCH-34 | Rondo: pass to a free team-mate, ends on a tackle. | z_mini.js | `MATCH-34 the rondo scores a pass to a free team-mate and ends on a tackle`. The second defender and timing bonus: manual check 4. |
| MATCH-35 | Penalties and free kicks in the match. | z_mini.js | `MATCH-35 a penalty or free kick in the match can be taken by hand` (uses the automatic result) |
| MATCH-36 | Penalty against us: you are the keeper. | z_mini.js | `MATCH-36 a penalty against us puts the keeper in your hands` (uses the automatic result) |
| MATCH-37 | Skipping a match never opens a mini game. | z_mini.js | `MATCH-37 skipping a match never opens a mini game` |
| MATCH-38 | The button of a mini game (Leave, Skip) works with a mouse. | z_mini.js | **Known bug**: `MATCH-38 the Leave button of a mini game also works with a mouse` |
| MATCH-39 | Bus drive and snow plough in the mini game list. | z_bus.js, z_snow.js | Not part of this area. Not covered here. |

## Rival

| ID | Feature | Source | Verified by |
|---|---|---|---|
| MATCH-40 | A rival each season, with an intro card. | z_rivals.js | `MATCH-40 each season has a rival from your league, shown in an intro card`. The derby week card and press question: manual check 5. |
| MATCH-41 | Derbies move fans, morale and press more. | z_rivals.js | `MATCH-41 a derby moves fans, morale and press more than a normal match` |
| MATCH-42 | The league table marks the rival. | z_rivals.js | `MATCH-42 the league table marks the rival` |
| MATCH-43 | Live results from other grounds match the final table. | z_rivals.js | `MATCH-43 other results are shown live and match the final table` |
| MATCH-44 | The season review says who finished higher. | z_rivals.js | `MATCH-44 the season review says who finished higher, us or the rival` (only "above" is tested) |

## Statistics and trophies

| ID | Feature | Source | Verified by |
|---|---|---|---|
| MATCH-50 | Results, series and records are counted. | z_stats.js | `MATCH-50 results are counted on the statistics page` |
| MATCH-51 | Money book per season. | z_stats.js | `MATCH-51 the money book adds up to the change in cash`. Transfers, shop and events in the book are not tested. |
| MATCH-52 | Five statistics tabs. | z_stats.js | `MATCH-52 every statistics tab opens` |
| MATCH-53 | Each level built makes the next one dearer. | z_stats.js | `MATCH-53 each level built makes the next building dearer` |
| MATCH-60 | Milestone trophies and player records. | z_trophies.js | `MATCH-60 the first win earns a trophy, once` (other milestones not tested) |
| MATCH-61 | Title, promotion and season history. | z_trophies.js | `MATCH-61 winning the league adds a title, a promotion and a history entry` |
| MATCH-62 | Trophy room with four tabs. | z_trophies.js | `MATCH-62 the trophy room shows four tabs and closes again`. Trophy reveal animation: manual check 6. |

## Women's and men's teams

| ID | Feature | Source | Verified by |
|---|---|---|---|
| MATCH-70 | Manage the women's or the men's team. | z_women.js | `MATCH-70 switching to the women’s team changes names and looks, not ability`. The wizard question and portraits: manual check 7. |
| MATCH-71 | The other team plays its own league. | z_women.js | `MATCH-71 the other team plays one game per matchday` |
| MATCH-72 | Choose how much the club supports it. | z_women.js | `MATCH-72 support for the other team changes its weekly cost` |
| MATCH-73 | The game says "she" with a women's team. | z_women.js | `MATCH-73 with a women’s team the game says she and her` |

## Season

| ID | Feature | Source | Verified by |
|---|---|---|---|
| MATCH-80 | 18 Saturdays from August to May, with dates and a calendar strip. | z_season.js | `MATCH-80 the season has 18 Saturdays from August to May and a calendar strip` |
| MATCH-81 | Promotion, relegation, prize money, new season, save and load. | g_actions.js | `MATCH-81 two seasons with promotion and relegation keep the game consistent` |
| MATCH-82 | A middle finish keeps the club in its league. | g_actions.js | `MATCH-82 a middle finish keeps the club in the league` |
| MATCH-83 | The season review stays open until the next season starts. | g_actions.js | `MATCH-83 the season review cannot be closed before the next season starts` |
| MATCH-84 | Seasons look different: autumn leaves, snow, spring bloom, winter light, season cards. | z_season.js | Manual check 8. |

## Manual checks

1. Open the line-up. Put a forward in defence. The label turns red or amber. Players sprint to their spots. Labels never cover the controls.
2. During a match, watch the pitch: players and ball move, goals are celebrated, sides switch after half time.
3. Tap a player on the grounds, choose 1-on-1, then pick a skill.
4. Play each mini game by hand on a phone. A faster swipe is a harder shot. A curved swipe bends the ball.
5. Play until the week of the rival match. A "Derby week" card appears. Hold a press conference that week.
6. Win the first match. A card or reveal announces the trophy.
7. Start a new club and choose "Women" in the first question. Names and portraits are women.
8. Play a season. Look at the grounds in October, January and April.
