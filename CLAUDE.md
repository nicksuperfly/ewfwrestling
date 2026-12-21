# Ellis's Main Event - EWF Universe

Nicko's Christmas present for his son Ellis (launch: Christmas Day 2026). A wrestling web app that runs alongside Ellis's real WWE figures: a MIDI pad for match sounds, generated show cards (Book a Show), storylines, feuds, titles, a GM career with levels and unlocks, and superstars signed with codes from the figure boxes.

Nicko is the user. Ellis is the player. Write everything the app shows for a kid: simple, exciting, kind.

## Where things live

- Repo: github.com/nicksuperfly/ewfwrestling. Nicko commits and pushes himself with GitHub Desktop. Never commit or push for him unless he asks.
- Live site: ellis-wrestling-federation.netlify.app. Netlify is linked to GitHub, so every push to main deploys automatically. (The old ellismainevent site is stopped.)
- Plain static site, no build step: index.html plus js/1 to js/19, images and mp3s in the root, pad sounds in sounds/.
- BATCHES.md is the change log. Newest batch at the top.

## Code structure

- js/1-vault-audio.js: SECRET_TALENT_VAULT (code-unlock superstars), showIntros (comma separated URLs pick one at random), show names and logos.
- js/2: achievements, GM profile, levels (LEVEL_LADDER), unlock showcase, commentator intros.
- js/3: storylines and feuds (getRivalries, getAlliances). js/4: tournaments, Rumble, history screen. js/5: match engine and generateShowCard. js/6: tutorial (Bret's walkthroughs). js/7: personality, promos (PROMO_TAGS for fight promos), nicknames, EWFP scene engine. js/8: create a show. js/9: commissioner. js/10: MIDI pad engine (sounds("pin - kickout", N) counts numbered files). js/11 to js/19: later batches.
- Later batches extend earlier code with wrappers: save the original, reassign both window.X and the bare global, and mark the wrapper with a __bNN flag so it never double-wraps. Add new batch work this way (or in a new js/NN file plus a script tag at the end of index.html) rather than rewriting old files.
- window.ewfPostProcessShowCard(showKey, bouts, activeW) is the hook for changing a generated card.
- Belt placement per superstar: BELT_FIT in js/17 ({ y, x, s } plus optional mc: {...} override for the match card).
- Useful localStorage keys: ewf_gm_profile, ewf_unlocked_vault_ids, ewf_acknowledged_levels, ewf_week_no, ewf_chyna, ewf_jesse_arrived, main_event_history, championship_holders, ewf_rivalries, custom_alliances.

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

## Current state (18 Dec 2026)

- Batch 30 pushed 17 Dec (commit 430a200).
- Batch 31 in progress (final testing before Christmas): see BATCHES.md.
