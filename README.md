# Yupu baby – private baby log (offline PWA)

All data stays in the app on each iPhone. Nothing is sent anywhere.

## Install (once, ~10 min)
1. Create a free GitHub account, then a new **public** repository, e.g. `yupu`.
   (The code is public; your baby's data never leaves the phone.)
2. Upload all files and folders from this folder: index.html, sw.js, manifest.webmanifest, the 3 icons, and the `css`, `js` and `fonts` folders.
   (`tests`, `package.json` and `.github` are only for development and can be left out.)
3. Repo → Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)` → Save.
4. After ~1 minute open `https://<your-username>.github.io/yupu/` in **Safari** on the iPhone.
5. Share button → **Add to Home Screen**. Always open Yupu baby from that icon.
   The home-screen app keeps its own data, separate from Safari.
6. Open it once while online; after that it works in airplane mode.
7. Repeat steps 4–6 on your partner's iPhone.

## Syncing the two phones (shared iCloud Drive folder)
One-time setup: on either phone, Files app → iCloud Drive → New Folder (e.g. "Yupu Backups") →
long-press it → Share → add your partner → they accept the invite once.

Ongoing: in the app, Settings → Share backup → Save to Files → the shared folder.
On the other phone, Settings → Import backup → pick the latest file from that folder.
Imports merge by entry: new entries are added, the newer version of an edited entry wins,
deletions carry over. Either phone can back up any time; the other imports whenever convenient.

