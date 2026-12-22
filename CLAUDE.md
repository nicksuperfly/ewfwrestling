# Ellis's Main Event - EWF Universe

Nicko's Christmas present for his son Ellis (launch: Christmas Day 2026). A wrestling web app that runs alongside Ellis's real WWE figures: a MIDI pad for match sounds, generated show cards (Book a Show), storylines, feuds, titles, a GM career with levels and unlocks, and superstars signed with codes from the figure boxes.

Nicko is the user. Ellis is the player. Write everything the app shows for a kid: simple, exciting, kind.

## Where things live

- Repo: github.com/nicksuperfly/ewfwrestling. Nicko commits and pushes himself with GitHub Desktop. Never commit or push for him unless he asks.
- Live site: ellis-wrestling-federation.netlify.app. Netlify is linked to GitHub, so every push to main deploys automatically. (The old ellismainevent site is stopped.)
- Plain static site, no build step: index.html plus js/1 to js/20, images and mp3s in the root, pad sounds in sounds/.
- BATCHES.md is the change log. Newest batch at the top.

## Code structure

- js/1-vault-audio.js: SECRET_TALENT_VAULT (code-unlock superstars), showIntros (comma separated URLs pick one at random), show names and logos.
- js/2: achievements, GM profile, levels (LEVEL_LADDER), unlock showcase, commentator intros.
- js/3: storylines and feuds (getRivalries, getAlliances). js/4: tournaments, Rumble, history screen. js/5: match engine and generateShowCard. js/6: tutorial (Bret's walkthroughs). js/7: personality, promos (PROMO_TAGS for fight promos), nicknames, EWFP scene engine. js/8: create a show. js/9: commissioner. js/10: MIDI pad engine (sounds("pin - kickout", N) counts numbered files). js/11 to js/19: later batches. js/20: Dad Tools menu and Batch 33.
- Later batches extend earlier code with wrappers: save the original, reassign both window.X and the bare global, and mark the wrapper with a __bNN flag so it never double-wraps. Add new batch work this way (or in a new js/NN file plus a script tag at the end of index.html) rather than rewriting old files.
- window.ewfPostProcessShowCard(showKey, bouts, activeW) is the hook for changing a generated card.
- Belt placement per superstar: BELT_FIT in js/17 ({ y, x, s } plus optional mc: {...} override for the match card).
- Useful localStorage keys: ewf_gm_profile, ewf_unlocked_vault_ids, ewf_acknowledged_levels, ewf_week_no, ewf_tutorial_state (tour, guided match, walkSeen, cutSeen), ewf_personality (good/bad guys, relationships, deeds, turnedWk), ewf_chyna, ewf_jesse_arrived, main_event_history, championship_holders, ewf_rivalries, custom_alliances, ewf_booked_matches, ewf_comm_desk_last.
- Figure and present codes live in the code itself (defaultWrestlers in js/1 for the core four, SECRET_TALENT_VAULT in js/1, window.EWF_GIFT_CODES for the gift sets). Read them from there when testing; never copy them into notes or commits.

## Rules (keep these)

- UK English, no em dashes, kid-friendly wording.
- Never write the Dad PIN or any present/figure unlock code into BATCHES.md, comments or anything committed. Saying a code in chat to Nicko is fine.
- Don't change the text or images of Nicko's 79 storylines.
- sounds/ is for pad sounds only; every other mp3 goes in the root folder.
- Never overwrite Nicko's original images or files unless he names them and says so. Shrinking images he's approved: PNG pose ~832x1248, square card images 1024 quantised.
- Don't press Save in the MIDI Suite. Never run git stash.
- Ask Nicko before starting a new batch section in BATCHES.md. Within a batch, add a row per change: what changed (Nicko, date), which files, status.
- The Superfly brand rules are for Superfly documents, not this app.

## How we work

1. Nicko tests (often with Ellis on a tablet) and sends bugs and ideas, usually with screenshots.
2. Log each as a row in the current batch in BATCHES.md, make the change, run `node --check` on every JS file touched.
3. Test in a browser before saying it's done: serve the folder (`python3 -m http.server 8765`) and drive it with Playwright, or use VS Code Live Server. Check the console for errors. For anything that waits on videos, let it run instead of clicking straight through (a 30-second entrance cut-off bug hid that way).
4. Show Nicko a screenshot for anything visual. Keep replies short.
5. Nicko pushes when the batch is ready; mark the batch "pushed <date> (commit <id>)".

## Final browser test (Christmas 2026)

Nicko wants a full play-through in a real browser before Christmas Day. Goal: check pacing, every unlock and tease, Bret's tips and walkthroughs, and the cutscenes, and report how the app actually behaves against how it's meant to.

**Set-up**
- Serve the folder locally (`python3 -m http.server 8765` or VS Code Live Server) and test there, in a separate browser profile. Don't touch Ellis's tablet or the live site's saves.
- Start fresh: clear the site's data (DevTools > Application > Clear site data, or `localStorage.clear()` then reload). RESET THE WHOLE EWF needs the Dad PIN, so don't use it; ask Nicko if a PIN screen ever blocks you.
- Play like Ellis: Christmas welcome, enter 2 favourite codes when Bret asks, the tour, the guided first match, then the other figures. Gift sets (Money in the Bank, Slambulance, Hardcore) can come a little later.
- Let entrances, intros and walk-downs play rather than skipping everything: some flows only move on when a video ends. In a headless browser YouTube may be blocked; then you can fake a video ending with `window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ event: 'onStateChange', info: 0 }) }))`.
- Matches need some length: teases (Undertaker gong at Level 4, Kane at Level 8, DX "Are you ready?" at Level 19), run-ins and Chyna's interference fire 20 to 45 match-seconds in. A match finished in a few seconds will never show them.

**The pad (no hardware)**
- `EWF_PAD.handlePad(n)` presses pad n (1 to 16) as a test press. `EWF_PAD._midi(EWF_PAD.FIRST_NOTE + n - 1)` sends a fake MIDI note.
- Layout: 1 pin attempt, 2 kick out, 3 the 3 count, 4 crowd, 5 submission attempt, 6 tap out, 7 rope break, 8 OH MY GOD, 9/10 Rumble, 11/12 ladder, 13 table, 14 chair, 15 cage escape, 16 cage slam. The 🎛️ PADS button shows the guide.
- In DQ-able matches (Normal, Normal Tag, Special Guest Referee, 2 out of 3 Falls, Submission, Lumberjack) a chair or table press brings up the DQ screen. A DQ'd or counted-out champion keeps the belt.

**Test helpers already in the code**
- `ewfSethAttackTest()` (Seth's mystery attack), `ewfStephHijackTest()` (Stephanie grabs the mic), `ewfBoardroomTest()` (boardroom decree), `ewfTrophyTest(n)`, `ewfTeasePlan()` (what tease is armed for this match), `ewfPadTour()` (Bret's pad tour, runs once).
- 🔐 DAD TOOLS in the GM Office (behind the PIN) has every backup, test and reset in one menu (js/20). From the console, `ewfDadToolsTest()` opens it without the PIN; ask Nicko rather than guessing the PIN. New test buttons go in this menu, not on Ellis's screens.

**What to expect (these are by design, not bugs)**
- Pacing from the 21 Dec automated run: Level 20 after about 35 shows / 114 matches. Levels 2 and 3 come in the first match and show; Levels 4 to 8 about a show each; then 2 to 4 shows a level. WrestleMania (600 XP) is open from Level 1.
- Seth's mystery attacks only happen at Levels 12 to 14, after a match, back on the home screen (never mid-show), so pause at home between shows.
- Corbin and Bret's "lost 5 in a row" title shot: at most one every 10 matches.
- A superstar who turns good or bad stays that way for at least 3 weeks (a week = a show, or a single match). At most a third of the roster can be bad guys at once.
- Tag teams form from the limo (rarer now), the "want to team up" office scene (needs two unteamed mates), Story Line alliances, the Hall of Fame handshake, the DX reunion and the Universe screen.
- Rare by nature: hospital escapes (at least 8 weeks apart), boardroom decree (a champion out injured for a while), loser leaves the EWF (same pair 15+ meetings and a blood feud showdown), Money in the Bank stalking, Road to WrestleMania (after a Royal Rumble where the winner isn't already the World champion).

**Reporting**
- Write findings for Nicko in plain English: what you did, what happened, what should have happened, screenshot. Separate real bugs from tuning suggestions.
- Fix real bugs only with Nicko's go-ahead, and log them in a new batch only after asking him (see Rules).

## Current state (22 Dec 2026)

- Batch 32 pushed 22 Dec (commit 66885e7). A full Level 1 to 20 play-through was done on it (131 matches, 40 shows).
- Batch 33 (fixes from that play-through, fewer hospital escapes, one Dad Tools menu) pushed 22 Dec as V1.0. Check `git log` and BATCHES.md for the latest.
