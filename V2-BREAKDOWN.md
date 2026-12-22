# EWF V2: every change, what it does and how to keep or drop it

Built for Nicko, December 2026. V1.0 (commit c2460f4) is locked and untouched.

## The short version

- V2 is a separate copy on its own branch, called `v2`. V1.0 and the live site haven't changed.
- Everything new lives in one folder, `js/v2` (8 files). The only V1 file touched is `index.html`, which gained 9 lines at the bottom to load them.
- There are 19 upgrades and each has its own switch: GM OFFICE > DAD TOOLS > V2 SWITCHES. The top switch turns the lot off, and then it's V1.0 again.
- No pad has changed. The printed pad guide is still right.
- Nothing in V1 was rewritten or removed. Bret, the tour, the 79 storylines, teases, codes and every toy unlock work as before.

## The 19 upgrades

### The career game

| Switch | What Ellis gets | File |
|---|---|---|
| **CAREER MODE** | Pick one superstar and take them through a 12 week season to WrestleMania. Story scenes with choices, a rival, a partner who might turn, training, promos, meeting fans, bonus goals each week and a big last chance match in week 11. Play each match with the figures or on screen. A season summary at the end, then a new season. | `4-career.js` |
| **SUPERSTAR CAREERS** | Every superstar earns XP and levels up to Level 20, with four skills: power, speed, toughness and star power. Ellis picks what they get better at. A report after each match shows what changed. The LOCKER ROOM shows their record and big moments. | `2-stars.js` |
| **THE BELT ROOM** | Made for the real belts. It shows whose waist each one belongs on, everyone who has held it, and who has stolen it. When a title changes hands a banner says who to put the belt on. | `2-stars.js` |
| **REWARDS TRACK** | 24 small unlocks in between the toy unlocks: pyro, winner celebrations, stage lights, places to fight and picture frames. Matches earn tickets and tickets open crates that Ellis smashes. It also shows how close the next big GM level is, without saying what's in it. | `3-rewards.js` |

### Drama

| Switch | What Ellis gets | File |
|---|---|---|
| **MATCH INTERRUPTIONS** | Somebody crashes the match and Ellis decides what they do. Six kinds: a belt thief, a partner who helps or turns, an attack that can cost the match, "I've got next", the referee knocked out, and a backstage brawl. Each tells him which figure to grab. The results stick: rematches get booked, feuds start, belts stay stolen until they're won back, and it all makes the EWF news. | `5-chaos.js` |

How often: about 1 in 3 one-on-one matches, or 1 in 2 in career matches. Never in the first 2 matches, never two matches running, and never on top of a tease or run-in you already built.

### On the iPad

| Switch | What Ellis gets | File |
|---|---|---|
| **ON-SCREEN MATCHES** | A full match by touch, with no figures or pad. Strikes, grabs, blocks, finishers, pins and kick outs. Skills from the locker room matter. | `6-ring.js` |

On-screen matches count for superstar XP, tickets, history, feuds and titles. They never give GM XP or count towards toy unlocks, so the big unlocks still have to be earned with the real figures.

### The arena show

| Switch | What Ellis gets | File |
|---|---|---|
| **THE HOME STAGE** | A full-screen home page: a big superstar, moving lights, large buttons, EWF news and all the superstars along the bottom. | `7-arena.js` |
| **THE BIG MATCH BOARD** | Both superstars, a giant clock and a crowd meter during the match, big enough to read from the ring. | `7-arena.js` |
| **FULL-SCREEN IMPACTS** | OH MY GOD, table smashes and kick outs fill the screen. A pin attempt shows THE PIN... while everyone waits for the result. | `7-arena.js` |
| **TV ENTRANCES** | A TV name graphic with nickname, wins, level and belt, plus pyro. Pads 4 and 8 make the crowd cheer during entrances too. | `7-arena.js` |
| **WINNER CELEBRATIONS** | Pyro when somebody wins, or whichever celebration Ellis has unlocked. | `7-arena.js` |
| **SHOW OPENINGS AND CREDITS** | A TONIGHT page with the whole card before a show. Afterwards, a magazine cover of the main event winner and rolling credits with ELLIS as General Manager. | `7-arena.js` |
| **ARENA SCREEN SAVER** | After 90 seconds without a touch on the home page, the stage shows off his superstars and their belts. | `7-arena.js` |

