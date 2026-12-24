# Club features: money, market, stadium

Run: `npx playwright test tests/club- --workers=1`

| ID | Feature | Source | Verified by |
|---|---|---|---|
| CLUB-01 | Transfer market with position filter and player profile | w_transfer.js | CLUB-01 the market lists players, filters by position and opens a profile |
| CLUB-02 | Negotiate fee and contract, sign a player | w_transfer.js | CLUB-02 agreeing a fee and terms signs the player and books both fees |
| CLUB-03 | Clubs end talks after low offers; you can walk away | w_transfer.js | CLUB-03 lowball offers end the talks and walking away cancels them |
| CLUB-04 | Budget, wage cap and 24-player limit block a signing | w_transfer.js | CLUB-04 the budget, the wage cap and the squad limit block a signing |
| CLUB-05 | Incoming bids: look, keep or sell. "Keep" rejects a bid | w_transfer.js, z_squad.js | CLUB-05 a bid can be looked at, kept or accepted for exactly the offered sum |
| CLUB-06 | Ask 25 % more on a bid | w_transfer.js | CLUB-06 asking 25 percent more either sells at the higher price or loses the bid |
| CLUB-07 | Transfer list and release from the player profile | w_transfer.js, z_squad.js | CLUB-07 the profile can list a player and release him for 8 weeks of wages |
| CLUB-08 | Squad tab with counts and gaps (the "Find a …" button is shown, not clicked) | z_squad.js | CLUB-08 the squad tab counts positions against the formation and flags gaps |
| CLUB-09 | Windows: no deals or bids while shut | z_deadline.js | CLUB-09 outside the window no talks or sales happen and no bids arrive |
| CLUB-10 | Weekly market: new players, bids, news | w_transfer.js | CLUB-10 the weekly market keeps a full pool and can bring bids while open |
| CLUB-11 | Deadline day: calls, bids, speed-up, summary | z_deadline.js | CLUB-11 deadline day handles calls and bids and then shuts the window |
| CLUB-12 | Confirm screen before a deadline-day sale (BUG 1) | z_squad.js | CLUB-12 on deadline day "Sell …" asks for confirmation before the player leaves |
| CLUB-13 | Kit designer: pattern and colours | l_club.js | CLUB-13 a new kit is applied to the team and lifts the fans |
| CLUB-14 | Club crest editor | l_club.js | CLUB-14 the crest shape and emblem can be changed and are saved |
| CLUB-15 | Sponsors: shirt, sleeve, boards, stadium name | l_club.js | CLUB-15 signing a sponsor adds its weekly fee, boards and naming need upgrades |
| CLUB-16 | Sponsor contracts run out or renew | l_club.js, z_commercial.js | CLUB-16 a sponsor contract counts down, then ends or renews |
| CLUB-17 | Marketing campaigns | l_club.js | CLUB-17 a campaign costs money, runs for its weeks and adds fans |
| CLUB-18 | Fan actions: open training, signing session | l_club.js | CLUB-18 a fan action uses a slot and lifts fans or morale |
| CLUB-19 | Press: interview lock and exclusive | l_club.js | CLUB-19 interviews need the press cabin and an exclusive lifts media and fans |
| CLUB-20 | Sunday press conference (from the clubhouse) | l_club.js | CLUB-20 the Sunday press conference asks three questions and counts once |
| CLUB-21 | Finance screen | l_club.js | CLUB-21 the finance screen lists income and costs that add up to the balance |
| CLUB-22 | Weekly money booked at the week change | l_club.js | CLUB-22 at the week change the cash moves by exactly the booked lines |
| CLUB-23 | Morale drifts to normal; higher divisions start with a stadium | z_balance.js | CLUB-23 morale drifts back to normal and a higher start division comes with a stadium |
| CLUB-24 | Club screen tiles open each page | l_club.js, z_club.js | CLUB-24 every tile on the club screen opens its page |
| CLUB-25 | Club shop: set prices, order stock | z_shop.js | CLUB-25 shop prices stay inside limits and orders cost money and arrive |
| CLUB-26 | Club shop: money and stockroom limits | z_shop.js | CLUB-26 an order is refused without money or stockroom space |
| CLUB-27 | Club shop: weekly sales | z_shop.js | CLUB-27 the shop sells stock in the week change and reports it |
| CLUB-28 | Club shop: auto restock, shop window, limited editions, unlocks | z_shop.js | CLUB-28 auto restock, shop window choice, bigger-shop items and limited editions work |
| CLUB-29 | Sponsor lounge: packages, catering, invites, networking | z_commercial.js | CLUB-29 the lounge sets prices and catering, hosts sponsors and a networking evening |
| CLUB-30 | Club museum | z_commercial.js | CLUB-30 museum exhibits cost money, raise the pull and add weekly income and costs |
| CLUB-31 | Big screen ads and content | z_commercial.js | CLUB-31 big screen ad slots stay between 0 and 12 and the content changes the income |
| CLUB-32 | Stadium stands set capacity | x_stadium.js, z_matchday.js | CLUB-32 stadium stands set the capacity and the matchday areas add up to it |
| CLUB-33 | Ticket prices, away end, kids discount | z_matchday.js | CLUB-33 ticket prices, away share and kids discount change the expected crowd and gate |
| CLUB-34 | Matchday catering prices | z_matchday.js | CLUB-34 catering prices can be set within limits and change the spend |
| CLUB-35 | Home match income: gate, catering, season tickets, lounge, screen, fan zone | z_matchday.js, z_commercial.js, z_fanclub.js | CLUB-35 a home match pays gate, catering, lounge, screen and fan zone and fills the report |
| CLUB-36 | Tea hut: daily special, ingredients, weekly profit | z_matchday.js | CLUB-36 the tea hut daily special and ingredients change the weekly profit |
| CLUB-37 | Supporters club membership fee | z_fanclub.js | CLUB-37 the membership fee has limits and drives the expected members |
| CLUB-38 | Supporters club events and tifo choice | z_fanclub.js | CLUB-38 one supporters event a week costs money and level 2 unlocks more |
| CLUB-39 | Fan zone price and activities | z_fanclub.js | CLUB-39 the fan zone entry price stays in range and activities change cost and visitors |
| CLUB-40 | Tapping a building offers its menu | z_shop.js, z_commercial.js, z_fanclub.js, z_matchday.js | CLUB-40 tapping a building offers the matching club page |
| CLUB-41 | Season ticket price buttons (BUG 2) | z_matchday.js | CLUB-41 the season ticket price buttons change the price and keep the cash a number |
| CLUB-42 | Tea hut price buttons (BUG 3) | z_matchday.js | CLUB-42 the tea hut price buttons change the price of a dish |
| CLUB-43 | "Press conference" button on the press page (BUG 4) | l_club.js | CLUB-43 the "Press conference" button on the press page starts the conference |
| CLUB-44 | Stadium looks: stands, roof, pylons, name sign, banner boards | x_stadium.js, l_club.js | manual check: Build each stand level. Open the grounds. Look at the stadium and the sign. |
| CLUB-45 | Kit and sponsor name visible on players and shop shirts | l_club.js, z_shop.js | manual check: Change the kit and sign a shirt sponsor. Look at players and shop pictures. |
| CLUB-46 | Camera scenes, sounds, toasts and animations on club pages | all | manual check: Open each page on a phone. Check the camera moves and nothing is cut off. |
| CLUB-47 | Tifo on the stand and "Preview on the stand" | z_fanclub.js | manual check: Book "Tifo planning" (level 2). Press "Preview on the stand". Play the next home game. |
| CLUB-48 | Other supporter events: away screening, kids day, signing night, coach trip, charity match | z_fanclub.js | manual check: Book each one in a matching week. Check money, fans, group moods and the used slot. |
| CLUB-49 | Match results change member numbers and group moods | z_fanclub.js | manual check: Note members and moods, play a match, open the supporters club. |
| CLUB-50 | Club pub evening and match tifo action on the fans page | l_club.js | manual check: Build the supporters club. Press each action. Check morale and the "prepared" text. |
| CLUB-51 | Marketing effects: media gain, TV sponsor bonus, posters in town | l_club.js | manual check: Run each campaign and compare media, sponsor income and the high street. |
| CLUB-52 | Trophy cabinet and legends in the museum | z_commercial.js | manual check: Win a trophy or keep a player 25 games. Open the museum and check the pull. |
| CLUB-53 | Agent phone call from the chairman, free-agent talks, shortlist star | w_transfer.js | manual check: Play some weeks with the window open. Open a free agent. Negotiate and sign. |
| CLUB-54 | Limited shirts after promotion, title or derby win | z_shop.js | manual check: Win a derby or get promoted. Open the club shop. |
| CLUB-55 | Deadline day starts by itself on Friday evening without opening the market | z_deadline.js | manual check: Play to the last Friday of a window and wait on the grounds. |
| CLUB-56 | Weekly income over a whole season stays balanced | z_balance.js | manual check: Play a season. Watch cash, fans and morale. Not measured by any test. |

## Known bugs

Their tests are marked `test.fail()`. When a bug is fixed, the run reports it; remove the marker then.

1. CLUB-12: on deadline day, "Sell …" sells at once. The confirm screen never shows.
2. CLUB-41: season ticket + and − turn the price into "not a number". During weeks 1–3, after the first home game, the cash then becomes "£NaN" at the week change and stays broken.
3. CLUB-42: tea hut price + and − do not change the price. They jump to the Matchday page.
4. CLUB-43: the "Press conference" button on the press page does nothing. The clubhouse "Press" button works.

## Limits

- Tests check game state and the page, not pictures.
- Many tests set money, buildings or the calendar directly to reach a situation.
- Random events are fixed by seed or forced.