(AirDrop works the same way too, if you'd rather send the file directly instead of using a shared folder.)

## Backups
iOS can clear web-app storage in rare cases. The app nudges you after 7 days without a backup;
keep the latest .json in iCloud Drive.

## Updating the app
Replace the changed files in the repo (usually index.html, sw.js and the `css` and `js` folders).
While the app is open and online it notices the new version and shows "A new version is ready – Reload".
Otherwise the next launch uses it.

## Alternative host
Netlify Drop (app.netlify.com/drop): drag this folder in, get an https link, same steps 4–7.

## Importing from Nara Baby (one time, repeatable)
In Nara: export your data as CSV and save it to Files.
In Yupu baby: Settings → Just import → pick the Nara .csv file.
Feeds, sleep, diapers (with temperatures found in notes), bottles, growth, meds, vaccines,
routines and pumping all come across. Entries already logged in Yupu baby within 5 minutes
of a Nara entry are skipped as duplicates, and importing a newer Nara export later only adds what's new.
Import on one phone, then use Sync now so the other phone gets it too.

## Automatic sync (v2)
Needs: a PRIVATE repo (e.g. `my-app-data`) and one fine-grained token per phone
(Repository access: only that repo; Contents: Read and write).
On each phone: Settings → Automatic sync → Repository `username/my-app-data` → paste that phone's token → Test and turn on.
Turn it on first on the phone with the full history, then on the second phone.
Data is stored as one file per month in the `yupu/` folder of the private repo.
Syncs on app open, ~15 s after each entry, and every minute while open. iPhone does not allow background sync.
If a token expires: Settings → Turn off or change token → turn on again with a new token.

## v3.0.0 (1 Oct 2026)
- **Timer sync:** a running sleep or feed timer shows on both phones (with the name of the phone that started it); either phone can stop it, move its start, or discard it. Stopping on both phones still gives one entry. Needs automatic sync on both phones, both on v3.
- **Checks tab:** U-checks U1–U9 (G-BA windows) and the STIKO 2026 infant vaccinations, worked out from the birth date. Anything already mentioned in your log counts as done (e.g. "U4" in a note, "Vaccine: RV"). Tap an item to log the date; "Not planned" hides a vaccine from reminders. The Today screen shows one line when something is due.
- **Add to calendar:** Checks → Add to calendar creates an .ics file. Save it to Files, tap it, and choose Add All. Re-exporting later updates the same events in most calendars; delete old ones if you see duplicates.
- **Export names** now include date, time and phone: `yupu-backup-2026-10-01_1504-iPhone.json`, `yupu-export-2026-10-01_1504.csv`.
- **Swipe down** to close Settings and any entry sheet.
- **New icon.** Three options are in `icon-options/` (A is in the app by default). To switch, copy that option's `icon-180.png`, `icon-192.png`, `icon-512.png` over the ones in the app repo. iPhone keeps the old home-screen icon until you remove the app icon and add it again from Safari — back up first, since that also clears the app's data on the phone (or rely on automatic sync).

## v3.1.0 (1 Oct 2026)
- **Visit summary** (Checks → Visit summary): one page for the paediatrician covering the last 7/14/30 days — feeding, sleep, diapers, solids, temperatures, medication, growth with percentiles, vaccinations, U-checks and your questions. Print or save as PDF, share as a file, or share as text. Averages only count days that have entries.
- **German interface**: Settings → Language → Deutsch. Per phone; stored data stays the same, so mixed languages across the two phones are fine.
- **Search** in History across every entry (notes, foods, medication, who logged it).
- **Forgotten-timer guard**: a sleep over 14 h or a feed over 90 min asks "Still going?" and lets you set the real end time.
- **Time since medication** on Today for anything logged as "Medication: …" in the last 48 h, with "Log again". Times only, no dosing advice.
- **Night light on a schedule** (Settings → Night light → On a schedule). At night the main buttons get bigger and move above the clock. The moon button turns it off until the morning.
- **Insights**: longest stretch last night (Today + Trends chart), "usually naps after about …" from the last 7 days, and a last-7-days-vs-previous-7 card in Trends (also on Today on Sundays).
- **Change history**: every edit keeps the previous version (who/when), restorable from the entry. **Recently deleted** (Settings → Data) restores anything deleted in the last 30 days on either phone.
- **Check data** (Settings → Data): finds duplicates, a sleep inside another sleep, overlaps and odd durations, with one-tap fixes (all restorable).
- **Storage moved to IndexedDB**. On first start of 3.1 your data is copied over and checked; the old copy is kept on the phone as a fallback. Settings → Storage shows "saved in IndexedDB".
- **Monthly restore point** in the private sync repo (`yupu/snapshots/`), Settings → Automatic sync → Restore points. Restoring brings back entries that are missing or deleted; it never overwrites newer edits.

Update both phones to 3.1: a phone still on 3.0 can sync fine, but an edit made there won't carry the version history.

## v3.1.2 (16 Oct 2026)
New app icon in the shared high-tech style (Footprints). To see it on the home screen, remove the app and add it to the Home Screen again (back up or turn on sync first: removing the app deletes its data on that phone).

## Development
The app has no build step: the files in this folder are what runs on the phone.
- `index.html` – page skeleton
- `css/app.css` – all styling (light, dark and the red night light)
- `js/app.js` – the app; `js/i18n-de.js` – German interface; `js/who.js` – WHO growth tables
- `fonts/outfit.woff2` – display font for numbers and headings (SIL Open Font License, see `fonts/OFL.txt`)

Tests: `npm install`, then `npm test` (Playwright, Chromium at iPhone size). They also run on GitHub for every push.

## v3.2.0 (18 Oct 2026)
- **New look:** frosted header, floating tab bar, raised cards, glowing sleep and feed arcs on the day ring, a live pulse on running timers, sheets that slide up smoothly, a soft transition between tabs, and a new display font for times and numbers. Night light (red) stays flat and dim. Motion is off when iPhone's Reduce Motion is on.
- **Start earlier:** hold Left, Right or Sleep to start the timer 2–45 minutes back, or at a set time.
- **Swipe to delete:** swipe an entry left in History or Latest; Undo brings it back (and Recently deleted still has it).
- **Welcome in three steps** on a new phone: baby, this phone, how your data is kept.
- **Text size** (Settings → Text size): Standard, Large, Larger. Larger puts the quick buttons in two columns.
- **Tap a bar** in Trends to see that day's numbers.
- **Update notice:** "A new version is ready – Reload" instead of waiting for the next launch.
- **Smoother screen:** the screen is only redrawn when something on it changed, so scrolling and typing are never interrupted by the minute refresh.
- **Accessibility:** the day ring and charts describe themselves to VoiceOver; timers are marked as timers; the current tab is announced.
- Sync settings explain where the GitHub token is kept and how to remove it.
- Code split into separate files with automated tests (see Development). No data changes.

## v3.3.0 (26 Nov 2026)
**Update both phones on the same day.** Medication and pumping are new entry types. A phone still on 3.2 shows them as plain rows it can't open, and its Vitamin D card won't see a dose given on a 3.3 phone.
- **Themes** (Settings → Look): Calm, Blossom, Sage, Ocean, Latte, Lavender and OLED black. Each has a light and a dark version and follows Auto / Light / Dark, except OLED black, which is always dark. A theme applies as soon as you tap it. The red night light still takes over at night. Per phone.
- **What you track** (Settings, and step 3 of the welcome): switch off what you don't use: Breastfeeding, Bottle, Pumping, Sleep, Diapers, Solids, Medication, Daily medicine card, Temperature, Growth, U-checks and vaccines, Insights. Switching something off hides its buttons, tabs, filters, charts and Visit summary sections. Nothing is deleted: old entries stay in History → All and in search, and sync carries them as before. Per phone. For a new baby, Solids start off; at about 5 months a card offers to turn them on.
- **Medication** has its own button and sheet: medicine (recent and common ones as chips), dose and unit, how it was given, reason, temperature, note. Picking a medicine fills in its last dose. Today shows time since each medicine and the number of doses in the last 24 h, with Log again (same dose). Still no dosing advice. Tick **Every day** to get a Given / Not yet card on Today; Vitamin D works this way now. Doses show as small marks under the temperature chart in Trends. The Visit summary lists each medicine once, with its dose and times.
- **Pumping** has its own button and sheet: left, right, total and duration. It has totals on Today, a chart in Trends and a line in the Visit summary. Switched on automatically if you already had pumping entries.
- **Stool details:** tap Dirty or Both and a short panel opens: colour (as real swatches), consistency, amount, and mucus, blood streaks or undigested food. Wet still saves in one tap. "Save without details" skips the panel. Settings → What you track → Stool details: ask after Dirty, only when I tap "+ Stool details", or off. A **Nappy rash** chip sits on every diaper. History shows "Dirty · mustard, seedy, medium" with a colour dot. Trends has a stool card. Pale, white or grey, red and black stool (after the first week) and blood streaks are shown in red like a fever reading, and come first in the Visit summary under "Stool to mention". Today shows when the last dirty diaper was.
- **Your old entries move over on the first start:** Other entries labelled "Medication: …" (or naming a common medicine) become medication entries with the dose read from the label, "Vitamin D" becomes a medication entry, and "Pumping" becomes a pumping entry with the amounts read from its note. Each keeps its id; Earlier versions → Restore turns one back. Entries a 3.2 phone adds later are moved on the next start.
- **Nara import** now brings medication, pumping and stool colour and texture across as proper fields.

## v3.4.0 (26 Nov 2026) — smoother
No data changes; works alongside phones on 3.3.
- **Diaper without a sheet:** tap Diaper on Today and Wet / Dirty / Both appear right under the buttons. Wet saves at once. Dirty and Both open the stool details, or save at once if Stool details is set to "when I tap" or off. More… opens the full sheet. A tap anywhere else closes it.
- **Time ruler** for new entries, "Started earlier?", the start-time adjustment and the end time: slide the scale (past is to the left), it settles on 5 minutes; ‹ and › nudge by a minute. "Pick another day or time" brings back the date and time field. Editing an older entry keeps the field.
- **Gestures:** swipe sideways to move between tabs. Swipe a row right to log the same again (diapers, bottles, medication, solids, pumping, other); swipe left still deletes. On Today, pull down from the top to sync now (with automatic sync on).
- **Motion:** tabs slide in from the side they live on, and one highlight glides along the tab bar. Sheets grow out of the button or row you tapped and follow your finger when you drag them down; a flick closes them. New entries slide into the lists with a short glow and deleted ones fold away. Timer and total digits roll. Logging from a quick button pops it with a check mark, and saves show a check in the message. On Today the sleep arcs draw in, markers pop in and the hand sweeps to now; tap an arc or a marker to open that entry. In Trends the bars grow in one after another and the temperature line draws in.
- **Order of quick buttons:** Settings → What you track → Order of quick buttons.
- **Lighter cards:** in light themes cards are lifted by their shadow alone, without an outline.
- **Taps you can feel** on iPhones with iOS 18 or later, where Safari allows it.
- Under the hood: the screen is now updated in place, so only what changed moves. iPhone's Reduce Motion turns the animations off; the red night light stays flat and dim (no glow, no rolling digits).

## v3.5.0 (4 Dec 2026) — friendlier
No data changes; works alongside phones on 3.3 and 3.4.
- **Buttons stay in reach while a timer runs:** with a sleep or feed running, the quick buttons sit right under the timer, above the day ring, so a diaper or bottle needs no scrolling.
- **Diaper tray in view:** Wet / Dirty / Both scrolls up above the tab bar when it opens near the bottom of the screen.
- **Nap due:** once the usual wake window has passed, Today says "nap due" instead of a nap time that is already over.
- **Wake windows in History:** each sleep shows how long the baby was awake before it (with Insights on).
- **Recent foods as chips** in the Solids sheet: one tap fills the food and its last amount and unit.
- **Bottle starts from the last bottle on either phone**, so the partner's usual amount and milk are already set.
- **Growth:** a line under the chart with the change since the previous measurement (e.g. "+600 g in 7 weeks, about 84 g a week").
- **Settings save as you go.** No Save button; a row of jumps at the top goes to Baby, Look, What you track, Night light, Sync, Backup and data. Changing the language redraws Settings in place.
- **Smaller fixes:** "1 wet diaper" instead of "1 wet diapers"; Foods → Recent names the day; sleep bars in Trends read "12h 54m" instead of "12.9"; the time ruler no longer prints a time on top of "now"; the dose field shows its whole placeholder; the rolling timer digit no longer floats over the title.
- Tests run in the app's time zone, so they pass at any hour.