### Sound and reliability

| Switch | What Ellis gets | File |
|---|---|---|
| **QUICKER PAD SOUNDS** | Pad sounds are kept in memory, so they start faster. | `8-sound.js` |
| **A CROWD THAT REACTS** | The crowd gets louder after big moments and settles again. | `8-sound.js` |
| **MENU SOUNDS** | A small click on buttons. | `8-sound.js` |
| **KEEP THE SCREEN ON** | The tablet doesn't go to sleep while the EWF is open. | `8-sound.js` |
| **NO INTERNET? NO PROBLEM** | If the Wi-Fi drops, entrances use the superstar's picture, pyro and crowd instead of a video. The app must already be open. | `8-sound.js` |
| **GENTLER FLASHING** | Softens the fast white flashes. | `8-sound.js` |

`1-core.js` is the base the other seven stand on: the switches, the shared look and the links into V1.

After Ellis's first ever match, Bret shows one page introducing the new rooms. Before that, the home page only shows V1's own buttons, so the first day isn't too much at once.

## Good to know

- **Saves:** V2 adds to the same save and doesn't change V1's data format. The new parts are kept under names starting `ewf_v2_`. If you turn V2 off, they sit there unused.
- **What carries over if you go back to V1:** results from V2 matches are normal results, so title changes, feuds and booked matches made in V2 stay.
- **iPad and tablet:** separate saves, as you agreed. The belts on the iPad won't match the real belts on the shelf.
- **Internet:** V1's fonts and entrance videos still come from the internet. V2 doesn't make the app open offline.

## Left out on purpose

- **A ring announcer's voice.** The only one available without recordings is the tablet's own computer voice, which I think would cheapen the show. Recordings of a real person (you or Charlie?) would be brilliant and easy to add.
- **Opening the app with no internet.** It would mean storing copies of the app on the tablet, which can leave Ellis stuck on an old version after you push a fix. Too risky this close to Christmas.

## Test tools

On the V2 SWITCHES page:

- **INTERRUPT THE NEXT MATCH** makes somebody turn up 10 seconds into the next one on one match.
- **TOUCH FIRST ON THIS DEVICE** offers on-screen matches first. It comes on by itself on an iPad.

## What was tested

All in a browser on Nicko's PC, using test saves. Ellis's tablet and the live site weren't touched.

**Played through and working**
- A brand new game: Christmas welcome, signing two superstars, the walk downs, Bret's tour (every stop points at the right button), the first match and the first level up.
- Career mode: a full 12 week season on screen, plus three weeks with only 2 superstars.
- Full shows from the TONIGHT page to the credits, with the auto-player pressing the buttons.
- All 6 kinds of interruption and all 13 choices.
- On-screen matches: GM XP, match count and toy unlocks stay exactly as they were.
- Match boards for one on one, triple threat, tag, handicap, fatal 4-way and Money in the Bank.
- A Royal Rumble show with 10 superstars, start to finish. The Rumble screen is V1's own and V2 leaves it alone.
- An entrance with the internet off.
- Each of the 19 switches off on its own, and everything off, which was V1.0 again.
- Pads 4 and 8 cheering in entrances, using pretend pad presses.
- Screen sizes: tablet (1280 x 800) and iPad, both ways round.

**Not tested. Please try these on the real thing**
- The real pad, tablet and speakers. The pad sounds measured the same length as V1's, but you'll need to feel how quick they are.
- A real iPad in Safari. I only tested the screen sizes, in Chrome.
- Gentler flashing and keep the screen on, on the actual tablet.
- A full Level 1 to 20 run with V2 on. V1.0 has had one, V2 hasn't.

## How to try it, lock it in or merge parts

**Try it first.** Publish the `v2` branch in GitHub Desktop, then turn on a branch deploy for `v2` in Netlify. It gets its own web address with its own saves, so the live site isn't affected.

**Lock in all of V2.** Merge `v2` into `main` and push. Take a backup from DAD TOOLS on the tablet first if there's anything on it you want to keep.

**Merge only some of it.** Merge everything, then change the starting setting of anything you don't want to off. That's safer than leaving files out, because some parts use each other. Tell me which ones and I'll do it.

**Go back.** Turn off EVERYTHING IN V2 in the switches, or delete the 9 V2 lines at the bottom of `index.html`.
