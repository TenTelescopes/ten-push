# Handoff notes for the next working session

Read this first, then `README.md`. Written 2026-11-16 at Build 54.

## How the project is worked on

- The app is a plain web app (HTML, CSS, vanilla ES modules) in `docs/`, served by GitHub Pages at
  https://tentelescopes.github.io/skyward-pushto/ from branch `main` of `TenTelescopes/skyward-pushto`.
- Since Build 153 the assistant makes each commit on the Mac ("Build NNN" plus a short description, same author as
  the earlier commits, no co-author or session lines). Since Dec 25 2026 the assistant pushes each build itself (asked for: "Go ahead and push unless you feel like there is a major risk of instability or other problems"); hold back and ask when a build carries a real risk. Never force-push without asking.
- `README.md` and the repository's About text on GitHub are kept up to date as the app changes (asked for at Build 155).
- No personal names or private details anywhere in this public repository.
- Screenshots are kept current too (asked for Nov 30): the three in `media/shots/` (README, and the Discord intro post
  links to the same files) and the three-phone picture on the GitHub profile page
  (`images/skyward-pushto-three-screens.jpg` in the separate repository TenTelescopes/TenTelescopes). Retake them when a
  build changes what they show. The scripts are in `tools/shots/` (they need Node with Playwright, and a Toronto test
  location is built in so no private place appears).
- After every delivery, end with the link above and the build label to expect, so he can tap it and confirm what his phone loaded.
- Each build: bump the label in `docs/index.html` ("Build NN · Mon DD") and the cache name in `docs/sw.js`
  (`skyward-pushto-vNN`). New files under `docs/` must be added to the FILES list in `docs/sw.js`.
- Writing files to the PC has, more than once, reported success without changing the file. After every write, read the
  files back and compare them byte for byte with what was tested. Rewrite any that differ.
- Audience: first-time astronomers. Keep it practical and fun, few hurdles before the app starts, plain wording.
  the owner wants direct, evidence-based answers and to be told plainly what is untested.

## Testing

- Unit tests: `npm test` (9 files in `test/`). All pass at Build 54.
- Browser walkthroughs: `tools/walk/` (Playwright, iPhone-sized). Serve `docs/` first: `python3 -m http.server 8765`
  from `docs/`, then `node tools/walk/<script>.js`. They load `http://localhost:8765/?sim`, which shows a
  "Simulate sensors" button on the start screen. In the page, `window.sim` is the simulated phone (`bend`, `noise`,
  `trueOffset`, `alpha`, `beta`) and `window.simGoto(label)` points the simulated scope at an object.
  - `walk2.js`, `walk3.js`, `walk4.js`: every screen, secondary flows, no-sensor paths (look for `errors: []`).
  - `sky31.js`: the sky darkness check pictures.
  - `look28.js`: splash, start screen, Day/Night fader, in-app look (screenshots).
  - `guess27.js`: unaligned sky view with no compass, direction set by hand, no sensor data.
  - `corr.js`, `jump.js`, `domeshot.js`: sky correction end to end, heading jumps, the dome card (slow: allow 5–10 min).
  - `blank43.js`: draws every target in every eyepiece and lists any preview that comes up empty.
  - `gate.mjs`: thousands of simulated sessions for the sky-correction safeguards (Node only, no browser).
  - Start-screen flow in scripts: untick `[data-step=...]`, click `[data-act=...]`, then click `#l-go`.
- Nothing has been tested on a real telescope. On a real iPhone only informally, by the owner.

## Not yet verified on real hardware

- Sky correction (Build 26): simulator only. The dome card shows replay numbers; read them on the first night out.
- Sounds (the iPhone silent switch may mute them), screen wake lock, the motion-permission prompt.
- The Phone check-up has never been run on the telescope.
- Posting scores to the Wix leaderboard from a phone.

## Open questions waiting on the owner

- Build 27: on his iPhone 16 Pro, the unaligned sky view was blank. Two causes were found and fixed in the simulator,
  but which one his phone hit is unknown. Ask what the line above the chart says in Explore with no set-up:
  "No compass." (compass reading missing), "Sensors are off" (motion access), or just the chart (something else).
- Start screen (Build 28) takes two taps (tile, then Start). He may prefer one.
- Eyepiece apparent field: 62° assumed for the 23, 10 and 4 mm. (The 200 Visual is confirmed as 200 mm f/4, 800 mm.)
- `docs/data/blurbs.js`: about 95 object notes and the double-star figures were written from general knowledge. Skim them.
- Light-pollution map by GPS: the candidate data is CC BY-NC; needs a licence decision before use.

## Next feature: satellite alerts (not started)

The owner's request: alerts for the roughly 100 brightest or most notable satellites and space stations, about one minute
before they appear, with a short note on what each is. The user can switch it off.

Plan:
- Orbit data: CelesTrak "visual" group (about 100 brightest), fetched by the app and cached; refresh every few days.
  The feature needs internet occasionally; say so in the app and degrade quietly when the data is stale or missing.
- Orbit maths: an SGP4 library (satellite.js is the usual one). Vendor it into `docs/vendor/` with its licence and add it
  to the service-worker FILES list, rather than loading it from a CDN at runtime.
- A pass is worth an alert only if the satellite is sunlit, the observer's sky is dark enough (sun below about −6°),
  and it climbs above about 20°. Compute passes for the next few hours in the background, not every frame.
- Alert: a toast about a minute ahead with where to look (direction and height), how long it lasts, and one line on
  what it is. Tapping it could show the track on the sky view. Setting in More, on by default.
- Test against a published pass prediction for the ISS at a known place and time before trusting it.

This was deferred because the previous session could not install packages or reach CelesTrak from its workspace.
Check both first. If the workspace still cannot reach CelesTrak, vendor the library, mock the data for tests, and tell
The owner the live fetch is untested until he tries it.

## Double-star classification (labels agreed with the owner; data incomplete)

Labels, agreed 2026-11-16: **True binary**, **Likely binary**, **True multiple**, **Likely multiple**, **Optical double**,
**Optical multiple**, and plain **Double star** when not known. "True" = bound by gravity and confirmed (an orbit is
measured somewhere in the system); "Likely" = same distance and common motion but not proven. Lists show only the label;
the object page adds one plain sentence ("bound by gravity" is spelled out there).

`docs/data/blurbs.js` has `DOUBLE_NATURE` with codes (tb, lb, tm, lm, od, om, unsure) for about two dozen well-known
doubles, entered from general knowledge. The other ~95 show as "Double star", and no optical doubles are marked yet.
Fill the rest from a real source: Washington Double Star Catalog note codes first (orbit, proper motion says physical or
not, parallax same or different), Gaia distances and motions for both components to fill gaps; leave anything unclear
as "Double star". The catalogue entries carry a `wds` discoverer code to match on. Label by the main pair; mention an
unrelated extra star in the object-page sentence. Still open with the owner: whether to add a small symbol beside the label
(linked rings = bound, separate dots = optical) and a "True pairs only" filter in Find.

## Smaller ideas not built

- A realistic sky background in the eyepiece preview.
- Feeding observing-log results back into the visibility ratings.

## Build 55 notes
- Splash now uses the owner's own side-view render (`docs/icons/skyward.webp`, cut out from his image) instead of a drawing. He wants to start realistic and move toward whimsical from there. The tube no longer swings (single image).
- First-run question "Does your telescope have a phone dock?" (`askDock` in main.js, `state.dock` 'yes'/'no', changeable in Setup). Naming: the **phone dock** is standard; it sits on a **bridge mount** that is specific to the telescope. No link for people without a dock yet (the owner has not given one). `state.dock` does not change the pointing maths.
- Build 56: splash image regenerated from the owner's second, line-free render: simplified, thin lines between features, slim cream edge, gold sparkle, original logo pasted back. He called it "fine for a little phone splash screen".
- Build 57: chart label for the unaligned scope marker is now "Best guess" (was "scope? (guess)"). Note: another chat is editing the same deploy copy (focuser picker in Setup); the PC main.js for Build 57 does NOT include that picker.

## Build 58 notes
- **Blocked sky** (`docs/js/horizon.js`, UI `renderHorizon` in main.js, More → Blocked sky). `state.horizon = { h: [72 heights, 5° bins], how: 'taps'|'trace', rough, lat, lon, when }`. Quick way: tap one of 8 compass wedges to step clear → 15° → 30° → 50° → blocked. Accurate way: trace the skyline with the scope (uses `pointing()` when aligned; falls back to the compass guess, flagged "rough"). Used by: the chart (shaded band), `rateNow` (cause `blocked`), `planTargets` (`horizon` option), and the Marathon.
- **Messier Marathon** (`docs/js/marathon.js`: `marathonList`, `pick`, `nightOf`; UI `renderMar`/`updateMar` in main.js). `state.marathon = { night, start, found: {key: ms}, tap: [], later: {key: ms}, over }`, `state.marathonBest`. Order: anything that would be lost if left (deadline rule) first, otherwise nearest hop weighted by time left. "Got it" is accepted when the sensors agree (within 3 found-radii), otherwise needs a second tap and is counted as "on your word". Finds go into the observing log.
- Game tab is now two cards: Messier Marathon and Race (the three race styles are a dropdown).
- Includes the focuser picker in Setup that another chat added to the shared working copy (checked: renders and saves).
- Tests: `test/marathon.test.mjs` (horizon + marathon). Walk-throughs: `tools/walk/b58.js`, `b58b.js`, `b58c.js`. Older walk scripts that click the old Game lobby style buttons will need updating.
- Simulator only. Not tried on a real phone or telescope.
- Build 59: Blocked sky is reachable from the start screen (`#l-hz`), Plan (`#pl-hz`), Push (`#p-hz`) and More; `openHorizon(from)` and the back button return to where you came from. "Trace the skyline" starts the motion sensors itself if they are off (`beginTrace`). The trace now waits for a "Scope is on the skyline — start" tap before recording, and sweeping over a direction again replaces the earlier reading.
- Build 60: Marathon sync stars. Before a hop that ends more than 40° from the last thing synced on, the Marathon offers a bright star within 25° of the target (`syncStarFor` in marathon.js): Centred — Sync, or Skip the star. On by default; `state.marSync` toggles it (Play screen checkbox and a button during the marathon). Sync stars do not score.
- Build 61: M40 (Winnecke 4) had no pair data, so its eyepiece preview was empty. Added the pair (9.7/10.1, 52.8″, PA about 77°) and marked it as the first "Optical double". PA is from memory, not looked up.
- Build 62: the Sync button in the observing action bar now shows the target name above "Centred — Sync", so the previous/next arrows show what they changed.
- Build 63: the Sync button label is now "It’s centred — sync" everywhere (observing bar and Marathon sync-star step).
- Build 64: guards on Sync (`doSync`). Refused outright when the scope height differs from the object by more than 4° (10° before alignment), since height comes from gravity. A sideways correction over 15° on the sky needs a second tap within 8 s, unless the app was put away (`align.suspect`). `undoSync()` restores heading, drift and correction data; button on the Align screen. `doSync` returns false when refused.

## Build 65 notes (Nov 17)
- **Saved places** (`docs/js/places.js`, UI at the top of Blocked sky). `state.places = [{ id, name, lat, lon, elev, horizon }]`, `state.placeId`. Every horizon change goes through `setHorizon()` so the current place keeps its own map. `usePlace(id)` sets the site and the horizon. `siteMoved()` runs after a GPS fix or typed coordinates: stays, switches to the one saved place within 0.5 km, asks when several are there, or leaves. No reverse geocoding (it would send the location to an outside service), so place names come from the user: quick chips (Backyard, Front yard, Cottage, Park, Dark site) or a typed name.
- **Kept plans**. `state.plan` (working plan) now has `id, notes, name, nameSet, placeName`; `state.plans` holds the others, newest first, max 60. Nothing needs a Save button: "New plan" and "Open" stash the working plan automatically if it has targets or notes. Names are automatic ("Tue Nov 17 evening · Backyard", from `planAutoName`) until renamed. Notes are a free-text box on the plan.
- Tests: `test/places.test.mjs`. Walk-through: `tools/walk/b65.js`. Simulator only.
- Build 66: blocked sky is drawn on the charts as see-through diagonal hatching (`hzFill`), with a show/hide toggle (`state.hzShow`; button `#z-hz` in the chart controls, checkbox on the Blocked sky screen). Hiding it only changes the drawing; blocked targets are still left out of suggestions.
- Build 67: Blocked sky is a fourth star on the start-screen path (`PATH`, `STEP_INFO.horizon`, `stepOn`). On by default until the spot has a map or a saved place, then off unless ticked. In the flow the screen shows "Done — carry on" (`hzDone`). The separate Blocked sky button on the start screen became an "Open" button on that row. Older walk scripts that launch Explore or Plan must now also untick `[data-step=horizon]`.
- Build 68: the skyline trace finishes itself (`hzSaveTrace(true)` from `updateHorizon`) when every direction is swept, or the scope has turned a full 355° with at least 60% of directions covered (gaps are bridged). A partial sweep still needs the Save button.
- Build 69: **Route preview** (Plan → "▶ Preview the route"; tab `route`, code under "ROUTE PREVIEW" in main.js: `routeStops`, `renderRoute`, `routeCard`, `updateRoute`, `drawRouteMap`). Stops = the alignment stars the Align screen would offer at the session start, then every plan item in order (targets spread evenly through the session). Whole-sky map (N up, E right, same as the Blocked sky ring) with the blocked sky hatched, the path traced as it plays, and beside it the stop in the widest eyepiece ("Find it") and the recommended one ("Then look"). Plays by itself; ‹ › step and pause. Simulator only.
- Build 70: on the Blocked sky screen the trace is now the "Quick way: one slow turn" with the big primary button; tapping directions moved below it as "Or mark it by hand" / "Your blocked sky".
- Build 71: **marking blocked sky by tapping is removed** (the owner's call). The ring on the Blocked sky screen is now only a picture of the traced result. The trace has two modes (`hzTrace.mode`): **phone in the hand** (default; `handPointing()` = the phone's top edge, height from gravity, direction from the compass; a 3-second countdown after Start so the phone can be raised to the eye) and **phone on the telescope** (offered only when star-aligned; uses `pointing()`). Saved horizons carry `by: 'hand' | 'scope'`. `setWedge`/`LEVELS` remain in horizon.js for tests and summaries. Older walk scripts that click `[data-wedge]` no longer work; seed `state.horizon` in localStorage instead (see `b66.js`).
- Build 72: **plan ordering rewritten** (`orderTargets` in plan.js, used by `routePlan`). Old: nearest-next, with anything under 45 minutes from setting jumping the queue at every step, which split neighbours (reproduced: M82 → M57 → Albireo → M81 at 8 pm on Nov 17). New: things under 45 minutes from setting at the start go first; the rest starts nearest-next and is then improved by moving, swapping and reversing until total sky travel stops shrinking, with heavy charges for visiting a target below the height limit or outside its window and a small charge for height lost by sinking targets. Sync stars are added afterwards and are never also targets. Tests in `test/plan.test.mjs` (neighbours adjacent, travel compared with nearest-next, pair not split at the height limit).
- Build 73: drag to reorder the plan. In Edit mode each row has a grip (≡); rows are shifted visually during the drag and `P.items` is spliced on drop (`bindPlanList`). Window-level pointer listeners, `touch-action: none` on the grip, edge auto-scroll. The ↑ ↓ buttons are kept as a fallback until the drag is confirmed on a real touch screen (Playwright can only drive it with a mouse).
- Nov 17: usability audit of Build 73 written to `AUDIT.md` (26 findings, ranked). Nothing fixed yet; waiting for the owner to choose.
- Build 74: audit fixes. See the table at the end of `AUDIT.md`. New: in-app dialogs (`askText`, `#dlg`), `askLocation`, `openBackup`/`backupData`/`restoreData`, `planSchedule`, `backTo`, tabs renamed Observe and Play, 44 px touch targets, check-up optional by default (`DEFAULTS.launch.check = false`), `SYNC_DIST` 50. Walk scripts written before this build need `#loc-skip` (or a seeded `site` with source "entered manually") to get past the location question.


## Build 75 — phone position picker (Nov 17)

- `MOUNTINGS` in `docs/js/model.js` now has seven positions (on top ×2, on the side with the screen facing out ×2, across the tube ×2, camera along the tube). Each is just the tube direction in the phone's frame; `where`/`edge` are the picker captions.
- Side positions use the same axis as the dock ([0, ±1, 0]): rolling the phone around the tube does not change the pointing. They are separate entries only so the picture matches what the user sees.
- Picker: `mountSVG`, `mountPickerHTML`, `setMounting` (clears every scope's remembered tilt and the alignment), `wireMountPicker` in `main.js`. Shown in Setup → Phone mount and sensors, and from the dock question ("My phone sits another way").
- Simulator: `simGoto` uses `eulerForMounting`, so `?sim` behaves like a phone in the chosen position (side positions are rolled 80°).
- Tests: `test/mount.test.mjs`; walk: `tools/walk/b75.js` (run as CommonJS; start sensors with `#gate-sim` after `#l-go`).
- NOT done: landscape layout. A side-mounted or across-the-tube phone will often be seen sideways and the browser may rotate the page; layout is still portrait-only. Nothing here has been tried on a real phone.

## Build 76 — picker trimmed to three (Nov 18)

- The picker offers only `MOUNT_OFFERED` = on top (top edge to sky end), on the side (screen out, top edge to sky end), camera along the tube. The other four stay in `MOUNTINGS` (maths and tests unchanged) and one already saved from an older build is still shown.

## Build 77 — camera plate solving, first pass (Nov 18)

- `docs/js/solve.js`: plate solver for wide phone frames. `makeIndex(FIELD)`, `solveField(stars, w, h, index, { prior })`, `project`. Solves focal length along with pointing (no per-phone calibration); pair hypotheses + TRIAD + early rejection + least-squares refine; refuses rather than guesses (needs margin over the runner-up).
- `docs/js/skycam.js`: `skyMask` (which tiles are sky: smooth-surface fit, texture, saturation, edge steps, region growing, star-vetted patches), `findStars(lum, w, h, mask, K)`, `planIntegration` (frame length from sky brightness; total stacking from the faintest needed star), `skyWord`, `drawRejected` (grey stripes).
- `docs/camtest.html` (Test page 4): live stripes over the preview, frame-time trial judged on sky only, adaptive stacking, solve, report. Linked from More; cached by the service worker.
- Tests: `test/solve.test.mjs`, `test/skycam.test.mjs` (synthetic skies only).
- NOT done: no real-sky frame has been solved; the solve is not yet used for pointing (needs camera-to-tube calibration and a sync button); planets are not in the solver's catalogue; native Swift camera plug-in not written. See `IOS.md` for the Xcode/Capacitor steps.

## Build 78 — camera star finder inside the app (Nov 18)

- The separate test page is gone (`docs/camtest.html` is now only a redirect to the app). Camera code lives in `docs/js/camera.js` (`SkyCamera`: open/close, sky-only exposure trial, adaptive stacking, `find()`; plus `analyse`, `solve`, `drawResult`, `reportText`).
- App screen: tab `camera` (sub-screen of More; `renderCamera`, `cameraFind`, `attachCamera`, `closeCamera` — the camera is closed whenever another screen is shown). Also offered from Star alignment when the phone position is "Looking along".
- Using a fix (`applyCameraFix`): only when `state.mounting === 'camera'` and sensors are live. The solution gives the telescope's true alt/az (`camTruth`); it is fed to the existing machinery as an observation with its own position (`o.fix`): unaligned → alignment observation (`align.obs`, `refit`; second fix must be ≥ 20° from the first), aligned → `doSync` (altitude guard kept as a sanity check against the tilt sensor; the stray-tap swing guard is skipped).
- Camera-to-eyepiece line-up: `profile().camBore` is a unit ray in the camera frame (default dead centre). Set from a solved picture by naming the star that is centred in the eyepiece; refused if that star is more than 12° from the middle.
- Solver hint: when aligned, the current pointing is given as a 25° prior; if that fails it searches the whole sky.
- Walk: `tools/walk/b78.js` (needs Chromium's fake camera fed a .y4m of a known field; see the header).
- NOT done / unknown: no real sky frame yet; planets are not in the solver's catalogue; landscape screen rotation is untested; native exposure control (Swift) not written.

## Build 79 — frames lined up before stacking (Nov 18)

- `skycam.js`: `halfLum` (half-size brightness from RGBA), `registerStars(ref, cur, w, h)` (vote on the shift, then fit twist + shift and re-match; null when unmatched), `addFrame(sum, cnt, rgba, w, h, tf)` (nearest-pixel warp; `cnt` counts frames per pixel).
- `camera.js` `find()`: first frame is the reference; each frame's brightest stars (half-size, threshold 8σ, top 14) give its transform. Unmatched frames are left out. After four still frames in a row only every sixth is checked. Falls back to plain adding when a single frame shows fewer than two stars. `?noalign` switches it off for comparison.
- The solution describes the reference frame, so the phone attitude used for the fix is captured at that moment (`onReference` → `o.R` in `makeObs`), not at the end of the stack.
- Walk: `tools/walk/b79.js` (needs a wandering fake-camera video).
- Unknown: whether single short frames from a real phone show two stars to lock onto; speed on a phone.

## Build 80 — native iPhone camera path (Nov 18)

- `native/ios/SkyCamPlugin.swift` (Capacitor 8 local plug-in, jsName `SkyCam`: `open`, `setExposure({seconds, iso})`, `frame`, `close`; AVFoundation, Y plane as base64) and `native/ios/MyViewController.swift` (registers it). **Never compiled.** `IOS.md` has the Xcode steps (Capacitor 8 needs Xcode 26+, Node 22+, Swift Package Manager by default).
- `camera.js`: the stacking loop is now `collectLight(src, …)`, shared by `SkyCamera` (web) and `NativeSkyCamera` (plug-in). The native class chooses exposure and gain from the sky background (aim ~11% of full scale: long frames under a dark sky, short under a bright one, gain down if still too bright), draws its own preview into a canvas, and returns the same result shape.
- `main.js`: `nativeCam()` = `cap('SkyCam')`; `renderCamera` uses a canvas instead of a video for the native camera.
- Walk: `tools/walk/b80.js` runs the native path against a pretend plug-in built on Chromium's fake camera (dark sky → 0.8 s frames, bright sky → 1/20 s; both solve).

## Build 81 — picture scale as a solving hint (Nov 18)

- `camera.js` `solve(stars, w, h, FIELD, prior, scale)`: tries (scale + prior) → (scale) → (prior) → (nothing), so a wrong hint costs time but never a solution. `fovRange`, `focalFromFov`.
- Sources of the scale: a previous high-confidence fix (`state.camScale` keyed 'w' web / 'n' native, with the picture size it belongs to; ±5%), or, in the native app before any fix, the lens angle the phone reports (`fieldOfView` from the plug-in, taken as the long side; ±15% because video crop is not known).
- Report gains arcminutes per pixel and a "Scale hint" line.
- Pixel pitch and physical focal length are not needed: the plate scale is focal length in pixels, which the stars (or the reported lens angle) give directly.

## Build 82 — times follow the calendar (Nov 19)

- Bug: an app left open in the background kept showing the day it was drawn (sunset, darkness, Moon) until a screen was redrawn; the start screen in the morning used last night's numbers ("Daylight", Moon set from the night before); a plan starting after midnight showed the next day's sunset.
- `sky.nightAt(when)` (astro.js): last night until sunrise, tonight after. Used by the plan header, `defaultStart`, the start-screen line, and `nightOf` (marathon; ids are still named after the evening).
- Plans roll forward when their night is over (after that night's sunrise), not "two hours after the session".
- `refreshForTime()` redraws the open screen (and the start screen if showing) when the app comes back after 10+ minutes or on a new date, and a once-a-minute check catches the date turning while it sits open. Skipped while the plan is being edited.
- Walk: `tools/walk/b82.js`.

## Build 83 — RAW frames from the native camera (Nov 19)

- `SkyCamPlugin.swift`: session preset `.photo` (full 4:3 sensor); `AVCapturePhotoOutput` with the first Bayer RAW format; new `raw()` — capture, `CIRAWFilter` with boost/noise reduction/sharpness/contrast/detail/local tone map at 0 and lens correction on, rendered linear (linear sRGB, RGBA16), 2×2 block average of (R+G+B)/3, turned upright if landscape, returned as 16-bit LE base64 (`bits: 16, linear: true`). Preview `frame()` now block-averages down to ≤ ~1000 px (the `.photo` preset can deliver large preview frames). `open()` reports `raw` and `binned`. **Never compiled.**
- `skycam.js`: `halfLum` and `addFrame` accept a brightness array (length w·h) as well as RGBA.
- `camera.js` `NativeSkyCamera`: `_sci()` = RAW when offered (brightness 0..765 from 16-bit), else preview; exposure trial judged on that frame's sky (`levelOf`); under a bright sky with RAW, gain is reduced before exposure. Display of RAW frames uses a square-root stretch (display only). Report says RAW or "offers no RAW".
- Unknowns: does RAW capture honour the custom exposure (believed yes; the report shows exposure/ISO read from the photo's EXIF); time per RAW frame on a phone (capture + develop + 6 MB over the bridge); whether the quarter-turn leaves the picture upside down (harmless to solving).

## Build 84 — superpixel RAW and a learned hot-pixel list (Nov 19)

- `SkyCamPlugin.swift` `raw()`: from `photo.pixelBuffer` (Bayer, 16 bits per photosite) sums each 2×2 block, subtracts the black level (DNG `BlackLevel`, one or four values, via ImageIO) and scales by `WhiteLevel` so 65535 = four photosites at white. No demosaic, colour matrix or white balance. Falls back to the Build 83 `CIRAWFilter` path if the buffer is planar/odd or the DNG tags are missing. Result carries `method`, `black`, `white`. **Never compiled.** Lens distortion and vignetting are no longer corrected on the superpixel path.
- `skycam.js` `learnHot(list, spots, where)` / `dropHot(stars, list, k)`: an unrecognised spot at the same pixel (±1.6 px) in fixes ≥ 5° apart, three times → hot. Learned only from high-confidence fixes; stored per camera ('w'/'n') with its picture size in `state.hotPix`. Applied to candidates, trusted stars and the half-size stars used for lining frames up.
- Report lines: RAW method with black/white levels; "Hot pixels: N known and ignored, M newly confirmed".
- Note: a lone hot photosite is already rejected by the single-pixel test in `findStars`; the list catches small clusters and defects that a short star might otherwise be confused with.
- Walk: `tools/walk/b84.js` (three fake skies with the same defects, persistent browser profile).

## Build 85 — the native camera stops freezing the app (Nov 20)
- First run on an iPhone 16 Pro: frames started, then the app stopped responding. Cause: 2×2-binned RAW frames (~3 MP)
  analysed on the main thread, plus blind solves of several seconds each.
- Plug-in bins RAW 4×4 by default (`raw({bin})`, even 2–8); preview frames at most ~480 px.
- Every plug-in call has a time limit (`NativeSkyCamera._call`); a yield after each RAW frame.
- Solving runs in a Web Worker (`docs/js/solve-worker.js`, `solveInBackground`), with a 20 s budget (deadline checked
  inside `solveField`). Pictures brighter than half scale or with <10% sky are not searched at all.

## Build 86 — the camera explains itself (Nov 20)
- On the phone, Build 84/85 sat on `setExposure` for minutes, then failed with "Cannot Record". Cause not yet known:
  frames appear to stop arriving (setExposure only answers once a frame with the new settings arrives).
- Plug-in: watches session interruptions and runtime errors (logged as `SkyCam:` lines in the Xcode console, restarts
  after an error), counts preview frames, new `status()` method; `setExposure` answers anyway after 2×exposure + 2 s with
  `confirmed: false`; error messages carry the AVFoundation code and the camera state.
- Photo output: zero-shutter-lag and responsive capture off, quality priority `.speed`, no rotation on the photo
  connection (RAW is turned in `finish()`), all suspected of interfering with long manual exposures. Untested.
- JS: a RAW failure during the exposure trial switches to preview frames for the rest of that fix; a failed fix leaves
  the error and the camera log on screen with a Copy button (`camErr`).
- Found on the phone (Build 86 first run): iOS stopped the app with "setActiveVideoMinFrameDuration: Unsupported frame
  duration" for a 1/100 s exposure. The frame duration was computed via frames-per-second (1/30 → 33333 µs, i.e. just
  over 30 fps) and fell outside Apple's range. Now clamped with CMTime to the ranges' own min/max durations
  (`frameLimits`), and the exposure likewise to the format's own CMTime limits. Probably the cause of the earlier hang too.
- First complete run on the phone (indoors, Build 86): no crash, RAW superpixel works, 17 RAW frames of 0.1 s took
  31 s (~1.8 s overhead per RAW photo — too slow for stacking as is). Sky level stayed ~345–363 of 765 while ISO went
  8000 → 80 (photo EXIF confirms those ISOs), noise only 0.27: the RAW numbers look clipped or mis-scaled. Added a
  "RAW check" line per trial frame (mean per Bayer position, max, % at white, pixel format) and the format's frame/
  exposure limits to the report. Also seen: after a few RAW photos the longest allowed frame dropped to 1/24 s.
- Second RAW check (dark room): buffer 'bgg4' (14-bit Bayer BGGR in 16 bits), 4224×3024, while the DNG tags say black
  528 / white 4095 (12-bit). Mean ~2018 in all four Bayer positions at every ISO from 8000 to 50, max ~2277. Either the
  photos are nearly unexposed, or the buffer is on a different scale from the DNG tags (14-bit black ≈ 4×528?) so the
  black subtraction is wrong — which would also explain the constant "sky level" ~340 that drove the gain DOWN in the
  dark. Added to the trial RAW check: value percentiles, the buffer's extra columns, the preview's mean at that moment,
  and Apple's own linear development of the same DNG (`raw({check:true})`, trial frames only).
- Third RAW check (lamp/room, ISO 8000 → 50): Apple's own development scales properly with ISO (G 0.34 → 0.0005),
  so the photos do catch light. The buffer is 14-bit: dark median 2120 ≈ 4 × the DNG's 528, and the right-hand 192
  columns are zero padding. Fix: superpixel puts black/white on the buffer's scale (×4 when the format's fourcc ends
  in '4' and the DNG white ≤ 4095) and bins only the picture's own width. Also: raw signal above black was 114 at
  ISO 400, 134 at 1600, 133 at 8000 — RAW gain is analogue only up to roughly ISO 400–1600; above that Apple only
  multiplies in development. RAW ISO now capped at 800 (`_isoMax`); longer exposures instead.
- To do (asked Nov 20): let the user save the stacked picture (e.g. PNG of the stretched stack with the overlay, and
  perhaps the linear 16-bit data as FITS/TIFF for astronomy software). Not started.
- FIRST REAL-SKY FIX ON THE PHONE (Nov 20, 01:31, Guelph): native RAW, one 1 s frame at ISO 800, sky level 4.3/765,
  20 clear stars; solved blind (no pointing hint) at RA 5h29m, Dec −5.2° (Orion), 18 of 20 matched, fit 1.94 px
  (9.5′) at 701 px focal length (phone's own hint 693 px ±15%, used), 3 ms in the worker. Fit is loose for the
  number of stars: likely lens distortion (72° lens, no correction on raw data) — a radial distortion term in the
  solver's refine step is the next accuracy improvement. Collection also stopped after one frame (20 stars = enough).

## Build 87 — camera, eyepiece and red-dot finder lined up together (Nov 20)
- Context: first real-sky native fix (handheld, Orion) solved blind; The owner asked for an alignment flow in which the
  red-dot finder, the telescope and the phone all agree.
- Camera screen, phone looking along the tube: "Line up the camera, telescope and red-dot finder" (`camWiz`,
  `wizardFix`, `wizardHTML`, `wireWizard`). Steps: 1 rough fix → `wizPick` names the bright star (mag ≤ 2.5, within 15°
  of the telescope mark, score = offset + 4×mag) and rings it; 2 user centres it in the eyepiece, "It's centred" takes a
  fix → where that star sits in the picture becomes `profile().camBore`, the alignment restarts and this same fix is
  the first alignment fix (`applyCameraFix`, which still refuses if the tilt sensor disagrees); 3 without moving, the
  user sets the red-dot finder on the star (`profile().finder = {star, t}`) or says there is none; 4 one more fix
  elsewhere unless one is enough (saved mount tilt / calibrate off). "Align with the camera" on the alignment screen
  starts it when the camera has never been lined up. The by-hand line-up (pick a star from a list) stays, hidden while
  the guided one runs.
- Classic star alignment (any phone position): after the first star is centred, a "Red-dot finder check" card asks
  to set the dot on that star (once a session, `finderAsked`); if that star completes the alignment, the app waits for
  the answer before moving on.
- Native camera in this build: 14-bit black/white fix and RAW ISO cap 800 (see Build 86 notes).
- Walks: b78 (now with the guided line-up, sensors aligned via simGoto), b87 (pretend native plug-in), b80, b75 pass.
  The older walks b58–b66 stop at a dialog that later builds added before the sensor gate; they need updating, not
  related to this build.

## Build 88 — red-dot finder first, with drawings (Nov 20)
- the owner: the finder should come first — it is how the star gets into the eyepiece, and turning its knobs nudges the
  telescope, so the camera picture must come after the last nudge.
- Camera line-up steps now: 1 rough fix names the star → 2 `finder`: get it in the eyepiece with the finder (or line
  the finder up on it), buttons "It's centred and the dot is on it" / "It's centred — no finder"; the picture button is
  disabled in this step → 3 `shoot`: re-check centred, "It's centred" takes the fix that sets `camBore` and is the first
  alignment fix → 4 `second` (or done).
- Star alignment: the same finder help (`finderHowHTML`) sits under the first star, open until a finder has been set,
  with a "I set the red-dot finder on X" box read when that star is confirmed. The post-confirmation card is gone.
- Drawings: `finderArtSVG` (dot on the star in the finder with its two knobs; star in the middle of the eyepiece) and
  `docs/img/finder-mount.png`, cropped from page 28 of the Skyward 150 Assembly Manual v0.1f (finder on its mount).
  The manual has no finder-alignment or collimation pages; it is assembly only.
- Web camera: `find()` waits up to 5 s for the first video frame (a redraw creates a new video element; tapping right
  after gave "has not produced a picture yet").
- Collimation page (More → "Collimate your Skyward", tab `collim`, `renderCollim`, `collimSVG`): laser method —
  safety and set-up, 1 secondary (dot into the primary's centre ring; the three screws in the secondary holder),
  2 primary (return spot into the laser's centre hole; the knob pairs at the back, adjust + lock), 3 repeat both; the
  laser's own error (dot circling as it turns); optional star test at night. Drawings made in code; photos cropped from
  the Skyward 150 build manual (p24 secondary screws → img/secondary-screws.png, p30 render → img/primary-knobs.jpg;
  the original 150 design, the Compact may differ). "Collimated today" saves `profile().collimated` (shown in More).
  the owner said "laser like in the build manual", but manual v0.1f in the Skyward150 repo has no laser pages; the 150
  Compact sourcing guide and the SW200 RASC packing list both include a laser collimator. Ask for the newer manual.
- iOS home-screen icon and launch picture: `native/ios/AppIcon-1024.png` (the Skyward render from docs/icons/
  skyward.webp on a starry navy-to-violet gradient) and `native/ios/splash-2732.png` (same, smaller, centred);
  `scripts/patch-native.mjs` copies them over Capacitor's placeholders in Assets.xcassets. App name already
  "Skyward Push-To" (capacitor.config.json appName / CFBundleDisplayName).

## Build 89 — home button, More menu regrouped (Nov 20)
- Header: house button `#hb-home` opens the start screen from any screen (was the last item in More). Header gaps
  and button widths trimmed so "Not aligned — tap" still fits beside four buttons in a browser (the full-screen
  button is hidden in the iPhone app and when installed to the home screen).
- More, grouped by when you need it: Each night (Star alignment, Camera star finder, Sky darkness check) · Now and
  then (Collimate, Blocked sky, Phone check-up) · Your records (Observing log, Back up) · Setup (telescope, eyepieces,
  location and phone mount) · Quick settings. b75 walk now opens Setup by `[data-go=setup]`.

## Build 90 — floating progress, user-set light (Nov 20)
- While the camera collects light, a panel floats above the camera buttons (`camFloat`, `#cam-float`) with the
  status line, a progress bar and "Stop and use what I have" (`camStop` → `opts.shouldStop`: collectLight finishes
  with what it has and still solves; the native exposure trial also stops early). Removed when done or when the
  camera closes.
- "Light to collect" slider on the camera screen, 1–10 s, default 3 (`state.camLight` → `opts.maxLight`): caps the
  total light (`planIntegration` maxTotal), the waiting time (6 + 2.5 × light, at most 30 s) and, natively, the single
  frame length. Collection still stops early once there are 12 clear stars.
- Native exposure trial no longer runs Apple's own RAW development per trial frame (`raw({check:false})`); the cheap
  RAW-number line stays in the log. Both were diagnostics for the 14-bit black-level problem, now fixed.
- Walk b90 (= b80 + the floating panel): passes; b87, b78 pass. "Stop" itself is not yet exercised by a walk.

## Build 91 — names on the picture, save the picture (Nov 20)
- After a fix the picture names bright stars (magnitude limit by field width), planets and the Moon
  (`sky.raDecJ2000`, new in astro.js) and Messier/Caldwell objects (blue dashed circles), only where the mask says
  sky, brightest first, at most 24, none overlapping (`camLabels`; `drawResult(..., { labels })`).
- "Save picture" (the stretched stack alone) and "Save with names" (markings and names, no grey stripes, plus a
  caption: time, RA/Dec, field, stars recognised, light collected) (`savePicture`). iPhone app: new plug-in
  method `savePhoto({data})` adds the PNG to Photos with add-only permission (`NSPhotoLibraryAddUsageDescription`,
  also in patch-native). Web: share sheet with the file, else a download.
- Walk b91 (= b90 + saving with a pretend `savePhoto`): passes. The Swift method has not been compiled yet.

## Build 92 — a window of its own while collecting light; no stripes on the live view (Nov 21)
- `camFloat` now opens a full-screen window (`.camwin`): title, "keep the telescope still", the live picture (the
  camera's `.camstage` element is moved into it for the duration and the screen is redrawn after), status,
  progress bar, "Stop and use what I have". Replaces the floating panel that could sit half off-screen.
- The sky/not-sky stripes are no longer drawn on the live view (web `_live` is now empty; native `_show` no longer
  draws them): too jumpy on single preview frames. They still show on the result picture after collection.
- Walks b91, b87, b78 pass.

## Build 93 — choosing the exposure faster (Nov 21)
- the owner: the window spent a long time on "Reading the sky to choose the exposure".
- Native trial: at most 3 test pictures (was 5); the first is also the first light frame. In the dark, once the
  frame is as long as allowed, the gain jumps straight to what is needed (up to ×16, capped at ISO 800) instead of
  doubling per step. Status shows "test picture k of up to 3 (exposure, ISO)".
- The settings that worked are remembered (`state.camGood`, per camera) and used to start the next session.
- Swift: an unconfirmed `setExposure` now answers after exposure + 0.6 s (was 2 × exposure + 2 s — up to 4 s lost per
  test picture at 1 s frames).
- Walks b91, b87 pass.
- Timing in the report (first 4 RAW pictures of each attempt): camera time (exposure + Apple's processing, from
  `capturePhoto` to `didFinishProcessingPhoto`), binning (Swift, incl. the RAW-check statistics), hand-over (bridge +
  base64) and unpacking (JS). The owner suggested subsampling for the exposure tests; measure first — the analysis already
  runs on the 4×4-binned picture, and the suspicion is that Apple's capture pipeline and the Debug build (Swift loops
  run unoptimised from Xcode's Run) dominate. Try Release (Edit Scheme › Run › Build Configuration) as a comparison.

## Build 94 — "Not aligned yet" instead of "Best guess" (Nov 21)
- the owner: while exploring, "Best guess" should say it is not aligned yet, so people know alignment improves it.
- Chart label under the telescope circle: "Not aligned yet" (was "Best guess"); banner "NOT ALIGNED YET — ROUGH
  POSITION" with "… · align to make it accurate". Sky view (Explore) with only a compass: the status line now says
  "Not aligned yet — the position comes from the phone's compass, so it's rough" with an Align button (it was empty).

## Build 95 — RAW binning ~10× faster (expected) (Nov 21)
- Timing from the phone (indoors, Build 94): camera 22–250 ms (the photo arrives almost at once — less than the 1 s
  exposure, so Apple hands over a frame already being exposed), hand-over 14 ms, unpacking 5 ms — and **binning
  1.9–2.3 s**. The Swift superpixel loop was the bottleneck (array subscripts, Double maths, unoptimised Debug build).
- Binning now uses raw pointers, integer sums and one black subtraction per block; the RAW-number statistics run only
  for the first test picture of each attempt (`raw({check:true})`, `wantStats`); the Apple-development check is gone.
- Debug builds now compile Swift with `-O` (project-level `SWIFT_OPTIMIZATION_LEVEL`, also set by patch-native), so
  Xcode's ▶ Run gives App Store speed. Side effect: the debugger shows fewer variables. Not yet measured on the phone.

## Build 96 — light-pollution estimate from a built-in map (Nov 22) — app side done, map data pending
- the owner: use location plus light-pollution maps to estimate the sky in Plan and elsewhere.
- Data choice: NASA Black Marble yearly night lights (VNP46A4, US government work, current) rather than the World
  Atlas 2016 (CC BY-NC 4.0: a grey area for an app tied to a business, ~10 years old, 2.9 GB). Black Marble measures
  upward light, so sky glow is modelled: `tools/lightmap/build.py` (sum to 0.025°, glow = Σ light ×
  (d² + 5²)^-1.25 × exp(-d/150 km) within 250 km, SQM = 21.9 − 2.5·log10(1 + glow/G0), G0 fitted to anchors.json;
  written on a 0.05° grid, one byte per cell). `--selftest` checks the model (a city calibrated to 17.0 gives ~20.3 at
  50 km, matching Walker's-law expectations). Needs h5py, which this workspace cannot install: run it on the Mac (or
  the desktop Linux VM) once the tiles are downloaded.
- Anchors: only one measured value so far (downtown Toronto 16.8–17.0 mag/arcsec², University of Toronto
  photometry, 2002, pre-LED). Add the owner's own Sky darkness checks (Guelph etc.) as more anchors.
- App: `docs/js/skyglow.js` (load/parse `data/skyglow.bin`, bilinear lookup, SQM→NELM, Bortle). `skyNelm()` now uses,
  in order: the user's sky check, the map estimate for `state.site`, then the suburban default. Plan shows e.g.
  "Suburban sky (light-pollution map, about Bortle 6)"; More › Sky darkness check shows the estimate. Ratings caches
  key on `skyNelm()`, so they update when the map arrives. No map file yet: the app behaves as before.
- First tiles requested from the owner: h08v04 h09v04 h10v04 h08v05 h09v05 h10v05 (southern Ontario, NE US), into
  `Documents/GitHub/skyward-lightdata/` (outside the repo). When `docs/data/skyglow.bin` exists, add it to sw.js FILES.
- Tests: `test/skyglow.test.mjs` (in npm test). Checked in Chromium with a made-up map: Plan and More show the estimate.
- Icons: home-screen icon, launch picture and the web app's icons (docs/icons/icon-192/512.png) are now the Ten
  Telescopes logo (telescope against a starry Moon, navy background), from the owner's logo file; crop centred on the art.

## Build 97 — first real light-pollution map (Nov 22)
- `docs/data/skyglow.bin` (240 kB): 2025 Black Marble tiles h08–h10 × v04–v05 (lon −100…−70, lat 30…50), built on
  the owner's Mac with `tools/lightmap/build.py` in a venv (`~/skyward-venv`; Homebrew Python refuses pip installs).
  Downloads: built-in browser, one at a time (NASA returned 502 to several at once); the Earthdata profile needed
  User Type / Organization / Study Area before NASA would serve files.
- Sample estimates (SQM, Bortle): Toronto 17.0 (anchor), Chicago 16.5, Detroit 16.7, Hamilton 17.7, Kitchener 18.0,
  Guelph 18.35 (B8), Orangeville 19.2, Wellington County 20.0, Muskoka 20.6, Torrance Barrens 21.2, Algonquin 21.8,
  Tobermory 21.7, Cherry Springs PA 21.6. Mid-sized city centres look too bright (one anchor only, 2002 pre-LED):
  needs more anchors — the owner's own sky checks — before trusting the city end. Dark sites look sensible.
- Added to sw.js FILES (offline). Grid edge: places outside the six tiles get no estimate (suburban default).

## Build 98 (Nov 22)
- Bortle shown after a sky darkness check too: "(about Bortle N)" from the measured limiting magnitude
  (`nelmToSqm`, `bortleOfNelm` in skyglow.js; the stored label is unchanged, so logs are unaffected).
- `test/skyglow.test.mjs` now runs in `npm test`.
- App Store prep in `scripts/patch-native.mjs`: `ITSAppUsesNonExemptEncryption = NO`, iPhone-only
  (`TARGETED_DEVICE_FAMILY = 1`), Xcode build number = the "Build NN" label. Version stays 1.0.
- Owner enrolling in the Apple Developer Program as an individual (not incorporated).
- Audit fixes (same build): Plan tab crashed (`state.skyq.label` of undefined) for anyone inside the light-pollution
  map with no sky check (Build 96 regression); the start screen and ratings now refresh when the map loads
  (`rateCache` was keeping ratings made with the default sky); sky names now follow the Bortle class
  (`skyLabel` uses `bortleOfNelm`), and the Plan sky picker lists Bortle 9 to 1.
- Icon (same build): the Ten Telescopes "Ten" mark from the website header (T drawn as a Newtonian spider star) in white, with "Skyward" (Inter Bold, gold) and "Push-To" (Inter Regular, white) below, on the app's night-blue gradient. Launch screen: same, centred small enough to survive the portrait crop.

## Build 99 (Nov 22)
- Your sky (light pollution): opening the sky darkness check (More, Plan, start-up path) now shows a "Your sky" page
  first: the light-pollution map estimate (Bortle, SQM, limiting magnitude), your last check, and a map of the area
  coloured by Bortle class (interpolated from data/skyglow.bin; Closer/Wider ~110/280/670 km tall; "You" marker, scale
  bar, ~65 town labels in `LP_TOWNS`, overlaps skipped), then "Do the 30-second darkness check" (`runSkyCheck`, the old
  check). The result page compares with the map. Setup → Location keeps one line plus a button to that page.
  `openSkyCheck`, `runSkyCheck`, `lightHereHTML`, `wireLightMap`, `drawLightMap` in main.js; `skyGlowGrid`, `cellSqm` in skyglow.js.

## Build 100 (Nov 22)
- Start-up location: `autoLocate()` 2.6 s after launch. If the phone already allows location, a quiet GPS refresh
  (`getGPS(true)`, no toasts); if location was never set, the "Where are you observing from?" dialog, with
  "Use this phone's location", "Not now" (asks again next launch) and "Don't ask again" (`state.locNever`, also
  skips the ask before the first activity; location stays settable under More → Telescope, eyepieces, location). The start screen's tonight line ends with "sky about Bortle N (light-pollution
  map)" or "your sky about Bortle N".
- Sky darkness check: each picture shows its Bortle class; the darkest picture reads "Bortle 5 or darker" because the
  Little Dipper can't tell darker skies apart. There `checkNelm()` goes by the map when the map is darker (e.g.
  Torrance: Bortle 4), and the result says so. `skyNelm()` uses `checkNelm()`.
- "Update location" buttons (GPS, fresh fix: `maximumAge 0` when pressed) with a "📍 place · coordinates · GPS today
  8:15 PM" line (`whereText`, `wireUpdateLoc`) on the start screen, in Plan's Tonight box and on the "Your sky" page;
  Setup's button now reads "Update location (GPS)". `getGPS` redraws all of them when the fix arrives.

## Build 101 (Nov 22)
- Owner's phone showed "your sky about Bortle 9" after Update location: it came from a sky darkness check made under
  a 96% Moon, which overrode the map everywhere and was then counted twice (the ratings add the Moon again).
  Now: a check counts only within 15 km of where it was taken (`skyQ`). A check made with the Moon up or in
  twilight measured light pollution + moonlight; `moonlessNelm` (vis.js) takes the modelled moonlight (Krisciunas &
  Schaefer, Moon vs Polaris direction) and twilight away to get the light pollution alone (`q.base`), which the
  ratings start from before adding the Moon back per target and time. If the Moon is >85% of what was seen, the
  light pollution can't be told: the check isn't used for ratings and the map is. Checks saved earlier get `base`
  worked out from their time (`checkBase`). Result page and tonight line say which happened
  ("your sky about Bortle 6 (your check, Moon glow taken away)").
- `getGPS` now resolves true/false and says why it failed (location off for the app → where to turn it on in
  Settings; no fix in 30 s; browser blocked). Update location buttons return to normal straight away on failure.
- Plan for another place: Plan's Tonight box → "Plan for another place" opens `openPlacePicker` (the light-pollution
  map: drag to pan, Closer/Wider over 5 spans, tap to drop a pin, or type coordinates; shows the spot's name from
  `LP_TOWNS` via `spotName` and its Bortle class). Stored as `plan.site {lat, lon, name}`. `withPlanSite(fn)` swaps the
  Sky's site to it while the plan and its suggestions are worked out (`renderPlan`, `fillPlanSuggestions`), and
  `here()` makes the map estimate, the 15 km check rule and the blocked sky (that place's saved one, if any) follow
  it. Your own location, the start screen and Observe are untouched. "Use where I am" clears it. The rating cache key
  now includes the place. `drawLightMap(cv, g, {center, pin, hLat, aspect})` returns its view for taps.
  Not done: the route preview from a plan elsewhere still uses your location.
- Town names: every place of 500+ people in the map's area from GeoNames cities500 (CC BY 4.0; 16,736 places after
  dropping neighbourhoods/historical; `tools/towns/build.py` → `docs/data/towns.txt`, 526 kB, ~250 kB gzipped,
  largest first). The Nov 2026 copy was taken in the built-in browser (range requests + DecompressionStream, cut to
  the area there). `docs/js/towns.js`: `loadTowns`, `nearestName` (dark-sky site within 6 km, else nearest town with a
  small preference for bigger ones, "near X, ON" beyond 3 km, none beyond 30 km), `DARK_SITES` (10 RASC/IDA sites,
  coordinates from Wikipedia and go-astronomy.com). The maps label dark-sky sites first (gold star), then towns by
  size until about one label per 3,500 px², skipping overlaps and keeping the scale bar and north clear.
  Known gap: GeoNames has no population for some hamlets (e.g. Bala, Washago), so they don't appear.
- Streets layer (with internet): the light-pollution maps are now Web Mercator (`drawLightMap` returns `px`/`ll`) so
  OpenStreetMap tiles line up; tiles for the view only (`osmTile`, in-memory cache of 300, browser HTTP cache does the
  rest; the service worker ignores cross-origin requests), under a dark veil with the Bortle colours at 40 % on top,
  "© OpenStreetMap" on the map, Hide/Show streets (`state.streets`), hidden when offline. Picker zooms to ~3 km.
  `appendUserAgent: "SkywardPushTo/1.0 (+https://tentelescopes.com)"` in capacitor.config.json (OSM requires an app
  to name itself). No offline download of street tiles (OSM policy forbids it).
  Coverage of the light-pollution map: 30°–50° N, 70°–100° W, ~5.65 million km², every cell has data; within ~250 km
  of the edges the sky glow is underestimated (towns beyond the edge are not counted).

## Build 102 (Nov 22)
- Start screen, Explore: Star alignment is offered as an optional stop ("optional — 2 min, makes the chart match the
  real sky"), off by default with its own switch (`state.launch.alignExplore`, `stepKey`), so ticking it for Explore
  doesn't change Observe's.
- Top-left telescope button reads "Scope:" over the name ("200 Visual"), two lines so it fits on a 375 px phone.
- Start screen path heading: "Start-up refinements — tap a star to add or skip one" (was "Your path — tap a star to skip a stop").
- Sky darkness check pictures also show the faintest-star magnitude, so "Two stars" (2.8) and "Three stars" (3.5) read differently though both are Bortle 9 (the scale lumps every sky brighter than about magnitude 4 into class 9).
- Streets contrast: tiles load with CORS and go through `contrastTile` (OSM pale-blue water → dark blue, white and coloured main roads kept bright, everything else ×0.55); veil 0.5 → 0.2 and Bortle colours 40 % → 32 %. If the tile server refuses CORS, the plain tile is used with the lighter veil. Checked with a stand-in tile in OSM colours; real tiles still to be seen on the phone.
- Web app (GitHub Pages) home-screen icon: a red monochrome version of the iPhone icon (Ten mark, Skyward, Push-To in red on near-black), icons/icon-192/512.png and a new 180 px icons/apple-touch-icon.png. The iPhone app keeps the full-colour icon (native/ios/AppIcon-1024.png). Phones show a new web icon only after removing the home-screen shortcut and adding it again from Safari.
- "This week's highlights" in Plan (above Suggestions): reads docs/data/highlights.json (`loadHighlights`,
  `fillHighlights`); the iPhone app tries the live GitHub Pages copy first, then its bundled one. Items past their end
  are hidden; "+ Plan" when `target` matches a catalogue object or planet (`hlTarget`). The file is written weekly
  by the "Eyepiece Daily debrief" scheduled task (7:07 am Toronto) on a `highlights/<date>` branch with a
  pull request that the owner merges. Schema: { generated, validUntil, region, items: [{ id, title, start, end, look
  (eye|binoculars|telescope|any), what, why, target, source }] }. No file yet: the section stays hidden.
  The daily debrief page (feedback by taps) is a separate web page, not part of this repo.
- Owner's phone at a lake near Haliburton (45.04 N, 78.26 W; map: Bortle 4) still showed "your sky about Bortle 9"
  from an earlier check. `checkDoubt`: a check more than 2 mag/arcsec² brighter than the map for its spot is not used
  (clouds, haze, Moon, a nearby light or a test run); the result page and "Your sky" say why. Update location now
  writes why it failed under the button (`gpsError`), not only in a toast. Open question: on the owner's phone, Update
  location left the place "typed in" after he allowed location access; the new message should show the reason.

## Build 103 (Nov 23): meteor showers, northern lights, comets and novae
- New `docs/js/transients.js`:
  - `SHOWERS`: 12 major showers from the IMO 2026 calendar (Table 5), keyed by solar longitude so they work in any year. `activeShowers(date)` gives each active shower with a ZHR that falls off either side of the peak. `hourlyRate` = ZHR · sin(radiant altitude) / r^(6.5 − limiting magnitude).
  - Comet positions from orbital elements: Kepler, parabolic (Barker) or hyperbolic orbits, with one light-time step. Earth's position comes from Astronomy Engine. Tested: Mars from its orbital elements lands within 0.08′ of Astronomy Engine.
  - Comet magnitude = H + 5 log Δ + k log r.
  - Aurora: Kp forecast from NOAA SWPC (`noaa-planetary-k-index-forecast.json`, cached 30 min). The auroral oval edge is at about 66.5 − 2.05·Kp geomagnetic latitude, and the aurora counts as visible from here when that edge comes within 5° of the observer. Toronto sits at about 52.8° geomagnetic, so Kp 5+ is needed there.
  - Whether NOAA allows the web app to read it (CORS) is untested; if not, the aurora line simply doesn't appear.
- `highlights.json` takes two optional lists:
  - `comets: [{ id, name, tp, q, e, i, node, peri, H, k, coma, note, source }]`
  - `fixed: [{ id, name, ra, dec (degrees), mag, kind, note, source }]`
  - These become targets (`cm:` and `tr:` keys, types CM Comet / TR Nova-transient) that the app can point to and plan.
  - The Eyepiece Daily task prompt now asks for them, taken from JPL/MPC/COBS and AAVSO/TNS.
- Sky charts: `drawZones`
  - Each active shower gets a 40° dashed circle around its radiant, with marching-ants dashes, a pulsing stroke and twinkling streaks inside it. It is labelled "☄︎ Geminids radiant · meteors anywhere in the dashed circle", and the labels are kept inside the round chart (`labelX`).
  - When aurora is possible, a green dashed arc runs low in the north (azimuth 300°–60°).
  - Seen in a browser test with a mocked Geminid night: the circle, its label and the sparks all draw. The aurora arc has not been seen yet, because the test view never faced north.
- Plan, "Passing through" (`#pl-ev`, `fillEvents`): lists showers (peak status, best time tonight, about N an hour), comets and novae (magnitude, best time and altitude) and the aurora outlook, each with "+ Plan".
- `rate()` gives showers a level from the hourly rate (15+ → 0, 5+ → 1, 1+ → 2).
- Tests: `test/transients.test.mjs` (in `npm test`).
- Plan previews: tapping a target in "Your plan" did nothing; the rows had `data-goplan` but no handler. They now open
  the target sheet (eyepiece views, rating, best time), with arrows and swipes stepping through the plan. Not while
  reordering. Rows in "Passing through" and "This week's highlights" that have a target open it too. A meteor shower's
  sheet replaces the eyepiece views with a short "no telescope needed" note.
- Double-star power for unequal pairs (`splitArcsec` in vis.js): the apparent gap wanted grows from 4′ for pairs within
  2 magnitudes of each other to 15′ at 6 or more magnitudes apart. Polaris (18.4″, 2.0/9.1) now asks for about 49× (the
  10 mm) instead of 13× (the 23 mm). Observers report Polaris B at 37–74× in small scopes (Astronomy, April 2019).
  Almach goes from 26× to 38×; Albireo is unchanged.

## Build 104 (Nov 23): labelled doubles, full-screen eyepiece view
- Eyepiece pictures of doubles: each star is labelled with its catalogue letter (A, B; C for an AC pair). The full-size view adds the name and magnitude ("Polaris B (mag 9.1)"); a pair the scope can't split gets one "A+B" label. A faint companion is now drawn clear of the bright star's glow. Before, Polaris B at 75× sat inside Polaris A's glow and couldn't be seen. "Split at this power" uses the same `splitArcsec` rule as the ratings.
- Tap an eyepiece preview in a target's sheet to fill the screen with it (`openEpZoom`). It redraws every 4 s and closes on a tap.

## Build 105 (Nov 23): swipe between eyepieces in the full-screen view
- `openEpZoom`: swipe left or right, or tap the ‹ › buttons, to move to the next or previous eyepiece, in the same order
  as the previews (longest first). Dots show which eyepiece you're on. Tapping the picture itself no longer closes it;
  tap outside the picture or ✕ to close.

## Build 106 (Nov 24): bright open clusters rated by their stars; fewer pointless eyepiece previews
- The Pleiades were rated "Challenging … Moon washes it out" near tonight's full Moon (about 8–11° away). The rating
  spread the cluster's total light over its 2.5° size and judged it as a faint glow, which is wrong for a group of
  2.9–4.3 magnitude stars.
- Now `clusterMembers` (astro.js) finds each open cluster's member stars in the star list (to magnitude 8) and records
  the 5th-brightest. `rate()` also judges the cluster as that star, which has to beat the star limit by 2 magnitudes, in
  the highest-power eyepiece that still frames it. The better of the two judgements wins.
- Results, 150 Compact under a full Moon 9° away: M45 Obvious, M44 Obvious, M7 Obvious. Clusters of fainter stars
  (M35, M67) are unchanged.
- Eyepiece previews (`epsFor`): an eyepiece whose field is less than half the object's width is left out, and the
  caption says which ones were left out and why. The widest eyepiece is always shown. The full-screen swipe uses the
  same list.
- Automatic plan audit. 192 plans: new Moon and full Moon each month from Dec 2026 to Nov 2027, Guelph (Bortle 8 on
  the map) and Little Esson Lake (Bortle 4), both scopes, 2 and 3 hours. Fixed:
  - Doubles (`doubleInterest`, plan.js) are scored by how they look: how bright the companion is, colour contrast
    (PAIR_CLASS) and fame. Being a Messier object counts for nothing. M40 went from 78 of 96 plans to 0; Albireo went
    from 8 to about 45. At most 2 doubles on a dark night, 3 with a bright Moon.
  - Viewing eyepiece (`viewEp`, vis.js): for extended objects, among the eyepieces that keep the same rating, pick the
    one that frames the object (globulars a third of the field, small planetaries 12%, galaxies 35%), with a minimum exit
    pupil (galaxies and nebulae 2 mm, globulars 0.9, planetaries 0.7). Globulars and planetaries may drop from Obvious
    to Visible for the better view. Globulars at 33× went from about 100 per site to 4–8; galaxies at 188× went from
    37 to 0.
  - Seeing (`setSeeing`; Plan form, "Steady air"): poor, average or good caps planet power at 100×, 150× or
    1.3 × aperture. It also sets the smallest split for doubles: 2.5″, 1.5″ or 1.0″. Planets get the 10 mm, plus
    `epSteady`: "4 mm when the air is steady", shown in the target sheet.
  - The M31 core (`CORES`, astro.js) is judged on its own: the bulge holds about 23% of the light, half of it inside
    8.8′ (Courteau et al. 2011). From Guelph M31 now rates Visible or Obvious instead of Challenging.
  - Companions (M32, M110, M43) are left out when their host is up. Only one of a named group is kept, including the
    Challenging picks.
  - Nothing deep-sky goes within 15° of a Moon more than 30% lit (scattered light in an open tube).
  - Already-logged objects lose 0.8 points. Something low in the west at the start gets +0.4 ("catch it before it's
    gone"). With a simulated log, the year's different targets go from 39 to 53 (city, 2 h) and from 44 to 65 (dark).
  - Challenging picks need a margin of at least 0.1, not a coin toss (M33 from the city dropped out).
- New test file: `test/picks.test.mjs`.
- Not changed, for lack of published numbers: core brightness for M42 and M8. M42 still rates only Visible from a
  Bortle 8 city.
- Steady air check (`openSeeingCheck`): a start-up refinement for observing, exploring and planning, on by default and
  skipped once done tonight. It also runs from Plan ("Steady air: … Test it (10 s)").
  - Twinkle test: a star of magnitude 2.2 or brighter at least 45° up (30° if none). Three answers.
  - Optional eyepiece test in the shortest eyepiece: three SVG pictures, from steady rings to a boiling blob. This
    follows Astronomy magazine's observing-basics advice (twinkle rate for a ballpark, a bright star at high power for
    more).
  - The answer goes in `state.seeingCheck` and counts until noon the next day (`seeingTonight`); otherwise average is
    assumed. The Plan form's "Steady air" picker records a check of kind 'pick'.
- Teaching: Plan shows a tip of the night (`TIPS`, 12 items, the same one all evening) and a "How this plan was picked"
  section: sky source, Moon rule, steady air, what's chosen, eyepieces, each with a "Do it yourself" line. The target
  sheet's eyepiece row explains why (`epReason`) and gives a rule of thumb (`EP_TIP`), for example power × gap ≈ 240
  for doubles.
- Environment Canada forecast (`forecast.js`): for each hour from nautical dusk (or now) to dawn, point values from MSC
  GeoMet WMS GetFeatureInfo (JSON):
  - cloud from HRDPS.CONTINENTAL_NT, falling back to RDPS_10km_TotalCloudCover beyond about 48 h;
  - RDPS_10km_SeeingIndex and RDPS_10km_SkyTransparencyIndex, scored 0–5 (0 = cloudy). The scales are from ECCC's
    seeing and transparency forecast pages.
  - Six requests at a time; cached for 90 minutes per place and night. CORS checked from tentelescopes.github.io; the
    iPhone app's capacitor:// origin is untested.
  - `outlook()`: the longest run of hours under 35% cloud; median seeing and transparency (ignoring 0s); whether a
    Moon more than 40% lit is up; "Best for" a list of kinds of target; teaching hints.
  - Shown on the start screen (`#l-fc`) and in Plan (`#pl-fc`, with "Start at the clear spell" when cloud comes first).
    The ATTRIB line and a licence link are required by the ECCC licence.
  - The seeing forecast feeds `seeingFor(t)` unless you checked yourself that night. Transparency adjusts the map-based
    limit (`planNelm`: 1 → −0.8, 2 → −0.4, 3 → 0, 4 → +0.15, 5 → +0.3). That mapping is my estimate, anchored to ECCC's
    roughly 1-magnitude dry-versus-humid range. It is not applied to your own darkness check.
- Tests: `test/forecast.test.mjs`.
- UI audit, first group (Nov 24):
  - "Tonight" at a glance (`glanceHTML`) on the start screen and in Plan: chips for forecast, dark, Moon, Bortle and
    steady air, plus one "Best for" line. The details (sky lines, the full forecast card, steady air, location, blocked
    sky) sit under "Tonight in detail"; Plan remembers whether that is open in `state.ui.plTonight`. "Start at the
    clear spell" (`clearSpellBtn`) stays visible.
  - Toasts: a small bar just above the tab bar. The "Browsing without sensors" hint shows once per session
    (`onceToast`).
  - The pointing pill is hidden on Find, Plan and More (`body[data-tab]`).
  - Target sheet: "Why the 23 mm?" is a full-width block under the facts (`.why`), not squeezed into the key/value
    column.
  - Observe with sensors off: one message. No chart banner, and the empty Turn/Tilt boxes are hidden.
  - Night-mode fix: the forecast strip used grey-blue colours; it now uses the theme's own.
- UI audit, second group:
  - One tip per screen: Plan's forecast card hides its own hint, because Plan shows the tip of the night.
  - Find: "Show" and "Sort and filter" labels over the two chip rows (`.chiplab`). The "Best right now" cards put
    the rating and the direction on separate lines, so nothing gets cut off.
  - Text: `.small` 13 → 14 px; list subtitles, pick cards and start-up step notes 1 px larger. The night-mode dim red
    is unchanged on purpose (dark adaptation).
  - Line icons (`ICON.pin`, `ICON.bulb`, `ICON.star`, `ICON.half`, `ICON.cloud`) replace the emoji.
  - Cloud bar (`.cbar`) in the glance: one segment per hour, bright = clear.
  - Start-up step wording: "tap a star to turn that step on or off (bright = on)".
  - Splash: the start screen waits until the splash has gone, then fades in (`#launch` animation), so the logo no
    longer ghosts over its text.
- Eyepiece previews, physically comparable across scopes (`drawEyepiece`):
  - Glow brightness is measured against a 7 mm exit pupil (what the naked eye sees), not against your own widest
    eyepiece. The same eyepiece is brighter on the 200 f/4 (5.75 mm against 4.6 mm, because it gives lower power), and
    a bigger mirror is brighter at equal power. Display compression: rel^0.45, never below 0.12.
  - Stars are drawn brighter by 5·log10(D/150) magnitudes (+0.6 for 200 mm). Field stars fainter than a rough
    telescopic limit (NELM + 5·log10(D/7) − 1) are left out. The previews pass `nelm: skyNelm()`.
  - Doubles use `splitLimit(D)` (vis.js), the larger of Dawes (116/D) and the steady-air floor (2.5 / 1.5 / 1.0″):
    - below 0.6 × the limit: one star;
    - 0.6–1 × the limit: an egg-shaped star;
    - 1–1.3 × the limit: "touching", a figure 8;
    - above that: split, if the power is enough.
    The notes explain each case with the Dawes figure.
  - Target sheet: a "Your scope splits … tonight" row for doubles; two new tips (Dawes, and f/4 against aperture).
- Swiping that follows the finger:
  - Full-screen eyepiece view: a native scroll-snap track (`.epz-track`, one page per eyepiece), giving iOS momentum
    and bounce. The header, dots and caption follow the page; ‹ › scroll smoothly.
  - Target sheet: the card follows a horizontal drag (`touch-action: pan-y`), with resistance at the ends. Past 22% of
    the width, or on a quick flick, it slides out and the next target slides in from the other side (`slideSheet`). The
    arrows use the same animation.
  - The eyepiece preview row and the "Best right now" cards snap card by card.
  - `tick()`: a light Taptic tap on each snap through `Capacitor.Plugins.Haptics`. It does nothing until
    @capacitor/haptics is installed in the iPhone app (`npm install @capacitor/haptics@8 && npx cap sync ios`; The owner
    runs it, since npm is blocked from the cloud sandbox).
- Full-screen eyepiece view, "As you'd see it" / "Catalogue data" switch (`state.ui.epRaw`, `opts.raw` in
  drawEyepiece). Catalogue data means:
  - true positions and pair spacing, even if the two dots merge;
  - no exit-pupil dimming and no aperture or sky-limit allowance;
  - planets at true size;
  - every star to magnitude 8, with up to 25 labelled with their magnitude.
- Full-screen eyepiece view: effect switches replace the two-way catalogue switch (`EP_FACTORS`, `state.ui.epF`,
  `opts.factors`/`opts.env` in drawEyepiece; `eyeEnv(tg)` builds the environment):
  - Moon: `moonlight()` toward the target is added to the sky.
  - Light pollution: your check or the map; off means a pristine 6.8 sky.
  - Twilight: `twilight(sunAlt)`.
  - Transparency: forecast haze, map-based skies only.
  - Altitude: extinction 0.25 × (airmass − 1), so stars and glows dim low down (`extinctionAt`, vis.js).
  - Seeing: the steady-air smear swells star images once magnified past about 1′ and blurs planet discs in proportion
    to their size; it also sets the closest split.
  - Dawes limit: 116/D.
  - Aperture brightness: exit-pupil dimming, 5·log10(D/150) on stars, and the scope's reach.
  - The effective naked-eye limit sets the background glow, glow contrast (`skyLum`) and how faint the stars go. All off
    gives the raw catalogue: true spacing, every star to magnitude 8, magnitudes labelled. The small previews always
    use everything.
- Telescope simulator (`renderSim`, `#tab-sim`, More → "Telescope simulator", or "Open in the simulator" from the
  full-screen eyepiece view, which copies that target, scope, eyepiece and tonight's conditions via `simFrom`):
  - Sliders: focal length 50–3000 mm (log scale), f/2–f/20, eyepiece 2–56 mm (log), apparent field 30–120°, Bortle
    1–9 (class-middle SQM → NELM), Moon % (Moon 40° up) and its distance from the target, Sun −18…0°,
    transparency 1–5, target altitude, seeing 0.5–5″, eye pupil 3–8 mm.
  - Effect switches as in the eyepiece view, plus Coma.
  - Numbers shown: aperture, magnification (warns outside the useful range D/pupil … 2D), exit pupil (warns when it
    is wider than your eye), true field, glow brightness against the naked eye, Dawes against seeing, faintest stars,
    and coma at the field edge (a coma corrector is suggested above 2′ as seen).
  - Saved in `state.sim`.
- Coma in `drawEyepiece` (switch `coma`): 3θ/(16N²) at each field star. The tail is drawn outward, in proportion to the
  star's drawn glow, once it would be over 1.5′ as seen.
- Your eye's pupil (`env.pupil`) caps the useful exit pupil.
- Basic / Advanced (`state.ui.adv`, `.adv` / `.show-adv`):
  - The simulator's Basic mode shows only target, focal length, f-ratio, eyepiece, light pollution and Moon, with 5
    numbers.
  - The full-screen eyepiece view shows its effect switches only in Advanced; Basic always uses every effect.
- Two more scopes in DEFAULT_PROFILES, with the same three default eyepieces. Existing installs get them through the
  "add missing profiles" migration.
  - `sw400`, "Skyward 400 (16-inch)": 406 mm, 1624 mm, f/4, focuser 90. These are placeholder figures: confirm the
    real mirror.
  - `ed80`, "Orion 80ED": 80 mm, 600 mm, f/7.5 (Orion ED80), with `type: 'refractor'` and `diagonal: true`.
  - `viewMatrix(p, tg)`: a refractor with a diagonal is mirror-reversed; straight-through it is upside down; Newtonians
    keep `newtonianMatrix`. Setup shows a star-diagonal switch for refractors instead of the focuser picker.
  - No coma drawn for refractors. Collimation shows a "nothing to collimate" note for refractors, and the f-ratio
    advice now comes from the numbers.
  - Good seeing now caps planet power at 300×, which also limits the "when steady" eyepiece. On the 16-inch that is
    the 10 mm (162×), not the 4 mm (406×).
- Eyepiece previews flag poor choices (`epFlag`), dimming the picture and adding a one-line reason:
  - over 2× the aperture in mm: "more power than N mm can use";
  - over 300×: "more power than the air allows most nights";
  - exit pupil over 7.2 mm: wider than your eye;
  - for faint glows, exit pupil under 0.6 mm: "too dim at this power".
  The full-screen view's title carries the same note.

## Build 107 (Nov 24): forecast bar colours and dark-hour ticks
- Forecast bar colours, by sky quality per hour:
  - green "good": under 20% cloud and transparency 3 or better;
  - pale green "OK": 20–50% cloud, or hazy;
  - light grey "poor": 50–80% cloud;
  - dark grey "cloud": 80% or more.
  Colours are theme tokens `--q0`…`--q3` in theme.js, shades of red at Night so night vision is kept. There's a
  small key under the bar.
- ✓ over each hour of the bar when the Sun is 18° or more below the horizon (full dark). Earlier hours of the bar are
  nautical twilight and get no tick.
- The forecast strip is now a row of little sky pictures, one per hour (`SKYPIC`): sparkling stars for good, two
  stars for OK, a cloud with a star peeking past it for poor, a solid cloud for clouded out. They're drawn in the
  `--q0…3` colours. A dark tile means fully dark (Sun 18° down); a lighter tile means twilight. A small Moon sits
  above any hour with a Moon more than 40% lit, without being counted against the hour.
- `verdictFace(outlook)` on the forecast chip: star-eyed grin (clear, no bright Moon, not hazy), smile (clear), flat
  (partly), or behind a cloud (clouded out). A bright Moon caps it at a smile.
- Start-up steps audit: every star lands in the right place (checked for Observe, Explore and Plan with every step on).
  - Phone check-up → the check-up screen.
  - Sky darkness → "Your sky".
  - Steady air → the twinkle check.
  - Blocked sky → tracing.
  - Star alignment → Align.
  - Bug fixed: once steady air had been checked or picked that day (for example with Plan's "Steady air" picker), the
    step was silently dropped, so the flow jumped from the previous step straight to blocked-sky tracing. It now
    always runs when its star is on, showing "Earlier tonight: … check again, or keep it".

## Build 311 · Jan 2 — pointing score allows for drift at the tap

Bryan: the app knows where the target should be at the moment of the tap, so it should allow for drift.
- The push loop keeps lastAim {key, sep°, half°, t}. Each Yes/No stores off (arcmin from centre, the app's aim) and
  fieldR. A No with the target already past the field edge (sep > half, the card stays up to 1.15 × reach) becomes
  r: 'drift', is not counted, and says so: "Not counted: by the time you answered, Saturn had drifted 35.7′…".
- After a Yes, the message suggests centring and syncing. Syncs (and alignment stars, check-up stars) already feed the
  sky correction (align.confirm → correctionTable, self-checked by replayCheck). A Yes is not used as a fix: it only
  bounds the error to the field radius (32′ in the 25 mm), too loose for a correction meant to be a few arcminutes.
- Checked in the harness: in-field No counted (31.9′ of 32.5′), drifted No not counted (35.7′), npm test.

## Build 310 · Jan 1 — pointing score (real-sky accuracy tally)

- When the in-eyepiece card shows (aligned, telescope mode), it asks "Really in view? Yes / No" once per target (a new
  question after 20 min or a different target). The log's "See it?" row waits until that is answered.
- Marks go in state.tally {t, key, label, r: in|out, ep {name, field°}, alt, how: alignWords().k}, max 500.
- After a No, the next sync on that target within 20 min stores err = |heading correction| × cos(alt) in arcmin
  (tallySynced, called from doSync): the sideways miss. Height isn't measured by a sync (gravity), said in the text.
- Card shows "Tonight: 7 of 8 in view (88%)" once answered. More › Your records › Pointing score: per night, the list,
  middle miss, Share the results (text, exportText), Clear (tap twice).
- Card redraw key includes the tally length. Checked: harness (align on 2 stars, Saturn yes, M42 no + sync), npm test,
  monkey seed 11. Not checked on a phone.

## Build 309 · Jan 1 — beginner wording in Bryan's voice

Bryan approved the voice of four sample screens ("ok do the changes"). Rewritten, shorter and plainer, guided by his
TenTelescopes blog posts:
- Sky intro: "This picture is a window on the sky…", "When you're aiming, you get a round map… about the width of your
  little finger held at arm's length."
- Red-dot intro ("…a new telescope almost always needs this done once. The Moon or a bright star works tonight…").
- Red-dot steps 2–6 ("Sight along the top of the tube", step 3 "the fiddliest bit", step 6 "No drama: go back to step 3").
- Phone lesson 1 and 2 tightened ("like a very small serving tray", "that top edge is your pointing finger").
Left as they were (already in that voice): the compass-needle, fist and drawbridge lessons.
Also Jan 1: Discord channel #app-beta-release-github renamed #ten-push-testing (Ten Push App category).

## Build 308 · Jan 1 — the chicken dance

- Red-dot finder lesson, step 4 (Turn the finder on): a tip box, Bryan's trick from events: "Can't see the red dot? Do
  the chicken dance. Picture the finder's little tube carrying on straight back past the end of the telescope, and put
  your eye inside that imaginary tube. Bob your head slowly up, down and side to side, like a chicken, until the dot
  pops into view. Keep both eyes open." A short version is in the "Point the telescope at…" steps too.
- Beginner wording rewrite: four sample screens shown to Bryan in chat (Jan 1); he said "do the changes" (Build 309).

## Build 307 · Jan 1 — eyepiece card names the eyepiece, show mode QR code

- The in-the-eyepiece card (it already existed once aligned: chime, buzz, green card) now reads "✓ In your 25 mm view"
  with "Look now" under it, at 24 px. (The UI audit's "opportunity 1" was based on an unaligned screenshot; corrected.)
- The Observe target button's sub-line is "Centred? Tap to sync" (Build 306 had "Tap when it's centred"): "sync" is
  used in a dozen other places, so the button keeps the word. mm-dosync: "It's centred: sync".
- Show mode: a QR code to https://push.tentelescopes.com/ (drawQR, the race QR) with "Try it on your phone".
- Checked: npm test, show mode at 320/390 (no sideways scroll), aligned in-eyepiece card in the harness, monkey seed 9.

## Build 306 · Jan 1 — UI audit fixes

From the UI audit (Claude doc "Ten Push UI audit", 26 items). Fixed here:
- **Night on launch**: opens in the Night look when the Sun is below −6° (was always Day + a nudge toast).
- **Night contrast**: night --dim 145 → 185 (2.2:1 → about 3:1), --fg 210 → 225 (js/theme.js + css :root).
- **Red-only pictures**: SVG filter #nightred (index.html) on .lpmap, .lpleg swatches, img, collimation svg/canvas.
- **Narrow phones**: action-bar labels wrap (no more "Find anoth"); chart arrow boxes keep to half width and wrap;
  start tiles' titles one line under 380 px; "Beginner mode" wraps; "Auto zoom: on" wider.
- **Chart labels**: target ring and name reserve their space first; the eyepiece thumbnail's area is reserved; the
  target name moves left or above when it would sit under the thumbnail.
- **Play**: race/marathon buttons never greyed out; not aligned → toast + the alignment flow, back to Play.
- **Camera star finder, phone only**: no "look along the tube" card or hand line-up.
- **Messages**: toast just under the top bar everywhere (never over the main button).
- **Touch areas**: focuser picker and simulator "i" buttons get 44 px hit areas.
- **Show mode**: ‹ Back / Tell me more / Next › (uses #b-prev/#b-next of the push bar).
- **Wording**: lists say Double star / Multiple star (true/likely/optical stays on the card); "Start-up refinements"
  → "Optional checks"; target button sub-line "Tap when it's centred" (was "It's centred — sync"); plan button says
  "Set up and observe" when a set-up screen follows.
- **Plan names**: nearest town (data/towns.txt, loaded on first Plan visit) instead of coordinates.
- **Find**: "Did you mean X?" with the ? inside the button; search box labelled; chip rows fade at the right edge.
- **Focus ring** (:focus-visible) for keyboard/switch users.
- **Android Back button** (native change, needs a new Android build): MainActivity asks window.tpBack(); it closes
  the shade pop-up, show mode, eyepiece zoom, dialog, sheet, What's this panel, a start-screen stage, or goes back a
  screen, then to the start screen; at the start screen the app moves to the background (moveTaskToBack).
- **iPhone Larger Text**: reads -apple-system-body and sets -webkit-text-size-adjust (100–160%). Untested on a phone.
- **Phone only "Try it now"**: intro ends in "Find a planet now" → Observe with the best planet as target → found bar.
Not done: beginner script trim (needs Bryan's wording), native pickers at night (check on a phone), pinch zoom kept
off on purpose (charts use pinch; text size handled instead).
Checked: npm test; audit harness (53 screens × 320/390, no errors, no sideways scroll); back-button script; phone-only
find walk (6 taps to "Found"); monkey seeds 2, 4, 7 × 150.

## Build 305 · Dec 31 — M42's bright core, "Find another" after a find, outreach show mode

- **M42 rated from its core** (js/astro.js `CORES`): the Huygens Region, 5′ at V 4.5, from O'Dell & Harris 2010
  (arXiv:0909.0538: the core is "more than two orders of magnitude" brighter in surface brightness than the 30′ × 27′
  Extended Orion Nebula, so it holds at least ¾ of the light). Through a 150 mm at 45° up it is now Obvious at naked-eye
  limit 3.5 (was Challenging) and 4.0 (was Visible). The eyepiece drawing gives the core its own glow (js/eyeview.js),
  so it shows from town. Other bright-core nebulae (M8, M17) are unchanged: no cited core figures yet.
- **Phone only, after "I'm pointing at it"**: the bar changes to What is it? (the object card), Find another (the next
  plan target, else the best unseen pick for the eye), Log ✓ and ✕. The toast no longer says "Tap Log".
- **Phone only**: the rating line drops "best with the 10 mm…" and the "awkward to aim a Dobsonian" note.
- **Show mode** (Observe screen, under the buttons): a full-screen page in big type for the queue at an outreach
  night: name, type, the one-line note, and Tell me more (What's here? notes about that object). Follows the target
  once a second; ✕ closes. Red night colours as everywhere.
- Checked: npm test; harness walk-through of the found bar and show mode; monkey seeds 3, 5, 6 × 150 steps (only
  harness noise). Not checked on a phone. Note: there is no Android back-button handling anywhere, so back exits.
- Also today, outside the app: blog post "Can You Help Me Test the Ten Push App?" got iPhone and Android steps; Play
  listing has 6 new screenshots (media/play/phone-1…6.png), sent for review; website now https://push.tentelescopes.com.
- **Stores, Jan 1:** 1.4 (300) approved by Apple and live. 1.4.1 (305) submitted to Apple 12:28 (automatic release)
  and sent to Google Play closed testing for review.

## Build 304 · Dec 31 — Monkey testing; Android star finder checked on the emulator

- Asked for: "do some monkey testing … make sure the code is good even with random swipes/taps/interaction/stuff happening periodically."
- New `tools/monkey.mjs` (Playwright; `node tools/monkey.mjs <seed> <steps>` against the docs folder served on :8766 with `?sim`; writes `mk-<seed>.txt`): touch taps on any visible control (12% double), swipes, scrolls, back, app hidden and shown with up to 10 min passing, rotation, time jumps up to 3 h (`clock.fastForward`), random pointing via `simGoto`, junk typed into boxes, bursts of 6 random taps. Places: Guelph, Sydney, Reykjavik, Singapore; start times evening, afternoon, 5:50 AM, June night, 23:58 on Dec 31; 320–430 px wide. Watchdog pauses the page through CDP if a step takes 25 s and prints the JS stack.
- Result: 8 runs × 200 steps, no page errors, console errors, freezes, blank screens or sideways scrolling. Two freezes seen during setup were the test tool's own fake clock (on privacy.html, which has no script; and `clock.runFor` over 3 h of 30 Hz sensor timers), not the app.
- Android emulator, Build 303: More › Camera star finder (phone-only wording) › Start the camera → Android asks for camera access → live picture upright → Find where I'm pointing → 3-picture exposure trial set 1/100 s, ISO 200 in the bright virtual room → 53 frames stacked → "Not enough stars" with the sky mask. So `SkyCamPlugin.java` open, setExposure, frame and close all work end to end.
- Collecting window says "Keep the phone still" with no telescope.

## Build 303 · Dec 31 — Camera star finder never counted as open (since Build 268)

- Found on the Android emulator: the camera started (status-bar camera light on) but the screen stayed on "Start the camera". Cause in `camera.js` `NativeSkyCamera.open()`: Build 268 added a comment at the end of the `open` call's line, and `this.opened = true; this.alive = true;` ended up inside that comment. So `skyCam.on` stayed false, the live loop never ran and the camera page never moved on. This hit the iPhone app too, from Build 268 (Dec 21) until now: the camera star finder could not be used. Fixed by putting them on their own line. A scan of docs/js for other statements inside // comments found none.
- Camera star finder with no telescope: "where the phone is pointing", no "Line up the camera, telescope and red-dot finder" card, More-list text "Works out where the phone's camera is pointing". Web note now says "the app sets it for the sky" (iPhone and Android).

## Build 302 · Dec 31 — Android camera star finder with manual exposure (Camera2)

- Asked for: frames of about 1/8 s on as many Android phones as possible ("OK, let's implement").
- New `android/app/src/main/java/com/tentelescopes/skyward/SkyCamPlugin.java` (jsName `SkyCam`, registered in MainActivity and in patch-native's MainActivity template): `open({focus})`, `setExposure({seconds, iso, auto})`, `frame()`, `close()`, `status()`, `raw()` (rejects). Same answers as the iPhone plug-in, so `NativeSkyCamera` in camera.js runs unchanged: its 3-picture exposure trial (sky background aimed at ~11% of full scale) and stacking choose the exposure and ISO.
  - First back camera (main lens). YUV_420_888 at a 4:3 size near 1280 px, brightness plane averaged to ≤480 px and turned upright by `SENSOR_ORIENTATION`. Noise reduction and edge sharpening off.
  - Manual exposure only when the phone reports `MANUAL_SENSOR`: AE off, `SENSOR_EXPOSURE_TIME`/`SENSOR_FRAME_DURATION`/`SENSOR_SENSITIVITY` clamped to `SENSOR_INFO_EXPOSURE_TIME_RANGE`/`SENSITIVITY_RANGE`, at most 2 s. Answers when a frame with the new exposure arrives (±5%), else after 2× exposure + 0.8 s with `confirmed: false`. Without `MANUAL_SENSOR`: automatic exposure stays, `manual: false`, `maxExposure` 0.1.
  - Focus: the app's 0..1 (1 = farthest, as on iPhone) → `LENS_FOCUS_DISTANCE = (1 − f) × minimum focus distance` dioptres, AF off.
  - Field of view across the long side from `SENSOR_INFO_PHYSICAL_SIZE` and the first focal length (corrected when the output is narrower than the sensor), as the solver's scale hint (±15%).
  - Camera permission through Capacitor's permission alias `camera`. Manifest: camera feature `required="false"`.
- JS: on Android the eyepiece camera keeps using Chrome's camera (`eyecamPlug`), and star-finder pictures save through the share sheet (the Android plug-in has no `savePhoto`).
- Expected (not yet run on a phone): Galaxy S23 main camera allows other apps up to 1/7 s and ISO 3200 (Camera FV-5 device page); Android requires phones with manual sensor control to reach at least 100 ms.

## Build 301 · Dec 31 — Camera star finder back for phone-only

- Build 300 hid More › Camera star finder with no telescope. Wrong: it was written for that case too ("Works out where the phone's camera is pointing from the stars"). Back in the list. App Store and Play builds 300 (in review) still have it hidden in phone-only mode.

## Build 300 · Dec 31 — More usability fixes (app version 1.4 on iPhone and Android)

- More tab with no telescope: Eyepiece camera and Collimation are hidden (Camera star finder too, undone in 301) (Telescope simulator stays, for people thinking about a telescope).
- Sky view with no telescope: the status line says "Compass guide: … Point at a bright star or planet and tap Align below to correct it." instead of "Not aligned yet".
- Catalogue names in OpenNGC's short form now read properly: Southern Pleiades (Caldwell 102), Omicron Velorum Cluster, S Normae Cluster, Running Chicken Nebula, Tarantula Nebula, 47 Tucanae, Small Sagittarius Star Cloud (`docs/data/catalog.js`).
- Checked and fine: What's here (light-travel story), the log prompt and Observing log with milestones, Telescope settings, a daytime visit, plans from Sydney, Nairobi and Reykjavik, accessible names and tap sizes on the main tabs.
- Not changed (for the owner): M42 rates "Visible: stars with a faint glow" from a Bortle 8 city sky and the eyepiece preview shows almost no nebula, because brightness is spread over OpenNGC's full 85′×60′; its bright core is easy from cities.

## Build 299 · Dec 31 — Search as people type it; phone-only plans, races and the sky view

- Asked for: "please keep testing usability too".
- Search (`filtered`, `searchQuery`, `SEARCH_ALIAS`, `searchNearest`, `searchMissText`): leading "the" dropped, punctuation ignored, everyday names ("seven sisters", "north star", "dog star", "beetlejuice", "saturn rings", "shooting stars", "star cluster"), type words (galaxy, nebula, cluster) match every object of that type, all-words fallback ("owl cluster" finds Owl (E.T.) Cluster), and a "Did you mean M31 Andromeda Galaxy?" button for spellings one or two letters off ("andromdea", "pleiadies", "whirpool"). ISS/satellite and comet searches explain why nothing shows.
- No telescope (`state.handheld`):
  - "Start observing" on a plan, and "Observe your plan" on the start screen, go straight to the plan's first target (new `launch('lookplan')`), instead of a screen saying alignment needs a telescope.
  - Sky view: no eyepiece thumbnail or "In the eyepiece" section; main button "I'm pointing at it" (it still syncs: the compass correction); toast "Found Saturn! The arrows are corrected…"; status pill "Compass guide" with a plain explanation; object blurbs start "Through a telescope:".
  - Quick race works: `renderLobby` no longer requires alignment; `pickTargets`/`isCandidate` take `eye: true` (planets, the Moon, named stars to mag 2.5, clusters/galaxies to mag 4.5, up to 5 stars, brighter first); `newGame` filters with `eyeVisible`.
  - Start tile fallback (daylight) lists the Moon, Pleiades, Big Dipper and Orion's Belt.
- game.js bug: `magLimitFor` returned NaN for types not in its table, and `NaN ?? 9` stays NaN, so scores were NaN and the target sort fell back to alphabetical order. Now returns null.

## Build 298 · Dec 31 — Highlights checked from where the user is

- Asked for: relevant highlights worldwide without writing a feed per region ("yes" to the visibility check).
- New `docs/js/hlvis.js` (`highlightHere`, `bestView`): for each feed item with a `target`, the best altitude in the dark (Sun below −12°, −6° for planets brighter than mag 1) during the item's start–end window, sampled every 20 min, from the user's location. Below 20° (telescope) or 15° (eye, binoculars, any) the item is left out of the start-screen headline, the Plan highlights list and "Build a plan for me" (`hlItems`, `hlKeysFor`). Items with no target, or a target the app can't find, are kept.
- More than 600 km from the feed's region: the byline says "written for Southern Ontario" and each item gets a line "From where you are: highest about 43° up in the NW, Tonight 9:00 PM. The times and heights in the text are for Southern Ontario." (`hlHereLine`, CSS `.hlhere`).
- Checked with today's feed: Guelph shows all 9; Sydney, Cape Town and Singapore drop the Quadrantids; Tromsø drops Sigma Orionis, M42 and Venus. New `test/hlvis.test.mjs`.
- The "Skyward feed" scheduled task needed no change: its items already carry `target`, and meteor showers resolve to the app's active shower radiants.

## Build 297 · Dec 30 — Full walk-through as a student, a beginner, an experienced observer and an outreach host

- Asked for: "Exercise the crap out of the app. Consider the experience of everyone from grade 6 student to experienced astronomer conducting an outreach event and everything in between."
- Tested in a scripted browser (`?sim`, Playwright, 320/390/800 px wide, random-tap stress runs with no page errors) and on the Android emulator.
- No-telescope mode (`state.handheld`) was still picking telescope targets. New `eyeVisible(o, nelm)`: planets, stars brighter than the sky limit − 1, clusters/galaxies brighter than limit − 2, no `ds:` double entries. Used by `tonightPicks` (Best right now, start tile) and `computePlanRows` (Plan a night). Bright stars that are doubles show as "Star" (`kindLabel`) with "Bright star — look at its colour". Plan rows drop the eyepiece size; no alignment/sync stars (`applyRoute`); "Best order" button and its note, toasts, and "Remove sync stars" changed or hidden; phone check-up nag hidden; plan tip comes from new `EYE_TIPS`.
- Onboarding "You're set" (telescope owners): the button said "find a planet with your phone"; now "Show me how it works (2 minutes)".
- Beginner mode: "It's already lined up" (red-dot finder) is now remembered for six hours (`bgRdfSaid`), so the telescope step no longer asks again. `bgRdfWhen` copes with no saved finder record.
- A Sync before any alignment star now says "Synced only" / "Synced on X: good near X. Align on two stars…", not "Not aligned. Nothing has been lined up yet" (`alignWords`).
- Race code scanner: "Scan a Skyward code" / "Paste the Skyward code" now "a friend's code".
- `?sim` only: Start observing uses the simulator too (`startSensors(SIM_URL)`), so walk-throughs can run the alignment and push screens.

## Build 296 · Dec 30 — Android: saving and sharing files; no-telescope mode cleaned up

- Asked for: keep reviewing the Android build, then upload all the changes at once.
- Android's WebView has no Web Share (`navigator.share`) and drops blob downloads silently, so in the Android app saving eyepiece/camera pictures, backups, night logs and exports did nothing. Added `@capacitor/share` and `@capacitor/filesystem` (package.json; native plug-ins, also built into iOS but only used on Android). main.js: `isAndroidApp()`, `androidShareFile(name, text | {base64}, title)` (writes to the app cache, opens the system share sheet), `androidShareText`, `blobB64`; used by `backupData`, `shareNight`, `exportText`, `savePicture`. webcam.js `download()` does the same on Android (`where` says "the place you choose in the share sheet"). Untested on a device. Series mode opens one share sheet per photo on Android (no gallery write without storage-permission questions).
- No-telescope mode (`state.handheld`): status shows "Scope: Phone only"; no eyepiece row (`EP_ROW`), no eyepiece field circle or name on the chart, chart floor about 20° (half = 10); "for your N mm" dropped from the picks heading; no "Take a photo at the eyepiece" button.
- Start screen Plan & play ticks: checked, they are the designed CSS animation (Build 150), not a bug.
- Night log header now says "Android app" in the Android app.

## Build 295 · Dec 30 — Android: a still phone no longer reads as "No sensor data"

- Found while testing the Android build on the emulator (Dec 30): a few seconds into the sky view the pill said "No sensor data" and "Sensors are off", and Turn on didn't help.
- Cause: Chromium (Android WebView and Chrome) fires deviceorientation only when an angle changes by 0.1° or more (`DeviceOrientationEventPump::kOrientationThreshold = 0.1`), so a phone held still (on a telescope, or the emulator's fixed virtual sensors) sends nothing, and `Sensors.fresh()` required an orientation event within 1 s.
- Fix (`docs/js/sensors.js`): devicemotion, which keeps firing at a steady rate while the sensors run, sets `motionAt`; `fresh()` is true if orientation OR motion arrived within 1 s. New `test/sensorsfresh.test.mjs` (in `npm test`).
- Not yet checked on a real Android phone. `compassNow()` (main.js) still wants a compass sample within 1.5 s, so the live compass readout can blank while the phone is perfectly still; pointing itself uses `compassOffset()`, which keeps the last samples.
- Android emulator walk-through (Dec 30, Build 294): start screen, highlights, forecast tiles and hour card, Observe › Just look around, What's here?, Find all worked. Seen but not looked into: the sky view says "Scope: Skyward 150" with eyepiece buttons while the mount is "No telescope: held like a camera"; the start screen's plan ticks changed between visits. Find's "Motion sensors are off · Start" opens the start screen (`showStart`). Not tested: Plan & play, Beginner mode, camera, settings, game.

## Build 294 · Dec 27 — Forecast words match the tiles

- Asked for: "The words don't seem to match up with the illustrated forecast" (Tuesday: summary "Clear 5:00 AM–7:00 AM", but the only good tile was 11 PM and 5–6 AM were so-so). Cause: the summary took the longest run of <35% cloud; the faces count every hold-back (cloud, bright Moon, twilight, haze, poor seeing). Bryan: "do it all".
- `outlook()` (forecast.js) takes `levelOf` (main.js passes `hourLevel(h).lvl`). It finds the best-scoring run of hours; if that run is outside the clear run and scores better, the text leads with it: "Best around 11 PM (good). Clear 5 AM–6 AM, with …". Returns `peak {from,last,to,n,lvl}` and `last` (start of the last clear hour).
- Times are tile hours now ("5 AM–6 AM" = the 5 and 6 AM tiles), never past the last tile. Chip: `chipWindow()` → "Best 11 PM" or "Clear 5 AM–6 AM"; `verdictFace()` uses the peak's hours so the chip's face matches the tile.
- Tiles: so-so hours held back by cloud (50–79%) get a small cloud on the face (`FACEPIC_CLOUDY`, `facePic(r,lvl)`), also in the hour card and the key ("so-so: cloudy").
- Tested: forecast tests pass; outlook text checked with made-up rows; app loads without errors. Not tested with a live forecast (the workspace can't reach Environment Canada).

## Build 293 · Dec 27 — Android package name: com.tentelescopes.tenpush

- Google Play app "Ten Telescopes Push" created in Play Console with package name `com.tentelescopes.tenpush` (chosen over the iOS id; permanent on Google Play). `android/app/build.gradle` applicationId changed to match; versionCode 293.
- The iOS bundle id stays `com.tentelescopes.skyward` (Xcode project), and `capacitor.config.json` appId is unchanged so iOS sync is unaffected. The Java namespace/MainActivity package stays `com.tentelescopes.skyward` (only applicationId matters to Google Play). `npx cap sync` does not rewrite applicationId.
- Play Console account: personal, developer name "Ten Telescopes", non-trader; identity, website, Android device and phone verified Dec 27. Still needs the 12-tester / 14-day closed test before production.

## Build 292 · Dec 27 — Android project added (for Google Play)

- Asked for: "I need a native version of this app for android. Please help me release it."
- `npx cap add android` (Capacitor 8: minSdk 24, compile/target SDK 36 = Android 16, which Google Play requires for new apps) and `scripts/patch-native.mjs` (already had Android steps): location + camera permissions, GPS optional, portrait, keep screen on. App id `com.tentelescopes.skyward`, versionName 1.3, versionCode 292 (`android/app/build.gradle`; keep versionCode rising with each upload).
- No Android native plugins yet: SkyMotion, SkyCam and SkyWeather are iOS-only, so the app uses the browser paths it uses in Chrome on Android (device orientation, getUserMedia camera incl. Build 271's Chrome camera controls, Environment Canada forecast). To check on a real phone: compass/motion quality in the WebView, camera permission prompt and eyecam controls, saving photos and exporting files (WebView has no downloads by default; sharing may or may not work), the Add-to-Home-Screen prompt must not show in the app.
- Google Play facts (checked Dec 27): new personal developer accounts need a closed test with 12+ testers opted in for 14 days in a row before production; organization accounts are exempt but need a D-U-N-S number. New apps must target API 36.

## Build 291 · Dec 25 — App Store version 1.3 (1.2 is live)

- 1.2 (build 284) passed review and is live ("Ready for Distribution"). Uploading build 290 as 1.2 failed: "Invalid Pre-Release Train. The train version '1.2' is closed for new build submissions" and "CFBundleShortVersionString [1.2] … must contain a higher version than that of the previously approved version [1.2]".
- MARKETING_VERSION 1.2 → 1.3 (both configurations), build 291. Version 1.3 contains Builds 285–291 (What's here? Show me / nearby Show me, Two ways to point a phone, orientation checks, one guided Align, What's here? in the bar and on the chart, eyepiece previews one tap away). No code change in 291 itself.

## Build 290 · Dec 25 — eyepiece previews one tap away

- Asked for: "consider how to make the eyepiece previews more easily accessible. Feels like we're always a few clicks away from them"; options A–C proposed, "Ok".
- A. Observe with a target: a live round thumbnail of the eyepiece view on the chart, bottom centre above the Turn/Tilt boxes, labelled "23 mm · 33×" (`#epthumb`, copied from `#eyeview` each time `updateEyeview` draws it, about once a second). Tap: the full-screen view (`openEpZoom`) in that eyepiece; swipe for the others.
- B. Find rows and Plan suggestions: an eyepiece button at the end of each row (`epBtnHTML`, `data-epv`) opens the full-screen view at once, in the eyepiece the rating picks for it (`epForPreview`), without leaving the list; the row's own tap is unchanged. Not shown for meteor-shower radiants.
- C. "✓ In the eyepiece": a "See what it looks like" button (current eyepiece).
- One capture-phase click handler for `[data-epv]` (stops the row's own tap); night log `ep-preview` with where it came from. New helpers are function declarations (lists can draw during startup).
- Browser: Find (150 rows, 150 buttons) → Moon in the 10 mm full screen; thumbnail shows M45 (23 mm · 33×) and opens full screen; after a two-star alignment, on M45 the on-target message has the button → "in the 23 mm · 33×"; Plan suggestions have 15 buttons. No errors.

## Build 289 · Dec 25 — one guided Align, What's here? always in reach, Show me in What's nearby

- Asked for: "I don't like how what's here button is quite often hidden. The align button always seems to be visible. Can we have those at the same level? Now that the align step is more guided with confirmations do we need two align buttons?" (feedback first, then "Yes, do that"), and "when we give a response to what's here and what's nearby there should be a button to initiate navigation to the item we present".
- Sky view bar (sticky): Find a target | What's here? | Align (Sync once aligned). The separate "Align" (to the Align page) is gone: the one button runs the guided flow (is something centred? → which → confirm, or "No, or not sure: guide me" → the Align page). Sheet heading "Align: is something centred?"; the explainer is now "Not sure what's centred?". "Sync on this" wording → "Sync".
- With a target: What's here? sits on the chart, top left under the field-width label (`.herebtn`), since the bar (‹ | It's centred — sync | Log | ›) is full. The What's here? under the chart in both layouts is gone (it scrolled away).
- The status pill opens the same guided flow (was: the Align page). The Align buttons inside the "Not aligned" status lines are gone; they say "Tap Align below" (sky view) or "Tap the status at the top, or centre it and tap It's centred" (with a target).
- What's nearby: each row with something the app can aim at has Show me (or "Your target"); the item's own card shows Show me even when it's in view. Night log `whats-here-show` from 'nearby'.
- Browser: both bars, pill → guided sheet, nearby Show me → Capella target, chart button → card; the alignq2 flow (Capella → confirm → Step 1 of 2) still passes. No errors.

## Build 288 · Dec 23 — phone-orientation checks everywhere a beginner points the phone by hand

- Asked for: "Are there any other places that a beginner can get to … We should confirm assumptions about phone orientations".
- Fix first: `bgPose` (Builds 286–287) took a flat phone tipped up past ~50° for "standing up". Now told apart by the screen: pointing with the top edge at height a the screen faces (90 − a)° up, with the camera it faces a° down, so screen.alt > 8° → 'top', else standing (top.alt > 30°) → 'camera'. Tested: flat at 0/30/55/70/80° → no warning; upright at −5/0/20/45° → warning. (Straight up with the top edge and the horizon with the camera are physically the same hold.)
- `mountWay()`: the way the phone setting implies in the hand ('camera' for No telescope / Camera forward, 'top' for Flat on top, else none).
- "How this app works" live demo: under the chart, `#hd-wayhint` (`helpWayHint`) says when the hold doesn't match the setting the chart follows, e.g. "You're holding the phone standing up, like a camera, but the app is set for the phone lying flat: the chart follows the top edge. Hold it flat, screen up, or tap Change above."
- Beginner home sky picture: the hint adds "You're holding it standing up, like a camera. [Follow the camera instead]" (one tap sets `state.bgWay`; the lessons follow it).
- Trace the skyline, phone in the hand: it traces with the top edge, so held up like a camera it now says so and records nothing until the phone is flat again.
- Already explicit (no change): the dock steps (they check the position), onboarding's "How to hold it", the sky intro's second picture, Observe (the telescope's position).
- Browser: all of the above with simulated sensors; Two-ways lesson regression passes. No errors.

## Build 287 · Dec 23 — sky intro: which part of the phone the ⊕ follows, confirmed

- Asked for (screenshot of "Two pictures of the sky · 1 of 2"): "Here's another spot where we should confirm for orientation". The ⊕ there followed the top edge, or the camera only in No-telescope mode, without saying so or checking.
- Now `siAim` uses `bgPtr` (the same choice as the beginner lessons, `state.bgWay`, falling back to the phone setting). Under the text: "The ⊕ follows [Top edge · phone flat | Camera · standing up]" (`siWayHTML`, tap to switch; night log `way`), and a live line (`siWayHint`, from `bgPose`): "✓ Flat: the top edge is pointing.", or, when the hold doesn't match, "You're holding it standing up, like a camera. If that's how you'll point, tap Camera." (highlighted). The text above follows the choice too.
- `bgWay`, `bgPtr`, `bgOther`, `bgPose`, `BGW` are now function declarations (hoisted), since the intro can open at startup.
- Browser with simulated sensors: flat → ✓ line; upright → the mismatch line; tap Camera → text and ✓ follow. No errors.

## Build 286 · Dec 23 — beginner mode: "Two ways to point a phone", and the lessons follow the chosen way

- Asked for: "We need to be aware of the orientation setting for the phone before we make assumptions about how it looks to the user. Especially when they are beginner mode, they need to be aware that there are different ways, orienting the phone versus the sky. Maybe there should be a training step that shows two different ways and we could practice having them pointed at the horizon with the two major orientations".
- Found: the lessons only ever used the top edge (and called holding it like a camera a mistake), while "No telescope yet" and Camera forward read the phone as a camera.
- New first step of Get ready, `ways` ("Two ways › Tip"): two tiles, "Top edge points" (flat, screen up: the Skyward dock) and "Camera points" (standing up, screen to you: hand-held or camera-forward). `bgPose` tells which hold it is; each tile turns green after 0.7 s with that part within 6° of the horizon (a tap of haptics), the current hold outlined. Then: what the app expects on the telescope (`bgMountLine`, Change → `askMount`), and "Which way will you point in the lessons?" (`state.bgWay`; the button matching the phone setting is the main one; Skip keeps the setting's way). Night log `beginner-way`.
- The lessons use `bgPtr(ph)` (top edge or camera, from `bgWay()`, which falls back to the setting): Tip (text, tiles drawn upright for the camera, live words), Turn (camera: waits for the phone standing up instead of the bubble level), Look's "which way" hint, Aim (words, "Tip the top of the phone back/forward", and the mix-up check now spots the other part, e.g. "That's the top edge"), the I'm-pointing check, the result, and the home panorama's ⊕ and hint. The old Flat (tray) step stays, reached only by Back.
- Browser with simulated sensors: flat 25° up → "bring it level"; flat at the horizon → tile 1 green; upright at the horizon → both, choice shown; Camera points → Tip tracks the camera (5 of 5 to the zenith); Turn: flat → "Stand the phone up", upright → the arrow. No errors.

## Build 285 · Dec 22 (after 1.2 went to review) — What's here?: "Show me" for the note's own object

- Asked for (screenshot of a Double Double note): "Should be option to point here". The main card now has "Show me <name>" when the note is about something the app can aim at: the note's own catalogue object or planet; for notes tied to a position (extra stars like "Double Double"), the catalogue object within 0.3° (`catAt`: Double Double → Epsilon 1 Lyr); otherwise the first catalogue object or planet the note names, if within 40° of the view (`mentioned`; the Moon is left out, too many notes say "full Moon"). Hidden when it is already the target. Tap: sets the target, closes the card, "Follow the arrows to …"; night log `whats-here-show` with `from: 'note'`.
- Checked: around Vega 27 of 40 notes offered it, Capella 9/25 (Capella, Heavenly G, M37), Jupiter 13/15. Browser: Vega → "Show me Vega" → target Vega, no errors.

## Build 284 · Dec 22 (still App Store version 1.2) — "Preview crop", saying what gets saved

- Asked for: "Or maybe we should say crop of preview or zoom preview so that they don't think we're cropping their final image". The group is now "Preview crop"; each description ends with what is saved: Full frame and Centre 1:1 → "Photos and stacks: the full picture"; Centre → "Photos: still the full picture. Stacks: just this middle part, at more detail (good for a planet or a small target)" (that is what the code does: `plug.snap()` has no crop, stacks use `crop: st.mag ? 0.15 : 1`).
- Fix found on the way: Centre then Centre 1:1 left `st.mag` on, so a stack started from 1:1 would have recorded only the middle. Centre 1:1 now clears Centre; tested: the stack's frames came at crop 1 and the group showed Full frame.

## Build 283 · Dec 22 (still App Store version 1.2) — eyepiece camera: one "Crop" choice, described

- Asked for (screenshot of the side buttons): "Where it says middle I'm assuming this is some sort of crop control? Maybe we should actually use the word crop. We could say crop full frame, central area, centre one-to-one?", then "Just use the word crop plus a description so that the user isn't left guessing."
- The separate Middle/Whole toggle and 1:1 button are now one group under the label "Crop": Full frame | Centre | Centre 1:1 (`#ec-crop`; `#ec-whole`, `#ec-mag`, `#ec-11`), exactly one lit (`showCrop`). Centre is the old Middle (`st.mag`, the middle 15%, sharpness number, changes the drift measurement and what a stack records); Centre 1:1 the old 1:1 (`one`). Under the picture, `#ec-cropis` says what the chosen crop is, e.g. "Crop: Centre. Just the middle of the picture, shown larger, with a sharpness number for focusing. A stack records just this middle part, at more detail. Single photos are still the full picture." (true: `plug.snap()` takes no crop). The focus help now says "on Crop: Centre or Centre 1:1". The full-screen bar keeps its 1:1 toggle.
- Browser with the fake camera: Full frame → Centre (sharpness shows) → Centre 1:1 (1:1 readout) → Full frame, one lit each time, description follows; no errors.

## Build 282 · Dec 22 (still App Store version 1.2) — eyepiece camera: eyepiece stated and changeable; Faint fuzzy; brighter screen

- Asked for (screenshot of the stacking panel): "allow them to change the eyepiece you are using for your assumptions and just state it clearly right here". Under the stack lengths: "These times assume the 23 mm eyepiece (33×) is in the telescope. Swapped it? Tap the one you're using:" with a chip per eyepiece (`showEp`, `#ec-epwrap`); a tap re-works the crossing time and best stack (23 → 10 → 4 mm: 7:35 → 3:17 → 1:19 in the test) and sets the app's eyepiece too (`ctx.setEp` → `state.ep`; night log `eyecam-eyepiece`). The drift sentence names it: "(worked out for your 23 mm eyepiece (33×), …)". Hidden with only one eyepiece.
- Asked for: "Add nebula or galaxy, some kind of faint object setting. … allow them to change the display settings so that they can see faint fuzzies a little more clearly." Preset "Faint fuzzy": the camera's longest shutter (capped by `info.maxExposure`) at ISO 1600, switches the screen to Brightest and says so. "Screen: Normal | Brighter | Brightest" (`st.view`): a stretch on the screen only (`stretchLUT`/`applyStretch`: black point at the darkest quarter, gamma 0.55 / 0.35) for the live view and the stack as it builds; saved photos, metering, sharpness and stacking arithmetic use the untouched pixels.
- Tests: `test/stretch.test.mjs` (a glow 6 levels above the sky: ≥18 apart on Brighter, more on Brightest, curve never reverses). Full suite 51/53 (marathon, plan as before). Browser with the fake camera: eyepiece chips re-work the times; Faint fuzzy → 1.0 s · ISO 1600, Brightest on. Untested: how long a shutter the real iPhone camera allows (the plug-in reports it), and how faint things look through it.

## Build 281 · Dec 22 (still App Store version 1.2) — highlights: text flows around the button; "Done reading"

- Asked for (screenshot of Plan › This week's highlights): "This layout is not wonderful. In this text box and other text boxes the text should flow around any buttons or other items." Plan highlights: the "+ Moon" button now floats top right (`li.hlflow`, `.hlbtn`) and the title and story wrap around it, then use the full width; before, the story sat in a narrow column beside the button all the way down.
- Asked for: "It would be nice to be able to collapse this text box when I'm done reading it." A "Done reading ▴" button at the end of the start screen's "This week in the sky" story and of each Plan highlight (`.hlclose`, one document click handler): closes it and scrolls its title back into view when it was off the top (`scroll-margin-top` 72 px for the header).
- Also in this release: camera and Photos permission text mention eyepiece photos (Info.plist and scripts/patch-native.mjs).
- Browser: story opened, scrolled to the end, Done reading → closed, title at the top of the view; Plan highlight wraps around + Moon and closes from its end. No errors.

## Build 280 · Dec 22 (still App Store version 1.2) — What's here?: tonight-only notes, What's nearby, Show me; revisits

- Asked for: "Do you feel like we have enough things to keep people engaged …?" → notes only true tonight; "is there like a more button in case they wanna know about more things that are in that Region" → "yes"; and "just because I've checked off seeing Saturn doesn't mean that I don't wanna check it again on successive nights. When a good target is up … it's nice to revisit."
- Tonight-only notes (`whatshere.js` `tonightNotes`, data in `docs/data/here/tonight.js`): (1) "The light from Capella hitting your eye tonight left it around 1984, about 6 years before the Hubble Space Telescope launched" for 71 catalogue stars with distances (Deneb, Belt stars and others too uncertain are left out; far or puffy ones say "give or take"); history anchors in `ANCHORS`. (2) Meteor showers from `activeShowers()` (js/transients.js): radiant note with peak timing, rate and parent body; a "Meteor alert" anywhere within ~1.5 days of a peak (ZHR ≥ 10, Sun below −12°). (3) Algol: in eclipse now / next minimum, from 2026 Dec 20 01:13 UT + 2.867328 d (a 2026–2030 published list; it matches a 2005 list; a third list online was 16 h off and was not used), tested against three published minima to 15 min. (4) Rising / highest / setting for the spot you point at (`riseSet`), times in the phone's local time.
- Card: "Another" → "More about here"; new "What's nearby": everything with notes in the view and up to about a fist around, nearest first, with direction and note count, the constellation too; tap one → "About M34" with "More about M34", "Show me" (sets it as the target so the arrows guide there; catalogue things not already in view) and "Back to the list". Engine: `whatsHere({ focus })`, `whatsHere({ listOnly })`, each note tagged with the thing it's about; names merged so a star with notes in two lists shows once.
- Revisits: when a plan's night is over and it rolls to the next night, its check marks are cleared (`P.done = {}`), so Saturn can be checked off again. Automatic plans: logged showpieces (interest ≥ 5: named, written-up Messier objects, bright doubles) get only a small repeat penalty (0.15, was 0.8); planets none, as before. The ✓ seen marks in lists stay.
- Tests: whatshere 10 pass (Algol vs published minima, light-left wording incl. BC, Sirius transit time and height, nearby list order / one Algol / focus stays on M34). Full suite 50/52; marathon and plan test files still fail to load, as before (plan's unchanged by this build). Browser: Algol → What's nearby → M34 → More → Show me → arrows to M34; no errors.

## Build 279 · Dec 22 (still App Store version 1.2) — how M104–M109 got their numbers

- Asked: "Messier didn't name M107?" (right: his printed list of 1781 stops at M103), then "yes" to adding the story to the others.
- `docs/data/here/obj2.js`: one new note each for M104 (Méchain 1781, Messier's handwritten note, Flammarion 1921), M105 and M106 (Méchain; Helen Sawyer Hogg 1947), M108 and M109 (Messier knew of them; Owen Gingerich, 20th century — sources disagree on 1953 vs 1960, so no year given). M107 and M110 already had theirs. 3,023 notes.

## Build 278 · Dec 22 (still App Store version 1.2) — What's here? reaches 3,018 notes

- Same request as Build 277 ("We should have at least 3000 responses … Make sure you use my voice").
- New texts in `docs/data/here/`: con5–7 (288 more constellation notes), con8 (66 "how to find it" star-hops from neighbours), obj5–6 (151 more Messier/Caldwell notes), h400 (338 notes for other bright NGC objects, from catalogue type, size and brightness), zones2 (55 kinds of sky + 16 asterisms), points2 (39 historic spots), stories2–4 (355 general stories), move2 (Moon by day, 30 more terminator craters, planets, Galileans incl. any-moon shadow/hidden notes), extra (planets, Galileans, 10 Moon features, 2 Moon notes).
- `here-sky.js` / `here-obj.js` / `here-move.js` join every file per key (`joinKeyed`), so notes for the same constellation, object, zone or Moon day from different files add up instead of overwriting.
- Checks: 3,018 notes, no exact duplicates; all 635 object keys match a catalogue label/id; all 88 constellations have notes; every zone key is one the engine uses; every spot and Moon feature has a position. Voice pass: no invented first-person stories (only the real M51 first-light line). Facts hand-checked; several corrected.
- Test threshold raised to ≥3000.

## Build 277 · Dec 22 (still App Store version 1.2) — What's here? (first 1,569 notes)

- Asked for: "a what is here button in observe mode … 'Far away from the galactic plane …', 'circumpolar region that never sets', 'pointing into the very heart of our galaxy', 'dust lane passes through here' … If they are near a bright object or obvious asterism give interesting facts about that. We should have at least 3000 responses … Funny little stories are good. Famous things and people are good. 'A little up and to the right is where a famous supernova (x) happened …' Every region of space should have a response. Planets should be tracked. Phases of the moon should be tracked … The galilean moons should also be tracked … Make sure you use my voice."
- Voice: from Bryan's 2021–2025 blog posts (read through the Wix API): plain, friendly, playful asides ("drama queens of the cosmos"), Canadian spelling, homey comparisons, Guelph / Bent Nail Observatory / Skyward 150 references, a practical tip.
- Button "What's here?" beside the "In Cygnus · near Albireo" line on Observe (both layouts); a card with the note, Another, Close, and how many more there are. Uses wherever that line last pointed (aligned, compass guess, or the dragged chart); says when it's the compass's rough guess. Night-log `whats-here`.
- Engine `docs/js/whatshere.js` (all on the phone): constellation (Serpens halves merged), galactic l/b (plane, heart, anticentre, Cygnus–Aquila rift, southern arm, galactic poles, sparse/mid), ecliptic, celestial equator, circumpolar/pole/far south for the user's latitude, low/zenith/under your feet; catalogue objects and stars by label/id within max(1.2°, size), extra stars and historic spots by position, asterisms; things up to 9° off are offered with a direction ("About a fist up and to the left is M38."); the Sun within 25° (and up) gives only a warning. Moon: notes by day of the cycle ({age}, {lit}), craters and landing sites within 9° of tonight's terminator (colongitude from the phase; sunrise when waxing, sunset when waning), full-Moon notes. Planets: distance and light time, Venus/Mercury phase and elongation, Mars brightness, Saturn ring tilt and face. Jupiter: tonight's line-up west→east, which moon is transiting / casting a shadow / hidden / eclipsed now, and changes in the next 6 hours (2-minute steps, light-time corrected). Order: in view first, then kind of sky / constellation / things nearby, then general stories; random within a group; ids kept on the phone so nothing repeats until all here are read.
- Texts: `docs/data/here/*.js` (con1–4: 606 constellation notes for all 88; zones: 97 + 3 Sun warnings; points: 59 spots / 80 notes + 87 stories; obj1–3: M1–M110 and C1–C109, 350; obj4: 78 catalogue stars 92, 36 extra stars by position (checked against the Hipparcos field; three variables absent there), 38 asterisms; move: 180 Moon/planet/Galilean). 1,569 in all; more to come toward 3,000. Facts checked by hand, several corrected.
- Tests `test/whatshere.test.mjs` (6): a 10° grid over the whole sky (above and below the horizon) all answered; the Sun warning; Io transits every 42.46 h ±1 h lasting 1.5–2.7 h; terminator geometry; direction words.

## Build 276 · Dec 22 (still App Store version 1.2) — Align vs Align on this, explained step by step

- Asked for: "We need to be clearer regarding align vs align on this. The order of scope is aligned on something vs phone is aligned on something vs neither is currently aligned on anything needs to be crystal clear to users of all knowledge levels and experience with the app"; then "when you tell it to align on this or align, there should be questions and confirmations and instructions with clarifications so that we all know what we are asking for and what to do"; confirmed "you're going in the right direction".
- `alignWords()`: one plain status everywhere, naming what is lined up: the telescope (phone on it) or the phone (hand-held), or nothing yet: "Not aligned. Nothing has been lined up yet…", "Half aligned: the telescope was lined up on Vega…", "Aligned: the telescope was lined up on Vega and Arcturus…", "…but it may have drifted", "Compass mode". The top-bar pill shows the state ("Not aligned", "1 of 2 stars", "Synced 4 min ago"), not "Tap to align".
- Align on this / Sync on this (openWhatsThis) now runs ask → list → confirm: first "is something centred?" with the status line, what the button does, "Look through the eyepiece (not at the phone)", Yes / "No, or not sure: guide me" (→ Align page) and a "Align, or align on this?" explainer; then the list as before; then "Check before you align: You're telling the app: the TELESCOPE is pointing exactly at Capella…" Yes / No, go back.
- After a star is taken: `alignDoneCard()`: "✓ Step 1 of 2 done … What changed … Next: swing to a second bright star …" (Align a second star / Later), or "✓ Aligned … if they drift, Sync on this". Replaces the old toasts.
- Align page opens with a card: the status, what aligning does (and that the phone rides on the telescope), four numbered steps, about two minutes, and "already centred? use What am I on?".
- Button names kept (Align, Align on this). Browser test: question → Capella → confirm → "Step 1 of 2 done", pill "1 of 2 stars"; a wrong pick still goes to the existing "Is that …?" check.

## Build 275 · Dec 21 (still App Store version 1.2) — full screen exits; 1:1 shows what it is showing

- Reported on the iPhone: "Can't get out of full screen mode. The one to one button seems to work weird".
- Full screen: the preview is now moved out of the scrolling `main` onto `body` while full (a placeholder keeps its place) and put back on the way out, also when the page is left (`me.cleanup`, called by `closeEyecam`); z-index 80; a second exit button at the bottom ("Exit full screen"); Escape exits; insets use `max(12px, var(--safe-t))` like the app's other full-screen views. `$` in eyecam.js falls back to `document` for the moved parts. Cause on the phone not confirmed (no device here): likely the fixed box inside iOS's touch-scrolling `main`.
- 1:1: the overlay line now says what it shows: "1:1 · sharpness … · W×H of the camera's live picture W×H · frames a second", so a screenshot shows what "weird" is.
- Browser test (real mouse taps): Full screen → ✕ → back in place; Full + 1:1 → bottom Exit → back; leaving the page while full → put back, body class cleared.

## Build 274 · Dec 21 (still App Store version 1.2) — motion sensors back up the shake detection

- Asked for: "the motion sensors can corroborate the vibration detection".
- `ShakeMeter` (`docs/js/eyestack.js`, `test/shake.test.mjs`, 2 tests): devicemotion rotationRate (°/s) and acceleration without gravity (m/s²); RMS over the last 0.4 s above 0.8 °/s or 0.25 m/s² = shaking; over 1.5 s below 0.35 °/s and 0.1 m/s² = still; else settling; no readings for 1 s = unknown (sensors off or no gyro). Uses the permission the app already asks for ("Turn sensors on").
- Eyepiece camera: a badge on the preview ("Steady" green, "Settling…", "Shaking" amber). Drift: a comparison whose span had a felt shake is dropped and the path cleared; the text says which saw what: "The phone's motion sensors feel it shaking…", or, when the phone is still but the picture wobbles, "The phone feels still, but the picture is moving unevenly. Is the phone firm on the eyepiece?…". Stacks set aside frames taken while it shook ("shaken"). Photo series and single photos wait up to 5 s for it to stop ("Waiting for the shaking to stop…"), then take it anyway and say so.
- Browser test with synthetic devicemotion: still + sky drift → Steady, path; shaking → Shaking, path cleared, sensor message; still + wobbling picture → the loose-clamp message; a 1.5 s shake during a 10 s stack → 47 frames "shaken".

## Build 273 · Dec 21 (still App Store version 1.2) — drift path from the sky; steadiness; smaller preview, full screen, 1:1

- Asked for (after a screen recording of the arrow swinging about with the phone in hand): "the arrow should be based on the alt az coordinates. if it's close to the pole it will be quite curved and shorter distance so we need to represent that somehow"; "your detection thing isn't bad. It should tell the user to avoid shaking or vibration so the detection can work"; "the preview should be smaller with the controls arrayed around it. user can go full screen or even 1:1 if they want to see more detail".
- Path from the sky (`docs/js/eyestack.js`, `test/skypath.test.mjs`, 4 tests): `skyPath(altAzAt, now, seconds, n, ref)` projects the target's alt/az over time onto the sky's plane at `ref` (x = increasing azimuth, y = towards overhead); `pathCross` (seconds to move a field's width from the start; equator 0.5° ≈ 120 s, dec 80° over 5× longer); `orientFrom` (the picture's turn θ and pixels per radian from a measured drift and the path's first step; mirrored with a diagonal: `lensView(p) && p.diagonal`); `toPicture`; `steadyDrift` (≥ 4 samples, all within 20° and 35% of the median). `driftAcross` now gives `pxPerRad(shortSide)` and uses min(AFOV, lens short side × crop).
- main.js passes `skyAt(date)` (`sky.altAzRaDec(ra, dec, date)`) and `mirrored`.
- Measuring: each grey frame compared with one 3.5–6 s earlier (the sky moves a fraction of a pixel a second); the turn is accepted only if the drift is steady and its speed is 0.4–2.5× what the optics predict; else nothing is drawn and the text says "The picture is shaking. Avoid shaking or vibration: let go of the telescope and the phone…". With no target, a steady drift gives the old straight-line arrow.
- On the picture: the path for the run length from a start dot (where to put the target) to an arrowhead, centred; the dashed box from the whole path. Before the turn is known: an inset circle (the eyepiece's field) in the corner, "↑ overhead / in the sky", bold = the run, faint = an hour centred on now (the bend near the pole shows). Crossing time and the 66% advice now come from the real path ("over an hour" near the pole).
- Layout: preview in a grid with a side column (lens buttons stacked, Middle, 1:1, Full screen); focus strip (− slider +, Auto, ∞) and exposure strip (presets, sliders) under it; Many shots, then infinity, below. Full screen: fixed overlay, ✕ and 1:1 buttons, settings readout; taps map through the letterboxing. 1:1: `rgbFrame({ crop, max: 2048 })` with crop = the view's device pixels ÷ the camera picture's size (from the last frame's `block` and `crop`; webcam frames now report both), shown at 1/devicePixelRatio, colour, sharpness number; no metering or drift in 1:1; a stack leaves 1:1.
- Browser test (stand-in): hand wobble → "The picture is shaking…", no path; drift 10× too fast → no path; sky-speed drift → path and box; Caldwell 1 → "over an hour", inset; full screen tap-to-meter 78%; 1:1 readout and sharpness.

## Build 272 · Dec 21 (still App Store version 1.2) — stacking on or off; a series of photos; exposure live during runs

- Asked for: "stacking can be enabled or disabled. when not stacking it should offer to take many photos. Exposure can be overridden."
- Eyepiece camera › Many shots: Stacking On / Off (`st.series`). On: the stack as before. Off: separate full-size photos (`plug.snap()`, same as Take photo): 5, 10, 25, 50 or 100 of them (`st.count`), back to back or 2, 5 or 10 s apart (`st.gap`); the shutter delay counts down first; progress bar, "3 of 25 taken · next in 4 s", settings line, Stop; "About 0:12 for all of them at the current exposure"; drift box and warning use that length ("Keep the whole run under 0:37"). Night-log `eyecam-series`.
- Exposure stays live in both: shutter and ISO sliders and presets are no longer locked during a run; each frame or photo takes what is set when it is asked for. Tap-to-meter is refused during a run (it reads its own frames) with a message pointing at the sliders. Stacking: frames taken at a different exposure × ISO from the first are scaled to its brightness (gamma 2.2) before adding; "s of light" counts each frame's own shutter time.
- Browser test (stand-in plug-in): exposure changed mid-stack: same frames matched as with no change (82 either way; the stand-in's target leaves the picture, hence the set-asides); series of 5, 2 s apart, preset changed after the first: [1/250 ISO 32, then 1/60 ISO 400 ×4]; Stop after 1: "1 photo saved (stopped at 1 of 5)".

## Build 271 · Dec 21 (still App Store version 1.2) — eyepiece camera in Chrome on Android

- Asked for: "will it work with android?", then "yes, let's try to add that android code".
- New `docs/js/webcam.js`: the SkyCam plug-in's calls (open, lenses, setFocus, autoFocus, setExposure, frame, rgbFrame, snap, savePhoto, close) on getUserMedia + `applyConstraints`. W3C Image Capture: exposureTime "is in 100 microsecond units"; focusDistance "usually represents distance in meters". Focus 0–1 maps to metres linearly in dioptres (`posToMetres`/`metresToPos`, `test/webcam.test.mjs`).
- Used when not in the iPhone app, the browser says Android and tracks have `getCapabilities` (`eyecamPlug()` in main.js; the star finder still uses only the native plug-in). `open` refuses, with a plain reason, if the camera doesn't offer manual exposure; manual focus is used where offered, else focus is "fixed" and done with the focuser.
- Back cameras are numbered "Cam 1", "Cam 2" (Chrome can't reliably say which is wide or tele; some phones list only one). Frames are drawn from the video (grey for the live view and metering, colour for stacking); photos are a full-size video frame (JPEG) so the manual settings hold; photos and stacks are downloaded ("Saved to your Downloads").
- Browser test with an Android user agent and a stand-in camera that honours exposure: open at 1/250 s · ISO 50, lens switch by device id, tap-to-meter 1 s → 1/256 s (89%), autofocus and − / +, a 10 s stack of 105 frames downloaded, a photo downloaded. NOT tried on a real Android phone: what each phone's camera allows in Chrome varies.

## Build 270 · Dec 21 (still App Store version 1.2) — tap to meter

- Asked for: "can we tap on an area to determine exposure?"
- Eyepiece camera: tap the live picture; a circle marks the spot (6% of the short side). The app takes the brightest 3×3-averaged level in it (a star counts, a lone hot pixel doesn't) and adjusts until that is 170–228 of 255 (aim 200, about 80%), up to 8 steps, skipping the frame already on its way after each change. Clipped readings step down 3 stops, then 5 if clipped again; otherwise the gamma-2.2 ratio. Settings chosen: lowest ISO with the shutter down to 1/60 s, then ISO up to 400, then the shutter up to 1 s (never more), then ISO to the top. Messages for "bright but not blown out", "too bright even at the shortest shutter" and "too faint to fill (stacking will bring it up)". Not during a stack. Night-log entry `eyecam-meter`.
- Pure JS on the existing `frame` and `setExposure`; no new Swift. `spotPeak`, `nextExposure` in `docs/js/eyestack.js`; `test/eyemeter.test.mjs` (4 tests).
- Browser test, stand-in camera from 1 s · ISO 800: Moon disc → 1/256 s · ISO 32 (73%); faint star → 1.0 s · ISO 1946; brighter star → 1/5 s · ISO 400.

## Build 269 · Dec 21 (still App Store version 1.2) — eyepiece camera, stacking

- Asked for: "cap the exposure times at 1 second, but for the moon and planets … shorter exposures", "align and stack exposures … Maximum of 5 minutes of 1 second exposures. Continuously stacking … a modestly corrected preview … Progress bar and current focus and exposure settings", then "show how edges of the sensor will impinge on the stacked image … anticipate the motion and set the initial framing so that the target drifts across the centre … how long it will take a target to drift across and do 66% of that time."
- Exposure: never over 1 s (`MAX_T`, also for settings saved before), down to the lens's shortest (1/8000 s or so).
- New `docs/js/eyestack.js` (unit-tested, `test/eyestack.test.mjs`, 7 tests): phase correlation (radix-2 FFT, Hann window, sub-pixel peak) on brightness shrunk to 256²; frames compared with an anchor renewed every 8 stacked frames (scores against the first frame fell from 150 to 45 over 55 px of drift; good frames now stay well above blank ones, which scored 10–94); set aside: score under 60 before the drift is known, then under 25 or more than max(20 px, 12%) away from where the straight-line drift puts it ("not matched"), more than 40% of the picture away ("moved too far"), sharpness under 60% of the recent median ("blurred"); a first frame nothing matches is replaced. Bilinear add with a per-pixel count; preview = mean, black at 0.5th percentile, white at 99.95th, gamma 1/1.3, same for all colours; edges fewer than 90% of the frames reached shown at 45%. `driftAcross()` (optics) and `crossTime()` (measured).
- Plug-in (`native/ios/SkyCamPlugin.swift`, not compiled here): `rgbFrame({ crop, max })`: colour preview frames, Y′CbCr → RGB (BT.709), block-averaged to at most `max` px; rejected on close.
- Eyepiece camera › Stack: 10 s, 30 s, 1, 2, 5 min (5 min at most); the live picture becomes the running stack; progress bar; "74 frames stacked · 6 set aside · 0:04 of 0:10"; settings line (lens, focus, exposure, ISO, middle only); "… s of light stacked"; Stop; controls locked while it runs; saved to Photos as PNG; night-log entries.
- Drift: from the optics before anything is measured (true field = apparent ÷ magnification, the part the phone's lens sees across the picture's short side, the crop; sky 15.041″/s × cos dec; target's dec from the catalogue or the planet's position, else the equator) — Skyward 150 + 23 mm, M42: about 7:37 across; then measured from live frames about a second apart (median of 5). "The target crosses the view in about 0:56 (measured from the picture). Best stack: up to 0:37, two-thirds of that" with a "Use 0:37" button; a warning when the chosen length carries the target right out of the view. On the live picture: an arrow for the drift and a dashed box, the part of the picture still in view after the chosen length (the place to put the target).
- Browser test against a stand-in plug-in: shutter slider tops out at 1.0 s, Moon preset 1/250 s; drift 7:37 from the optics, then 0:56 measured; box top-left for a drift right and down; a 10 s stack ran with progress and settings lines and saved to Photos.

## Build 268 · Dec 21 (still App Store version 1.2)

- **The Swift plug-ins' master copies are `native/ios/*.swift`.** `npm run ios:sync` (scripts/patch-native.mjs) copies them over `ios/App/App/`. Build 267 edited only the copy in `ios/App/App/`, and the next sync put the old plug-in back on disk. Fixed: Build 267's SkyCamPlugin.swift is now in `native/ios/` too, with this build's changes. Always edit `native/ios/`, then sync.
- Asked for: "allow the user to take a shot at infinity during daylight or twilight with each camera and store its infinity focus value to come back as the default value at night."
  - Eyepiece camera: a "Find infinity for this lens" card, open and first when the Sun is above −6° (daylight or twilight), folded away at night. "Find infinity now": the camera's own exposure for the moment (`setExposure({ auto: true })`, new), one autofocus scan on the middle, then back to the user's exposure; saved only when the scan settled (`st.inf[lensId] = { pos, kind, at, how }`). "Use the current focus" saves a hand-set value. "Back to infinity" on the focus card.
  - Each night starts each lens at its infinity (or 1.0 when it has none); focus set by hand is kept per lens for the rest of that night only (`st.focus[lensId] = { pos, night }`, noon to noon).
  - The star finder opens the main lens at its saved infinity (`infinityFor(state.eyecam, 'wide')` → `open({ focus })`) instead of 1.0.
  - Plug-in: `open()` with no lens named now always means the main lens, so the star finder never inherits a lens the eyepiece camera left on.
- Browser test against a stand-in plug-in, at noon: 1× infinity 0.810, 5× 0.770; nudged to 0.820, Back to infinity → 0.810; the next night 1× opened at 0.810 (not the 0.815 hand-set the night before); the star finder opened with { focus: 0.81 }. Swift still not compiled here.

## Build 267 · Dec 21 (still App Store version 1.2) — eyepiece camera, stage 1

- Asked for: "take pictures at the eyepiece … manually control focus", then "disable the automatic switching of cameras but perhaps allow manual switching between cameras as well as manual focus that can be overridden with a best guess focus by the camera."
- Optics: afocal photography. The eyepiece sends out parallel light, so a camera focused at infinity, where the eye goes, sees what the eye sees (Wikipedia "Afocal photography"). But Apple's lensPosition doc: "1.0 doesn't represent focus at infinity" (a developer measured about 0.81 on an iPhone 13's main lens, drifting with time), and the telescope was focused for the observer's eye: so focus is something to find, with help.
- SkyCamPlugin.swift (NOT YET COMPILED here: no Xcode in reach; first build in Xcode is the check):
  - `lenses()`: the back lenses (DiscoverySession: ultra-wide, wide, telephoto), each a single physical camera, so iOS never switches lenses by itself; `{ id, kind, name, fieldOfView, manualFocus, current }`.
  - `open({ lens, focus })`: opens that lens (or swaps the session's input to it, `use()`), locks focus at `focus` (default 1.0, as before, for the star finder).
  - `setFocus({ position })`, `autoFocus()`: one scan on the centre (focusMode .autoFocus), polled until it settles (5 s limit), then locked at the lens position it reached: `{ lensPosition, found }`.
  - `frame({ crop })`: centre crop for the magnified view (native pixels when small); also returns lensPosition.
  - `snap()`: processed HEVC (else JPEG) photo at the current manual exposure and locked focus, straight into Photos (add-only).
  - `describe()` adds lens, lensKind, lensPosition, manualFocus, autoFocus.
- New `docs/js/eyecam.js` (screen `eyecam`, parent Observe): lens buttons named by field of view against the main lens (0.5×, 1×, 5×); focus slider 0–1 with −/+ (0.005) kept per lens (`state.eyecam.focus[lensId]`); "Let the camera try"; "Magnify the middle" (crop 0.15) with a sharpness number (mean squared neighbour difference) and "best so far"; exposure presets Moon (1/250 s, lowest ISO), Planet (1/60, ISO 400), Bright star (1/4, ISO 400) and log-scale shutter / ISO sliders within the lens's limits; shutter delay 3 s / 10 s / none; night-log entries. Opened from More › Eyepiece camera and "Take a photo at the eyepiece" on Observe with a target. Closes the camera on leaving; closes the star finder's camera first (they share the plug-in). Web: says it needs the iPhone app.
- Browser test against a stand-in plug-in: lens buttons 0.5× 1× 5×; autofocus 1.000 → 0.820, sharpness 9 → 418; + to 0.825 → 216 "best so far 418"; tele and back kept 1×'s focus; photo saved at 1/250 s ISO 32; camera closed on Back.
- Noticed, not changed: the star finder locks focus at 1.0, which Apple says is not infinity; its pictures may be a little soft. Worth a look with the camera's own autofocus value once tested.

## Build 266 · Dec 21 (still App Store version 1.2)

- Asked for: "start getting the forecast immediately as soon as location is known. Give the user an idea of why there is a delay … if … more than about 3 seconds."
  - Why it is slow: Environment Canada's GeoMet answers one value per request (one layer, one place, one hour): 7 layers × ~13 hours ≈ 91 requests a night, plus up to 4 per hour for the 15 km look-round when the cloud looks broken, 6 at a time.
  - Sooner: with location already allowed, the GPS look starts at once (it waited 2.6 s for the splash even when no prompt would show; `locGranted`). `prefetchNights()` runs at start for the saved place and from `siteMoved()` for a new one: tonight first, then the next two nights in the background (each starts when the one before finishes), so the night switch has them ready. A second caller of a night that is still loading now hears when it arrives (`rec.waiters`).
  - Telling why: `hourlyForecast(…, { onProgress })` counts finished requests against a total that includes the most the look-round can add (so it never grows). For 3 s the busy chip says "Getting the forecast…"; after that "Getting the forecast · 49 of 143 readings" with the line "Environment Canada sends its forecast one reading at a time: cloud, steady air, clear air, temperature, dew and wind for every hour of the night, so a whole night takes a while." With no answer at all: "· no answer yet" and "Environment Canada hasn't answered yet. A weak signal slows this down; the app keeps waiting …" (Open-Meteo wording for spots outside Canada's models). Updated in place (`fcProgress`, `data-fcwait` / `data-fcwhy`) without redrawing the screen.
- Browser test with GeoMet stubbed at 150 ms a request: first request 0.3 s after load; "49 of 143" at 4 s, "103 of 143" at 8 s; then the next two nights fetched in the background (432 requests in all), and tapping Wed showed its 13 hours at once. With GeoMet never answering: "no answer yet" and the weak-signal line at 4 s.

## Build 265 · Dec 18 (still App Store version 1.2)

- Asked for: save the small, steady compass-vs-sky difference ("a trend table that slowly corrects the sensors"), without strong errors skewing it. New `docs/js/compasslearn.js` (rules, unit-tested in `test/compasslearn.test.mjs`): per telescope and phone position (`learnKey`: profile | mounting or 'hand'), `state.compassLearn[key] = { off, nights, hist, pend, open }`.
  - Samples: each alignment star the app accepts (`learnFromAlign` in `addAlignStar`), err = true azimuth − (raw compass + hand-set correction). Skipped: forced through ("It is — use it"), no compass, telescope above 70°, sensors started under 10 s ago. Every sample, taken or not, goes in the night log (`compass-sample`).
  - A night's value is the median of its samples; folded at the next start (`foldLearnedNights`) or the next night's first sample. First night sets it; later nights move it ⅓ of the way, at most 3°; a night more than 25° away is set aside unless the next one agrees within 10° (then both replace it). `compass-learn` entries in the night log.
  - Used everywhere the compass gives direction (`compassExtra()` = hand-set + learned); a compass-mode sync that sets the hand-set value now leaves the learned part out.
  - Setup › Phone mount and sensors: "Learned from your alignments: −7.9° from 1 night (they agree to ±…)", a note when last night was set aside, Reset (tap twice).
- Browser test, compass made 8° wrong: aligning on Saturn stored −7.9°; at the next night's start it became the learned value, and "Align on this" then put Saturn 0° off (before: the compass said SW, after: SSW, Saturn's true direction).

## Build 264 · Dec 18 (App Store version 1.2)

- 1.1 (uploaded as build 263: Xcode numbers the upload itself) passed review and went live Dec 18, 1:03 AM. Build numbers from here: ≥264, and above whatever Xcode last uploaded.
- Asked for: plain "Skyward 150" ("Visual" only where it needs telling apart). Built-in name `sw150c` → 'Skyward 150'; About text; saved copies, log and test-history entries named "Skyward 150 Compact" or "Skyward 150 Visual" take the new name. `shortScope()`: the header and the log drop "Skyward " except when only a number would be left ("Skyward 150").
- Asked for: "one night at a time in the weather forecast … at least three nights". Start screen forecast card: a Tonight | Sat | Sun switch (`fcNight`, `fcNightT`, `fcNights`); the head reads "Tonight" / "Tomorrow night" / "Sunday night", the hour tiles, chips and the forecast in detail follow the chosen night; tonight's sentence shows on Tonight only. Nights count from tonight's sunset (an early test counted from midnight and gave the same night twice before noon). Three nights: Environment Canada's RDPS reaches about 3½ days, so a fourth would be cut off. Browser test with Open-Meteo stubbed, at 10:40 AM, 9 PM and 1 AM: each tab asks for its own night's hours (UTC 23:00→11:00), Moon 68/78/86%.
- Asked for: the target "is hard to see … more emphasis", and "a series of flashing arrows prompting the user to move, the angle". `drawReticle`: chevrons from the scope's cross to the target (or to the edge arrow), 46 px apart, a wave of light running toward the target (~1.1 s end to end); the target ring heavier with gunsight ticks and a breathing halo; the label outlined in black. None within ~70 px of the target. Still with Reduce Motion (`REDUCE_MOTION`).
- To do with 1.2: retake the six App Store screenshots (they still show "Scope: 150 Compact"), the start screen first (asked for).

## Build 262 · Dec 17

- App Store version 1.1 (`MARKETING_VERSION` 1.0 → 1.1). Uploading build 261 as 1.0 failed: "Invalid Pre-Release Train. The train version '1.0' is closed" and "must contain a higher version than that of the previously approved version [1.0]" — Apple approved 1.0 (build 252). 1.1 carries Builds 253–261 (UI review, route preview, 150 Visual, alignment fixes, Pleiades/Trapezium, picker width, night logs).
- Xcode warning on upload, for later: built with the iOS 26.5 SDK; from April 2027 uploads need the iOS 27 SDK (Xcode 27).

## Build 261 · Dec 16

- Asked for: "a daily log from noon to noon". New `docs/js/nightlog.js`: entries grouped by night (`nightOf`: the local date of the noon that starts it), kept in localStorage under `ten-push-nightlog-v1`, separate from the settings; last 7 nights, at most 2500 entries a night; numbers rounded to 0.1; written 2 s after the last entry and on pagehide / hidden. Never throws into the app.
- Recorded (main.js): `app-open` (build, web or iPhone app, scope, eyepiece, phone position, mode, site rounded to 0.1°); `screen` changes; every toast as `msg`; `phone-pos` changes; `app-hidden` / `app-shown`; `snapshot` every minute while visible and at once when sensors, target or alignment change (alt, app azimuth, compass azimuth, compass source, alignment, target, screen); `align-try` (object position, phone height and compass azimuth, star n of N, forced, from which screen), `align-no` (the "Is that …?" message), `align-ok` (fit in arcmin); `what-list` (the Align-on-this list as shown, with positions and distances; logged when it changes) and `what-go`; `sync-try`; `bg-align-try` and `beginner` (step and what it said); `error` (window errors and unhandled rejections).
- More › Your records › **Night logs**: one row per night ("Wed, Dec 16 – Thu, Dec 17 · 342 entries · 7:02 PM to 11:19 PM"), **Share** sends `ten-push-night-YYYY-MM-DD.txt` (share sheet with the file; else text share, clipboard, or a text box), **Delete all** (tap twice). Header: build, app or web, user agent, current setup.
- privacy.html: night logs added to "What stays on your phone".
- Browser test: simulated session (sensors on, Observe a minute, Align on this → Saturn) exported as 23 lines with the open, snapshots, list, tap, align-try/ok and message. `nightOf` checked across noon and midnight (TZ Toronto).

## Build 260 · Dec 16

- Reported: the phone-position pictures were "super super wide like you couldn't read them" (earlier in the evening; not every time). Reproduced on the start screen: "Change" on the phone-position tile switches `.lpair` to one `1fr` column, a plain `1fr` grows to its content, and the seven-card swipe row made the row 1022 px and each card 840 px on a 390 px phone. Fix: `.lpair` columns `minmax(0, 1fr)`, `min-width: 0` on `.lpair > *`, `.mntrow`, `.mr-pick`, and `max-width: 100%` on `.mntcar`. After: carousel 332 px, card 272 px; beginner, Observe and Align pickers 269–284 px.
- The "Chosen" tag sat over the "points here" label (screenshot); it now sits above the pictures, centred.
- Asked for: "Align on this" (and "Align") greyed out on Observe while the phone-position picker is open; back on with Done. Browser test: on → grey (open) → grey (after a pick) → on (Done).

## Build 259 · Dec 16

- Asked for: "Can messier objects like the Pleiades also work as alignment targets?" Two deep-sky objects with a sharp point to centre are now alignment targets (`ALIGN_EXTRA`), after dark only (Sun below −6°):
  - **Pleiades (Alcyone)** — `st:Alcyone` (mag 2.8, used to be listed only as "Alcyone"; now also on the Align page, which needed mag < 2.6). "Centre Alcyone, the brightest star of the Pleiades, not the middle of the cluster." The cluster (~1.8°) fills the 23 mm field on the 150, so its middle is not a sharp point.
  - **Orion Nebula (Trapezium)** — `dso:NGC 1976`, whose catalogue position (RA 83.8187°, Dec −5.3897°) is θ¹ Ori C. "Centre the Trapezium, the tight group of four stars in the heart of the Orion Nebula."
  - Fuzzy objects (M31, M13 …) left out on purpose: their middles are hard to judge by eye.
  - Shown with these names and hints in "Align on this" (same small lead as planets in the ranking), on the Align page, its "Choose any star yourself" list, the confirm button, and the "It's …: align on it" offer.
- The Align page called the Moon "a bright planet, steady"; now "The Moon — centre the middle of it, or a small crater near the middle" (`assist.js` `recogniseWords`).
- Browser tests, Dec 16 10:30 PM Guelph, camera-forward: "Align on this" on the Trapezium → "Orion Nebula (Trapezium) · 0° off · most likely"; on Alcyone → "Pleiades (Alcyone) · most likely"; picking either from the list and confirming → aligned (step 2 of 2); Moon suggested while on the Trapezium → "It's Orion Nebula (Trapezium): align on it" → aligned.

## Build 258 · Dec 16

- "Align on this" before alignment (compass only), asked for: "put the top five possible alignment candidates with the most likely at the top. I don't want you to completely ignore the Compass data because I think it's actually reasonably good."
  - `pointedCandidates`, not aligned: no compass cut-off (was ±35–45°, with Build 256's planets-always-first override). Everything bright at the scope's height (±4°) is ranked by `dAlt·3 + dAz·cos(alt)` (height from gravity is the reliable part), Moon/planets −4, magnitude ×0.3 as a tie-break; only things more than 100° round the sky are dropped. Top five shown.
  - The exact compass reading is used unless the person taps a direction (the highlighted direction button is the compass rounded to 45°).
  - Each row says how far it is from where the compass puts the scope ("· 3° off"); the first is labelled "most likely". Still nothing is picked until the person taps one (Build 256).
- Browser tests, Dec 16 7:34 PM Guelph, camera-forward, scope on Saturn / Moon / Capella / Deneb: compass exact or 20° off → the right one first every time; compass 125° off → the right one still listed (3rd–5th).

## Build 257 · Dec 16

- Reported (camera-forward, compass good to a couple of degrees, no alignment yet): Saturn centred, the alignment took Capella; the Moon wouldn't align either. Reproduced on the Align page: its main button names the app's suggested star ("Capella is centred: align"), and the only check was height (Saturn 47°, Capella 44°), so it was accepted without a question. Camera-forward itself is not the cause: the same test with the phone on top behaves the same, and "Align on this" offered Saturn correctly with a good compass.
- `alignCands`: the Moon is offered after dark too (left out since before Build 236, no reason recorded). It is now the first suggestion when up (brightest).
- `addAlignStar`, before the first star: if the compass puts the scope more than 50° from the star, ask ("The compass says the telescope faces S, but Capella is in the ENE").
- On either "Is that …?" question, the Moon or a planet at the scope's height (and in the compass's direction, if any) is offered with one tap: "It's Saturn: align on it".
- Browser tests, Dec 16 7:34 PM Guelph, camera-forward: old build, Saturn centred + "Capella is centred" → accepted silently. New: Moon suggested + Saturn centred → "Is that the Moon? … Saturn is about where it points" → one tap aligns on Saturn; Capella suggested + Saturn centred → compass question + Saturn offered; Moon centred → accepted.

## Build 256 · Dec 16

- "Align on this" no longer swaps in a different star. Reported: Saturn centred, the panel offered Capella. Cause: before alignment the panel took its facing direction from the compass (often wrong near a telescope), dropped everything outside ±35° of it, and pre-selected the top match, so the main button read "<other star> is centred: align". The altitude check can't catch it when the two are at the same height (Dec 16, 7:34 PM Guelph: Saturn 47° S, Capella 44° ENE, Deneb 46° WNW, Moon 41° SSW).
- Now: (1) nothing is pre-selected unless the app is aligned or the person tapped a direction themselves; (2) before alignment, the Moon and planets at the right height are always listed, first, whatever the compass says.
- Browser test with the compass 125° off: old build listed Deneb and Polaris (no Saturn) with "Deneb is centred: align"; new build lists Saturn first (and the Moon first when on the Moon), button "Tap the one you see".

## Build 255 · Dec 16

- The Skyward 150 Compact is now called the Skyward 150 Visual in the app: built-in scope name, About text. On load, a saved copy still named "Skyward 150 Compact" and log/test-history entries with that scope name take the new name; a name someone typed themselves is left alone. The profile key stays `sw150c` so saved data keeps working. Browser test: an old save shows "Scope: 150 Visual".

## Build 254 · Dec 16

- Route preview no longer jumps between stops. Stops differ in height (2–3 lines of text, one or two eyepiece views), so the map and the Back/Pause/Next buttons moved with every stop. On opening, `renderRoute` lays out every stop once (`routeCard(true)` skips drawing) and fixes `#rt-card` and `#rt-views` at the tallest height. Browser test: map, views and buttons at the same position for every stop.

## Build 253 · Dec 16

(250–252 were Xcode's automatic numbers for repeat uploads of 249; 252 is the build in App Review for 1.0.)

UI review (asked for: "UI assessments and recommendations"). Nine screens captured at iPhone 13 size and measured: tap targets against Apple's 44 × 44 pt, text against the iOS 11 pt minimum, and text contrast (all passed 4.5:1 / 3:1 except one invisible element). Changes:
- **"Not aligned" said once.** A compass guess no longer draws the "Rough position: not aligned yet" banner across the chart or the "Not aligned yet" label under the cross (both hid stars). The status line with its Align button, the top-bar pill and "(guess)" on the turn chip remain; the cross stays dashed. Other chart banners (no compass reading) are unchanged.
- **Start screen:** the Home Screen card (web app only) is a one-line `<details>` that opens for the steps, so the "What are we up to?" tiles show on the first screen.
- **Tap targets to 44 px:** top-bar icon buttons (38 → 44 wide), segmented buttons (40 → 44), highlight "About …" links, "Tonight in detail" and other `details.more` rows, the Privacy policy link. Check boxes already sit in full-width tappable rows. The star labels on the beginner sky picture stay small; the buttons under the picture do the same job.
- **Text:** "Scope:" 10.5 → 12 px.
- Reviewed and left: the beginner "Let's find …" button is sticky in the page flow, so nothing is hidden behind it once scrolled.

## Build 249 · Dec 15

(248 was skipped: App Store Connect already has a second upload of 247 numbered 248.)

- **Saved data follows the move to push.tentelescopes.com.** The forwarding page on the old address (`TenTelescopes/tentelescopes.github.io/404.html`, same browser site as the old app) reads the old `skyward-pushto-v1` save and sends it once as `#move=<base64url backup>` to the new address; `MOVED_IN` near the top of main.js takes it in only when nothing is saved there yet, clears the link, and says so in a toast. The forwarding page sets `ten-push-moved` so it hands over only once. Saves over about 300 KB get a "Save a backup file" page instead (restore in More › Back up or restore).
- Browser-tested with two local sites standing in for the old and new addresses: fresh move, already-has-data (kept), and a 4,000-entry log (backup page). Not yet tried on an iPhone Home Screen web app, which keeps its own storage apart from Safari.

## Dec 15 (no build): repo renamed

- GitHub repo renamed **skyward-pushto → ten-push** (github.com/TenTelescopes/ten-push). The custom domain moved with it, so https://push.tentelescopes.com is unchanged.
- The old address is kept alive by a new user-site repo, **TenTelescopes/tentelescopes.github.io**, whose `404.html` sends tentelescopes.github.io/skyward-pushto/... to the same page on push.tentelescopes.com (anything else to www.tentelescopes.com). Tested with /skyward-pushto/privacy.html after the rename.
- Mac remote updated: `git remote set-url origin https://github.com/TenTelescopes/ten-push.git`. The local folder is still `~/Documents/GitHub/skyward-pushto`.
- App Store Connect already has 1.0 (248) from a second upload; the next build number is **249**.

## Build 247 · Dec 15

- **Icon balance** (asked for: the Ten logo looked too far right of "Push"): the logo moved 40 px left on the 1024 canvas, so the circle and "en" sit over "Push" and the thin left spike of the T sticks out to the left (optical, not geometric, centring). Same change in the launch picture and the red web-app icons.

## Build 246 · Dec 15

- **New web address: https://push.tentelescopes.com** (GitHub Pages custom domain, `docs/CNAME`; DNS is a CNAME `push` → `tentelescopes.github.io` at Njalla; HTTPS enforced). The old https://tentelescopes.github.io/skyward-pushto/ forwards there, keeping the path, as long as this repo keeps its name. The weekly highlights are fetched from the new address; the README, uninstall help, APPSTORE-BRIEF and APP_STORE.md use it too.
- Web-app saved settings belong to the old origin, so people opening the new address start fresh. The iPhone app is unaffected.
- Before renaming the repo: put a forwarding page at tentelescopes.github.io/skyward-pushto/ (a `tentelescopes.github.io` user-site repo with a `skyward-pushto/` folder), or the old address 404s.

## Build 245 · Dec 15

- **New icon** (asked for: "just the ten logo with the word Push"): the Ten mark in white with "Push" (Inter Bold, gold #FFD680) below, on the same night-blue gradient. `native/ios/AppIcon-1024.png` (copied into AppIcon.appiconset by patch-native) and the launch picture `native/ios/splash-2732.png` (same layout, centred).
- Web app icons (`icons/icon-192/512.png`, `apple-touch-icon.png`): the same layout in red on near-black, as before.

## Build 244 · Dec 15

- **The rest of the visible old name** changed to Ten Push: the Home Screen card, backup messages, race-code and result titles, the remove-app hint, the iPhone camera and Photos permission messages (SkyCamPlugin, which point to Settings › Ten Push), the GitHub issue template, and export file names (`ten-push-backup-…`, `ten-push-observing-log.csv`, `ten-push-sensor-tests.*`).
- **Kept on purpose (internal, never shown):** the storage key `skyward-pushto-v1`, the backup id `skyward-pushto` (renaming either would wipe saved settings or reject older backups), the service-worker cache name, the bundle ID `com.tentelescopes.skyward` and the App Store SKU (neither can change). The repo name and web address change in the planned move to push.tentelescopes.com.

## Build 243 · Dec 15

- **In-app name is now Ten Push** (the App Store name stays Ten Telescopes Push). Start screen heading "Ten Push", splash, welcome text, the Location Services hint (iOS lists the app as "Ten Push"), backup file title, photo captions, credits line, camtest page, README title (with "Formerly Skyward Push-To").
- The telescopes keep the Skyward name; the app is described as made for them.
- Next (planned): move the web app to its own address (push.tentelescopes.com) so a repo rename can't break it, then rename the repo. Not done yet.

## Build 242 · Dec 15

- **Renamed** for the App Store, because another developer's "Skyward: Star Map & Night Sky" is already listed. Store name: **Ten Telescopes Push**. Home Screen name: **Ten Push** (`CFBundleDisplayName`, Capacitor `appName`, the web app's `short_name` and `apple-mobile-web-app-title`). Page titles and the privacy policy use the new name. The icon artwork still says "Skyward Push-To" (Bryan's choice), and the in-app headings are unchanged for now.
- `notes/APP_STORE.md`: new name in the listing text and review notes; screenshot sizes explained.
- `media/appstore/6.3-inch/`: the six App Store screenshots at 1206 × 2622, the size App Store Connect's required iPhone slot takes.

## Build 241 · Dec 14

- **Sky intro, page 2** corrected. It said "A telescope sees a round patch of sky… about 64° across", which mixed up the Observe chart with the eyepiece view. Now titled "Where the telescope points": the round view is a map of the sky around the spot the tube points at, much wider than the eyepiece, which shows only a degree or two around the cross. The made-up "64°" is gone from the phone-only version and from the drawing too.
- **App Store screenshots** retaken without the build label and privacy link. The sixth is now Observe in red night mode (M45, zoomed to 13° with the 23 mm eyepiece circle), replacing the intro page. The beginner sky faces south-west so no labels overlap.
- Browser-checked only.

## Build 240 · Dec 14

- Privacy policy contact section now lists admin@tentelescopes.com (Bryan approved), with tentelescopes.com and the Discord. App Review guideline 1.2 asks for published contact details alongside user content.
- Outdoor test, step 2: the Dec 11 wrong compass reading happened once and hasn't come back; the check stays.

## Build 239 · Dec 14

App Store preparation. Full listing, privacy answers, review notes and outdoor test: `notes/APP_STORE.md`.

- **Privacy policy** `docs/privacy.html` (effective Dec 14, 2026), linked from the welcome screen, the start screen and the More tab. Lists every service the app talks to and what it sends. Cached by the service worker.
- **Location permission wording** reworded in `scripts/patch-native.mjs` (new `set()` replaces existing strings) and `ios/App/App/Info.plist`. The "Always" key stays: the location plug-in needs it or upload fails with ITMS-90683.
- **Privacy manifest** `ios/App/App/PrivacyInfo.xcprivacy`, added to the App target's Resources. No tracking. Declares UserDefaults (CA92.1) for @capacitor/preferences, which ships no manifest of its own.
- **Leaderboard safeguards** (App Review guideline 1.2):
  - `docs/js/ugc.js`: offensive-name filter (`offensive`, `safeName`). Names and site names that fail are refused when typed and before submitting; offensive names already on the board show as "Player".
  - Each row has a ⋯ menu: "Report this score" (hides it here and posts a `style: 'report'` row to SkywardScores) and "Hide everything from this player on this phone".
  - Report rows never show on the board. How to act on reports: `notes/APP_STORE.md`.
- **App Store screenshots** at 6.9-inch (1320 × 2868) in `media/appstore/`, Toronto test location.
- Browser-checked only. Not yet tried on a phone or through App Review.

## Build 238 · Dec 13

- Telescope journey icon redrawn in Skyward proportions (the tube was too large for the mount):
  - The tube is 0.72 of its old length, pivoting on the altitude bearing, with the same line width on screen.
  - A rocker box was added: a side panel on a base board, with the bearing on the panel.
  - The tripod is wider and taller, with feet, and the back leg is fainter.
- Browser-checked only.

## Build 237 · Dec 13

- **Phone-position tile on the start screen** keeps its label once chosen: "Phone on the telescope" over "Flat on top" (or "No telescope: held like a camera"). Before, the label was hidden and only "Flat on top" showed.
- **"Put Skyward on your Home Screen" card** on the start screen (`a2hsHTML`, `wireA2hs`), shown only in a browser tab on a phone. Not in the App Store app, not when opened from the Home Screen, not on a computer.
  - Steps per platform (checked Dec 2026):
    - iOS 26 Safari (from `Version/26`, since the iOS number in the user agent is frozen at 18_6): ••• › Share › Add to Home Screen › leave Open as Web App on › Add.
    - Earlier Safari: Share › Add to Home Screen › Add.
    - Chrome or other iOS browsers: Share › Add to Home Screen.
    - Android Chrome: ⋮ › Add to home screen › Install. When Chrome offers `beforeinstallprompt`, there's a one-tap Install button.
  - **Reminder rule:** it shows on every start while in a browser. "Not now" hides it until the next start, "I've already added it" stops it (`state.a2hsDone`), and `appinstalled` or a start from the Home Screen (`IS_STANDALONE`) marks it installed.
  - On iPhone the Home Screen copy has its own storage, so Safari can't learn it was installed. A browser has no other reliable way to tell.
- Rebased on "Highlights for 2026-12-13".
- Browser-checked with iOS 26, iOS 18, Chrome for iOS, Android and desktop user agents, and a standalone start. Real phones are untested.

## Build 236 · Dec 12

- Star alignment only offers what can really be seen at the time (`alignCands`).
  - **Daylight** (Sun above −1°): the Moon, and Venus when magnitude −3.5 or brighter. Stars and the other planets are invisible by day; before this it picked Venus and then Jupiter at 10 am.
  - **Twilight** (to −6°): planets and stars of magnitude 0.5 or brighter.
  - **Dark:** brighter than 2.6, as before.
  - **While the Sun is above −6°:** nothing within 20° of it.
- When nothing (or not enough) qualifies in daylight, the page says so: stars and most planets can't be seen until dusk, so line up the red-dot finder now and align once it's dark.
- The Moon is labelled "the Moon", not "a planet".
- Browser-checked: 10 am Venus then the daylight note; 5 pm Vega and Capella; 8:30 pm Capella and Vega.

## Build 235 · Dec 12 — first-run audit fixes

- **No telescope: phone-only, camera forward** (the hold `ob-no` already sets).
  - Welcome option: "Explore the sky with just your phone: hold it up like a camera…".
  - "You're set" adds "How to hold it: like a camera, back camera toward the sky. That's how other star apps work too."
  - Sky intro: the ⊕ follows the back camera. Step 2 becomes "Hold it up like a camera" (a round window on the sky behind the phone, the same idea as other star apps).
  - Tour page: the lead says "No telescope needed…", and a new "Exploring with just your phone" list (hold like a camera, figure 8, Find and follow the arrow, look up past the phone) sits above the telescope steps, which move under "With a telescope".
- **Red-dot finder.** Once lined up in the last 7 days (`bgRdfFresh`), the beginner home shows "✓ Red-dot finder lined up: Today, on something far away" with a "Line it up again" link instead of "Do it now", and the success screen no longer offers it.
- **Stage chips.** The ✓ comes from `state.bgProg` (really done), not from coming before the current stage. The finder lesson no longer shows "✓ Ready ✓ Find it" on a first run.
- **Back.** On the "I'm new" path, the first intro screen's Back returns to the welcome screen (`startOnboard`), with `state.beginner` cleared.
- **Top bar.** The second line wraps between items, never inside one ("✓ Turn › ✓ Look › Point" stays on one line, and the practice time moves under it if needed).
- Browser-checked only (audit re-run: new-with-telescope and no-telescope paths).

## Build 234 · Dec 12 — first run splits new vs. experienced

- **Welcome screen.**
  - The top card is now "I'm new to telescopes": see how the app shows the sky, line up your red-dot finder, then go step by step to your first find. Skip any part.
  - Under "Or set up straight away": "I have a telescope and know the basics" (set-up only, no lessons; was "Yes, I have one") and "No telescope yet".
- **"I'm new" path** (`endOnboard(true, 'newbie')`):
  - It runs the sky intro (permissions if needed, the window view, the zoom into the round view). Its last button reads "Next: the red-dot finder".
  - Then a new beginner step, `rdfintro`: "First, line up the red-dot finder", with the finder drawing, why it matters and daylight or night advice.
  - Its buttons are "Show me how" (the solo red-dot finder lesson, whose Back returns here via `bg.fromIntro`), "It's already lined up" and "Do it later". The last two go to the beginner home.
- **Sky intro trigger.** It shows automatically only from the start screen's "See how it works", not when beginner mode opens the live demo ("Show me how it looks").
- Browser-checked only (fresh install, daylight; experienced path → "Which telescope?").

## Build 233 · Dec 12 — sky intro ("two pictures of the sky")

- The first time someone opens "How this app works", a short intro runs before the tour page (`renderSkyIntro`, state `si`, flag `state.skyIntro`).
  1. **Two quick things first.** Shown only if motion sensors aren't started or the location isn't known (and "don't ask again" wasn't chosen).
     - "Turn on" for motion and compass (`warmSensors`, from the tap so iOS can ask).
     - "Use my location" (`getGPS`, waits up to 42 s), or type latitude and longitude in.
     - "Next (I can do these later)" never blocks.
  2. **The sky around you.** The rectangular window view (200° across, 1.7 px per degree both ways), with real stars to magnitude 3.6 and the beginner targets named.
     - It faces the phone's compass heading, with ⊕ where the top edge points, live at 4 times a second.
     - The time is now if dark, else tonight's first practice time.
  3. **Through the telescope's eyes.** A circle opens on the ⊕ and zooms in (2.2 s, eased; none with Reduce Motion) until it fills the picture as the round aiming view, labelled "about 64° across".
     - The text: a telescope sees a round patch, so the aiming view is a round window centred on where it points, and the sky slides past as you push.
     - "Try it live" goes to the existing tour page with the live round chart. "Show the zoom again" replays.
- "Skip the intro" on step 2. The tour page gets a "Replay the two-pictures intro" link once it has been seen.
- Rebased onto "Highlights for 2026-12-12".
- Browser-checked only (night and day, with and without permissions).

## Build 232 · Dec 11

- The fist ladder's star now sits on the dashed line of sight, past the fist.
  - Measured from the art: in frame k the line starts at the eye (`FIST_EYE`, x ≈ 104–113 on the horizon) and rises (k + 1) × 10°.
  - `fistStarAt(k)` puts the star on that line at about 1.5× the eye-to-fist distance, kept inside the picture. The name goes beside the star (to the left near the right edge).
- Wording: "That's 3 fists up from the horizon. Look just over the top of your last fist: Capella will be along that line."
- Browser-checked only, with all 8 positions drawn over the art.

## Build 231 · Dec 11

- Fists are now counted in whole fists (`bgFistCount` = round(alt / 10), 1 to 8), because each frame of the art is one fist higher.
  - The fist ladder, its heading and the other beginner steps' wording ("about 3 fists up") all use the same number.
  - The half-fist step is gone. Example: Capella at 26° = 3 fists, three frames, and the star shows at about the top of the last fist.
- Browser-checked only.

## Build 230 · Dec 11

- **Fist ladder art swapped for Bryan's corrected animation** (`media/art/fist-count-reference.gif`).
  - The kid's eye is on the horizon, each fist sits one fist higher on a curve around the eye, and a dashed line of sight skims the top of the fist.
  - `media/art/fist-extract.py` now makes three masks per frame at 480 px: outline (`lN`), gold fist (`fN`) and a dim layer (`dN`: horizon, tree line, the art's own ghost fists, sight line). Alpha is in 16 steps, 204 KB in all.
  - The app no longer draws its own ghosts.
  - Crop: from just above the head, or room for the star over the top fist, down to the shoulders.
  - The old reference GIF (`fist-raising-reference.gif`) is left in `media/art`; it can be deleted.
- Browser-checked only.

## Build 229 · Dec 11

- "Wake up the compass" tip: a negative `webkitCompassAccuracy` no longer shows "The compass needs this now" or the outline.
  - On Bryan's iPhone it stayed negative even after a figure 8, so the line never went away.
  - Negative now means "not known": the tip shows without a reading line. Only a real ±N° shows "looks good" or "unsure".
- Browser-checked with simulated accuracy −1, 5 and 25.

## Build 228 · Dec 11

- **Fist ladder art, from Bryan's animation** (`media/art/fist-raising-reference.gif`, 8 frames: a kid in a hoodie raising a fist one position per frame, with ghost fists left behind).
  - Each frame is split by `media/art/fist-extract.py` into an outline mask (`docs/img/fist/lN.png`) and a fist mask (`fN.png`). Stars and the GIF's own ghost fists are dropped; 168 KB in all.
  - The masks are coloured by the theme (outline `--dim`, fist `--hi`), so the art follows day and night colours.
  - Ghost fists are the earlier frames' fist masks at 35%, and frame p shows the fist at position p.
  - New frames cross-fade in over 0.35 s (none with Reduce Motion).
  - The picture is cropped from just above the head (or above the top fist for high targets) down to a little below the horizon.
  - The star sits over the top fist, with its name.
- The SVG figure from Builds 226–227 is removed. The 16 PNGs are added to `sw.js` for offline use.
- Browser-checked in day colours only; night colours not checked.

## Build 227 · Dec 11

- **Fist ladder figure, third try** (the arm was far too long, with no elbow).
  - The arm is now about three head-lengths (R = 100 from the eye), and the fist is scaled to match (0.66×, so its height ≈ R·tan 10°).
  - The upper arm and forearm meet at a slight bend with an elbow bump, the wrist is narrower, and there's a T-shirt sleeve at the shoulder.
  - Filled shapes sit on a solid `--bg` backing, because the day theme's `--panel` is 78% opaque and lines showed through.
  - The star's name is now above the star, so it no longer runs off the right edge.
- Browser-checked only.

## Build 226 · Dec 11

- **Beginner steps, slimmer top.** Back, the four stages and the sub-steps (Turn › Look › Point) now share one slim bar (`.bgbar`) that stays at the top while the page scrolls.
  - Back is ‹ and Home is a house icon.
  - The stage names are shortened to Ready, Find it, Scope and Push, and the practice time ("Practice for 5:53 PM") sits on the bar's second line.
  - The "You're facing" banner is smaller, and the Sun warning on the Look step uses the compact style.
  - "Got it" isn't pinned over the fist picture while counting.
- **Fist ladder redrawn.**
  - A person in profile, eye on the horizon line, with a tapered arm from the shoulder and a closed fist (curled fingers and thumb).
  - Each tap swings the arm up one fist over 0.6 s (`bgFistSwing`, none with Reduce Motion), and a faint ghost fist stays at each earlier place.
  - The last half fist moves up half a fist, and the star appears just above the top fist.
  - Button wording: "My fist is on the horizon", "Fist 2 is on top", "Moved it up half a fist".
- **Telescope journey icon.** Solid tapered tripod legs with feet, a tripod head, and a fainter back leg for depth. The altitude bearing is filled, so the tube lines no longer show through it.
- Browser-checked only.

## Build 225 · Dec 11 — navigation audit

Every screen was checked in both modes for a way back, a way forward and a way home.

- **Beginner mode**
  - Every step except the beginner home now starts with a row with "‹ Back" and "⌂ Beginner home". Before, the only way home mid-flow was tapping Back up to eight times, or leaving beginner mode.
  - The top Back does what the step's own Back does. The four end screens without one now have one: Yay → Point, Aligned → Centre, Seen → Look, Ready for tonight → Phone on the telescope.
  - The four stage chips (Get ready, Find it, The telescope, Push to it) are now buttons that start that stage, through the same `bgJump` the home journey uses. The current stage stays a plain label.
- **Normal mode**
  - All nine More screens return to More, the two overlays (sky check, backup) close, and the house button is visible on every tab and opens the start screen. All of that already worked.
  - The guided-flow bar gets a "‹" to step back. It used to sit under the step's own overlay (sky and seeing checks), so Skip and ✕ couldn't be tapped. It now stays above it (`body.flowing`), and overlays start below it.
- Test-only hooks `window.bgSet` and `window.bgStep` exist only with `?sim`.
- Browser-checked only.

## Build 224 · Dec 11

- Beginner "Look" step (after turning to face the target): the plain "About 2½ fists up" card is now a fist ladder you can tap (`bgFistCard`, `bgFistSVG`).
  - It's a side view of you with your arm out, and dotted outlines show where the fists go.
  - "My fist is on the horizon", then "Fist 2", "Fist 3 (half)" each stack one fist, and a half fist is drawn half size.
  - At the right count, the star appears just past the fists with its name, plus the on-target sound. "Count again" resets it.
- It needs no sensors, so it works the same in daylight. It's used for targets 8° to 75° up; outside that the plain card stays.
- Browser-checked only (Capella at 26°: 3 taps, 2½ fists).

## Build 223 · Dec 11

- New "Wake up the compass" tip (`fig8HTML`, `fig8Tick`): a small looping drawing of a phone sweeping a figure 8 around a head (a still picture with Reduce Motion), and the words "Hold the phone out and sweep it in a big, slow figure 8 around your head, two or three times."
- It shows on the beginner home under the sky picture, on the "Turn to face" step, and on the first alignment star in Observe.
- When the iPhone reports its compass accuracy, a line under it says "Compass looks good (±N°)" or "Compass is unsure (±N°): try the figure 8", and the card is outlined when it's worse than ±15°.
- Theme colours only, so it turns red in night mode.
- Browser-checked only (the accuracy reading was simulated).

## Build 222 · Dec 11

- Beginner home sky picture: the ⊕ now always follows the phone's top edge. Past about 50° of tilt it used to switch to the camera direction, which sent it below the horizon whenever the top edge was raised above about 45° (reported on a phone). Near straight up (above 70°) the picture keeps its last facing, since the top edge's compass direction means nothing there.
- Hint now says "The ⊕ is where the top edge of your phone points".
- Browser-checked only (sim: top edge at 5–85° facing west, ⊕ climbs steadily, stays facing west).
- Xcode Cloud: added `ios/App/ci_scripts/ci_post_clone.sh` (installs Node with Homebrew, `npm ci`, `npm run ios:sync`). Every Xcode Cloud build had failed because node_modules (where CapApp-SPM finds Capacitor) and ios/App/App/public are not in the repo. The same steps were checked on a fresh clone on Linux; not yet run on Xcode Cloud itself.

## Build 221 · Dec 11

- Daylight "Put your phone on the telescope" no longer traps you. It used to assume the far-off thing was 2° up, so a phone reading 38° (a tall tree nearby) was refused with no way on. In daylight the phone's own reading now stands in for the height, and only the way the phone lies in the holder is checked.
- After a tap that doesn't match, a "Go on anyway" button appears.
- Browser-checked only (sim: 38° in holder passes; camera-forward at 80° is caught and offers the other mounting).

## Build 220 (Dec 11): the widest eyepiece is the 23 mm
- Bryan: "Typically 23 mm for us" (the finder walkthrough's step 1 said "for example 25 mm" when no telescope is set
  up). Now "(on a Skyward, the 23 mm)", in the step text, its drawing and the finder-steps list. With a telescope set
  up, the app still names that telescope's own widest eyepiece.

## Build 219 (Dec 11): the beginner sky picture's note
- Asked for a line saying this is beginner mode, for general orientation, not precise pointing; Bryan chose: "A rough
  guide to the sky. For aiming the telescope, use Observe." (replaces Build 218's "A beginner's view...").

## Build 218 (Dec 11): where the phone points, on the beginner sky picture
- Asked for: "a little target symbol on the sky that shows where the phone is currently pointed", and labelling it
  "a beginner's view of the sky", implying a more detailed and correct view in the normal mode.
- `bgSkyPano(..., face, aim)`: a crosshair at the centre (the picture is centred on where you face) at the phone's
  height (the top edge when flat, the camera when held up; smoothed in `bgPanoTick`). Pointed at Saturn in the
  simulator, the crosshair sits on Saturn's dot. Hint: "The ⊕ is where your phone points: turn and tip it to look
  around."
- Under the picture: "A beginner's view: just the brightest few. Observe has the full sky chart."
- Checked in a 390-wide browser. Not on a phone.

## Build 217 (Dec 11): the sky picture's sensors, the focuser side, the practice-finished screen
- "For a Skyward telescope the eyepiece and focuser are on the side facing the user": the journey's telescope icon
  now shows the focuser end-on (a ring with the eyepiece) on the side of the top box, facing the viewer.
- "The sky does not rotate with me as I move the phone": opening the app straight into beginner mode skipped the tap
  that starts the motion sensors. `bgPanoTick` now starts them itself; if after ~2.5 s there is still no compass it
  offers "Tap here so the picture turns with you" (a tap, for iPhone's permission prompt), or, when the sensors run
  but the compass hasn't settled, "move the phone in a slow figure 8". In the simulator, reloading into beginner mode
  now turns the picture with no tap. Not yet confirmed on a phone.
- "This screen seems to be broken" (practice finished, "That's where Capella will be!"): the pinned button row
  (Build 206) was a whole column of three buttons, pinned over the "Next: the telescope" card. Now only a single row
  is ever pinned (`.bgdock` skips `.btnrow.col`). On this screen the main, pinned button is "Show me how it looks";
  "Practice with something else", "Line up the red-dot finder now" and "Beginner start" are plain buttons below. The
  "Next: the telescope" card is one sentence.
- Checked in a 390-wide browser (daylight flow through the tour, finder and dock; night beginner run). Not on a phone.

## Build 216 (Dec 11): the beginner home says what to do; the sky turns with you
- Asked: "Should this image of the sky spin with the user? What is the pattern in the background? ... make sure the
  user knows what they should be clicking on or doing with this screen", then, of the four step icons, "What are
  they supposed to do with the information from this region?"
- Panorama: with a working compass it is centred on where you face (the top edge when the phone is flat, the camera
  when held up; smoothed, `bgPanoTick` every 200 ms) with a marker and "Facing north-east"; targets off to the side
  show as "‹ Vega" / "Saturn ›" at the edges, stacked, and can be tapped. No compass: as before. Background stars
  scattered at random and fainter (on a grid they read as a pattern). Labels kept inside the picture. Hints under it:
  "Tap a star or planet to choose it." or "These will be up tonight." plus "Turn around: the picture turns with you."
- With nothing up: a main button "Practice now for 5:53 PM", then "Or pick another time" over the dusk strip.
  "Look again" is now "Check the sky again".
- The four steps: "Four steps to your first find. Tap one to start there."; each is a button (`bgJump`): Phone (the
  tray lesson), Find it (turn to face it), Telescope (in daylight the finder lineup and dock; at night the finder
  question), Push to it (guided finds when aligned; otherwise a note, and at night the telescope steps). The first
  step not done yet is ringed in gold with "Next". With nothing up, these practice for tonight's first time.
- Checked in a 390-wide browser: morning and night, turning to NE and S, tapping each step. The night beginner run
  and the daylight flow pass. Not on a phone.

## Build 215 (Dec 11): a telescope icon that suggests a Skyward
- Asked: "Your telescope graphic really sucks", then "try to make it look like a Skyward telescope", "It can just be
  suggestive of a Skyward." The beginner journey's "Telescope" icon (`BG_JICON.scope`) is now an open truss: two
  rails between the top box (with the focuser) and the mirror cell, the side bearing wheel, on a tripod; tilted up.
- All four journey icons sit a little larger in their circles (padding 4 px, stroke 1.9).
- Checked in a 390-wide browser. Not on a phone.

## Build 214 (Dec 11): a more visual beginner home
- Asked: "How can we make the beginner mode home screen look more interesting and attractive? It's all words right
  now." Bryan agreed to all five proposals.
- `bgJourney()`: the four steps as pictures (phone, eye, telescope, star) joined by a dotted path; each gets a green ✓
  once done, kept in `state.bgProg` (`bgMarkProgress`: phone at "turn", find at "yay", scope at "aligned" or
  "dayready", push after three finds). Replaces the intro paragraph.
- `bgSkyPano()`: a panorama of the sky (240° centred on the targets): ground with trees, the compass points, the
  targets as labelled dots at their height; the chosen one ringed, tap a dot to choose it. Shows the targets now or at
  the practice time; with nothing up, a preview of when it's dark. Replaces the "Nothing easy is up" card (now one line).
- `bgDusk()`: practice times as dots on a strip shading from daylight through sunset into the dark, with sunset and
  "Dark" marked. Replaces the three buttons and the practice paragraph.
- The red-dot finder card shows the finder drawing and "Do it now". The Sun warning on this screen is one line.
- Night theme: the panorama and dusk strip are tinted red with a CSS filter.
- Checked in a 390-wide browser at 9 AM, with a practice time chosen, and at 8:30 PM (tapping Capella's dot chooses
  it). The night beginner run and the daylight flow still pass. Not on a phone.

## Build 213 (Dec 11): the blog pictures left out of the apps
- Asked: "Feel free to delete that blog folder" (docs/blog: 1.5 MB of pictures for the Ten Telescopes blog post about
  the app, Build 74; copied into the iPhone app by `npx cap sync`, never shown by the app).
- scripts/patch-native.mjs (runs after every `npm run sync` / `ios:sync`) now removes ios/App/App/public/blog and the
  Android equivalent; removed from the Mac's iPhone project now. The app's web folder goes from 5.5 to 4.0 MB.
- The website copy in docs/blog stays on GitHub Pages, in case the blog post loads its pictures from there; nothing in
  the app or repo links to it. Delete docs/blog too only once the blog post is known not to use those addresses.

## Build 212 (Dec 11): the dock drawing zooms out to the stars
- Asked: "Is there a way to animate and zoom out of the telescope to show it pointing at the stars?"
- `dockSVG()` now sits in a night sky and `playDock()` (called from `renderBeginner`) animates its viewBox: about 1.8 s
  close on the phone with "top edge toward the sky end", 2.4 s pulling back to the whole telescope, the stars fading
  in, then a dotted line drawing from the sky end to a bright star along the tube's axis (done at about 5 s). Every
  view is 11:19, so the picture never changes size on the page. Tap the drawing to play it again. Reduce Motion: the
  close-up only. 70 fixed stars (seeded), drawn behind the telescope's silhouette.
- Checked in a 390-wide browser (frames captured through the daylight dock step). Not on a phone.

## Build 211 (Dec 10): Bryan's second dock drawing
- Bryan sent an improved drawing (spider vanes at the sky end, the three collimation knobs on the mirror cell):
  "Even better". `dockSVG()` re-traced from it the same way as Build 210 (700 px wide). The phone's screen is now
  picked as the filled area at the phone's centre after a 15 px opening, because in this drawing bright rail lines
  touch the screen and were being tinted with it.
- media/art/skyward-phone-dock-drawing.png replaced with this second drawing.
- Checked in a 390-wide browser in the daylight dock step. Not on a phone.

## Build 210 (Dec 10): Bryan's own drawing of the phone in the dock
- Bryan sent a line drawing of a Skyward with the phone in its dock: "This is much more representative of a phone in
  a phone dock of a skyward telescope". The original is kept at media/art/skyward-phone-dock-drawing.png.
- `dockSVG()` now traces it (OpenCV contours at 700 px wide; lines brighter than 95 of 255; the phone's filled screen
  as its own path; a silhouette of the whole telescope from the closed, hole-filled outline, so background stars don't
  show through). Theme colours only: lines `--fg`, screen `--hi` at 28%, silhouette near-black (black at night).
  Arrow parallel to the tube and "top edge toward the sky end" in the empty top-left corner. About 35 KB of paths.
- Replaces the Build 209 drawing. Checked in a 390-wide browser in the daylight dock step. Not on a phone.

## Build 209 (Dec 10): the dock drawing looks like a Skyward
- Asked for: "Do you not know what our telescopes look like? Acquaint yourself with a Skyward 150 or a Skyward 200
  with the phone dock on it. Make this look like that. Maybe choose a slightly different angle too."
- `dockSVG()` redrawn from the Skyward 200 repo's phone-dock photo (images/gallery/skyward200-phone-dock.jpg) and the
  manual's renders (pages 135, 140, 144, 167): four 3030 rails over the ribbed black shroud, the side bearing wheels,
  the mid truss band, the white bridge dock (saddle with swept wings) holding the phone between two jaws, the ribbed
  knob on the right jaw, the spider housing with its open end and the focuser at the sky end. Seen face-on to the
  phone with the tube tilted 24° as if pointing up; the mirror end fades out. Arrow and label: "top edge toward the sky
  end". Theme colours only (red at night); jaws and knob in the accent colour (red in the photo).
- Checked in a 390-wide browser in the daylight "Put your phone on the telescope" step. Not on a phone.

## Build 208 (Dec 10): a drawing of the phone in the dock
- Asked: "do you have illustrations for mounting the phone on the dock?" Only the small position icons; the Skyward
  200 manual shows the dock (page 135, the clamp; page 140, on the mid truss) but never with a phone in it. Bryan:
  "Top edge forward in a standard dock" (the app's 'top-sky', "Flat on top", already the default).
- `dockSVG()` in rdfart.js: looking down on the tube: the phone lies along it, screen up, its top edge (camera pill)
  toward the sky end, an arrow and "top edge toward the sky end"; the dock's two jaws on its long sides and the knob.
  Drawn, not traced: no photo of a phone in the dock yet.
- `bgDockArt()` puts it above "The app expects" in both "Put your phone on the telescope" steps (night `dock`,
  daylight `daydock`), with three steps worded from manual page 135 ("The spring opens the jaws; the single screw
  draws them together"): loosen the knob, lay the phone in screen up with the top edge toward the sky end, tighten
  until snug. Any other chosen position shows that position's picture instead.
- Checked in a 390-wide browser (daylight flow) and the night beginner run. Not on a phone.

## Build 207 (Dec 10): from the daytime practice tour to the finder and the dock
- Asked for: on the finished tour, "There are a lot of words on this page and shouldn't we have a natural step to go
  to installing the phone on the dock and aligning the red dot finder next?" (the tour had been opened from a
  daytime practice, where Build 199 only offered "Try it again").
- Tour from beginner mode: no lead paragraph; the finished box says "Follow the arrows. The chime says you're there."
- From a practice (`helpBgDay`), the finished box offers "Next: line up the red-dot finder": the daylight finder
  lineup (`rdf` with `solo`, `dayflow`), then a new step `daydock` ("Put your phone on the telescope": leave it
  pointing at the treetop or chimney; a live check that the phone sits the way the app expects, with the telescope
  about level, `BG_DAY_T`, height within 10°), then `dayready` ("You're ready for tonight": after dark, come back for
  two alignment stars and the guided finds). `bgDockRead(tOver, tol)` takes the stand-in target and tolerance.
- From a real night find, "Now with the telescope" is unchanged.
- Checked in a 390-wide browser at 8:20 AM: practice, tour to three finds, finder lineup, the dock check (25° up:
  "Not matching yet"; level: "The phone sits right"), ready. The night beginner run and Build 199 tour checks pass.
  Not on a phone.

## Build 206 (Dec 10): beginner buttons pinned to the bottom, and shimmering
- Asked for: the beginner "I see it" button "and other prompts first of all shouldn't be off the bottom of the screen
  and secondly maybe they should scintillate a bit and prompt the user to press them".
- `renderBeginner`: the first `.btnrow` directly in the page that holds a primary button gets `.bgdock`: sticky to the
  bottom of the screen, over a fade of the page colour, above the home bar (`--safe-b`). Its primary button glows
  and a sheen sweeps across it every 2.6 s, starting 1.2 s after the step opens; nothing moves with Reduce Motion.
- Checked in a 390-wide browser, 844 and 560 tall: on "Now look up" and "Point the top edge" the buttons sit at the
  bottom with the text scrolling under them. The beginner run through alignment still passes. Not on a phone.
- Note: the gold-bordered Sun note in his screenshot is the Build 205 change, not yet pushed when he took it.

## Build 205 (Dec 10): no double gap at the top in the iPhone app; a quieter Sun warning
- Asked for: "Too much room at the top" (screenshots of the set-up screen and beginner mode with a black band over
  the status bar, then a large gap) and "the warning shouldn't be highlighted with gold, it should have some sort of
  subtle warning sort of feel to it".
- The black band means the iPhone app's web view already sits below the status bar (capacitor.config contentInset
  "always"), but iOS still reports the safe-area insets to the page, so our `--safe-t` padding was added a second
  time. `nativeInsets()` (top of main.js): in the native app only, when the window is clearly shorter than the screen
  (more than 40 px, portrait), `--safe-t` and `--safe-b` are set to 0 on the root element; re-checked on resize. The
  web app is unchanged. camwin and epzoom now use the variables instead of env() directly.
- Simulated in the browser (Capacitor stub, screen 844 tall): window 751 tall → `--safe-t` 0, the start screen's top
  padding 8 px; window 844 tall → unchanged. Not seen in the real iPhone app: it needs a new TestFlight upload, and
  whether iOS reports the insets as assumed is inferred from the screenshots, not measured.
- `.sunsafe`: no gold box. A thin warm-orange bar down the left (red at night), a faint tint, and an orange ⚠
  (`.swi`); the beginner Sun note gains the sign too.

## Build 204 (Dec 10): beginner mode's card no longer looks selected
- Asked: "Why is beginner mode highlighted? Is that an actual function or just an oversight?" It was styling carried
  over from the old full-width beginner button (a gold border to catch a newcomer's eye); beside a plain card it read
  as "selected". Agreed fix: `.begtile` gets the same 1px `--line` border as the phone-position card. Gold stays on its
  ✦ and title. The phone card keeps a gold border only while no position has been chosen.
- Checked in a 390-wide browser (computed border 1px, the line colour). Not on a phone.

## Build 203 (Dec 10): tighter start screen; the forecast bar on the first screen
- Asked for: the "What are we up to?" tiles slightly shorter; the Observe chart zoomed in "with just a suggestion of
  the outside of the circle showing in the corners"; beginner mode and the phone position "more efficient with their
  use of space", the phone one "fewer words and a little bit more graphical"; "the forecast more visible at the bottom".
- Tiles 3:4 (were 2:3). The Observe chart canvas is 600 px (was 440) and scaled 1.32 in CSS, so its circle shows only
  as arcs in the corners. Plan & play lists five targets (six ran into the caption).
- Beginner tile: one row, ✦ beside "Beginner mode" / "Step by step".
- Phone position beside it: the picture and the position's name only ("Camera forward") with a ›; the whole card is
  the Change button (the real button is stretched over it, transparent). Not set yet: "Phone position" / "Not chosen
  yet". Opened, the pair goes full width and the card shows in full with its picker, as before.
- On a 390 × 844 screen the Tonight line and the whole hour-by-hour bar now show without scrolling.
- media/shots/start.png updated. Checked in a 390-wide browser with a 59 px safe area. Not on a phone.

## Build 202 (Dec 10): nothing under the front camera; the start screen tucked up
- Asked for: "Push to is obscured by the front camera. Make that a no-go zone", then "you've created too much room at
  the top. You can squeeze things up a bit more". His screenshot (Build 201, phone) showed the start screen's
  background running up behind the clock and camera, so scrolled content passed under them.
- `body::before`: a fixed strip in the page colour (`--bg`), z-index 70, over the status-bar area (`--safe-t` less
  6px; the camera cut-out ends well above the safe area). Nothing scrolls into it on any screen.
- `#gate` padding-top is now `--safe-t` less 2px (was 12px plus `--safe-t`), and the start card's 6px top padding is
  gone, so the title sits just under the strip: about 20px higher than Build 201.
- The phone-position card beside beginner mode shows only its name ("Camera forward"); the long description made the
  pair tall. The picker (Change) still explains each position.
- Checked in a 390-wide browser with a 59px safe area and a drawn camera cut-out, at the top and scrolled. Not on a
  phone.

## Build 201 (Dec 10): start screen order; the hourly bar back in view
- Asked for: "Move the beginner and orientation buttons below the activity tiles. Put the hourly sky conditions below
  those (bring them back)."
- Order now: headline, (first visit: First time here?), plan/play buttons when there is a plan, What are we up to? and
  its tiles, beginner mode beside the phone position, Tonight, How this app works.
- Tonight is a `div.tnight` instead of `details`: the title line (`#l-tnh`, a button) and the hour-by-hour bar always
  show; the line opens the chips, the tonight sentence, the forecast in detail and the location (`.open`, kept in
  `state.ui.tnOpen`).
- Also asked for: "Push to is obscured by the front camera. Make that a no-go zone." Not changed yet: the app is
  portrait only, and both the iPhone app (contentInset "always") and the home-screen web app (status bar style
  "black") start the page below the status bar. Waiting for a screenshot to see which screen and which app put it there.
- README paragraph and media/shots/start.png updated. Checked in a 390-wide browser, closed and open. Not on a phone.

## Build 200 (Dec 10): a calmer start screen
- Asked for: "more attractive and less busy"; phone position and beginner mode side by side; "What are we up to" 50%
  taller; tonight's sky conditions as one expandable title line grouped with the forecast; no GPS coordinates on the
  start screen; the astronomical highlight "like a newspaper headline at the top with a byline and expandable".
- Highlight (`hlLineHTML`, `wireHlLine`): a `details.hlnews` at the top: "This week in the sky", the title as a serif
  headline (Iowan Old Style on iPhone, then Palatino, Georgia), a byline (when · how to see it · region) ending
  "Read more". Open, it shows the story (`what`, `why`) and "All of this week's highlights ›". Open or closed is kept
  in `state.ui.hlNews`. It used to be a one-line button straight to the highlights list.
- Tonight (`tonightSum`, `details#l-tn`): one line, "Tonight  Clear 9 PM–2 AM · Dark 6:27 PM · Moon 3% · Seeing:
  fair", built from the same chips as the forecast so the two agree. Open, it holds the chips and hour bar, the
  tonight sentence, "The forecast in detail", and the location line. Open or closed kept in `state.ui.tnOpen`.
- `whereText(false)`: the location without coordinates ("Your location · GPS today 5:30 PM", or the place's name).
  Coordinates still show elsewhere (Settings, Plan).
- `.lpair`: the beginner tile and the phone-position card side by side. While the phone-position picker is open the
  pair goes to one column (`.lpair.wide`), so the picker keeps its full width.
- Tiles: 2:3 instead of square. The chart sits square at the top, the caption has room for two lines, and the Plan &
  play tile lists six targets instead of four.
- README: start-screen paragraph and media/shots/start.png (Toronto test location, simulator button hidden).
- Checked in a 390-wide browser: closed and open, first visit and returning. The beginner, tour and plan flows from
  Builds 198 and 199 still pass. Not on a phone. The forecast hosts can't be reached from here, so the line was only
  seen with "Getting the forecast…" or without a verdict.

## Build 199 (Dec 9): the tour leads on; beginner mode guides three finds; plans open with two alignment stars
- Asked for: the tour's end should lead on to the telescope; beginner mode should carry on after alignment to finding
  targets; "when we plan a session, let's do two alignment stars rather than one at the beginning of the plan".
- Tour (`helpOnward`, `helpGoOnward`, `helpFromBg`): opened from beginner mode ("Show me how it looks"), the finished
  box offers "Now with the telescope" (straight to the red-dot finder step, as the "Now with the telescope" button
  does) and the bottom button says "Back to beginner mode". Opened from the start screen, it offers "Start observing"
  (the Observe start-up screen). After a daytime practice it only offers "Try it again".
- Beginner stage 3: a fourth chip, "Push to it". After "Your telescope is lined up!", "Find something with the
  arrows" picks an easy target (`bgFindPool`: the Moon and bright planets, then M45, M42, Albireo, M44, Mizar, M31,
  M13, M8, M22 at night, then bright stars; 20°–72° up, not the alignment stars, not found or skipped), 10°–90° from
  the last one when it can. `push` shows the tour's chart and cross following the telescope with "Push up and left,
  12° to go"; held within 35% of the widest eyepiece's view for about a second, it chimes and goes to `look` ("Look
  in the eyepiece", focus first). "It's not there" goes to `notthere` (red dot, centre, tap): a Sync, so the next lands
  closer. After three finds, "That's 3!", with Observe, "Find another easy one" and Beginner start.
  Showpieces are named as people know them, "the Pleiades (M45)" (`bgNick`, from data/blurbs.js NAMES).
- Plans (`openingAlign` in plan.js): `routePlan` now opens every plan with two alignment stars that are not targets:
  the second is the bright star nearest the first target, the first 50°–130° from it (near 90° best). Plan items carry
  `align: 1|2`. In Observe, their button reads "It's centred — align" and adds an alignment star (`addAlignStar`)
  while the telescope still needs one, else it is a Sync as before. The plan list says "Alignment star 1 of 2", the
  count line "+ 2 alignment stars", the route preview uses them instead of its own pair, and the hand-built plan
  suggestion offers both stars. Plans saved before this build keep their one sync star until rebuilt.
- Tests: plan.test.mjs now checks every routed plan opens with two alignment stars 50°–130° apart (5 dates, 2 scopes,
  3 kinds of plan). Browser, simulated sensors: beginner alignment on Saturn and Capella, then M45, Betelgeuse (via
  "It's not there" and a sync) and Aldebaran; the tour's onward buttons from both places; a built plan aligned on
  Capella then Enif, then M15 with a Sync button. Not on a phone.
- A test hook for the simulator: `window.simTarget()` (where the current target is).

## Build 198 (Dec 9): the "How this app works" tour finishes after three targets
- Asked for: "Complete after three targets" (the tour kept cycling through its targets for ever).
- `helpDemoTick` stops after `HELP_DEMO_GOAL` (3) finds, or after every target if fewer than three are up, and shows a
  green "All 3 found!" box: the arrows lead the telescope (or the phone, when hand-held) to each target and the chime
  says you're there, with a "Try it again" button that restarts the tour.
- Checked in a 390-wide browser with simulated sensors: Saturn, Capella, Vega, then the finished box; Try it again
  starts over at Saturn. Not on a phone.

## Build 197 (Dec 9): focus in the finder walkthrough; a clearer chimney
- Asked for: mention focusing at the "Find it in the eyepiece" step; the little chimney had nearly disappeared from
  the finder view in step 5.
- Step 3 is now "Find it, focus it, centre it", with a Focus paragraph (turn one way; if blurrier, the other way,
  until the edges are sharp) and, in daylight, a note that focusing on something far away gets the stars almost in
  focus for tonight. Its first picture is blurred (an SVG blur filter): "First: blurry, to one side", then "Then:
  sharp, in the middle".
- The finder-view chimney is taller and thicker, the arrow stops short of it, and a dashed ring marks it.
- The knob labels' arrows get U+FE0E so iOS draws "↕" as text, not as an emoji (seen on the phone at Build 196).
- Captions under the drawings no longer have a text halo; on the phone it showed as dark boxes.
- Checked in a 390-wide browser, day and night. Not on a phone.

## Build 196 (Dec 9): real drawings for lining up the red-dot finder
- Asked for: much better illustrations in the beginner red-dot finder walkthrough, from the build manual or drawn new.
- New `docs/js/rdfart.js`. The finder is traced from the Skyward 200 build manual (Rev102, pages 162 and 169) into
  vector paths (OpenCV contours of the line drawing, lines thickened 1 px), so it takes the theme colours and turns
  red at night. The knobs are separate paths that light up: the middle one (on and brightness), the front one
  (left and right) and the back one underneath (up and down), as the manual describes them.
- Every step now has a picture: two eyepieces with the bigger number picked; a far-away chimney with the Sun crossed
  out (day) or looking along the top of the tube (night); the eyepiece view off to one side, then centred; the finder
  with its on knob; the finder with its two adjusting knobs plus the red dot moving onto the target; and, to check,
  the eyepiece and finder views side by side, like page 169 of the manual. The Moon, Saturn and Jupiter have their
  own shapes in the eyepiece (`bgKind`).
- Wording from the manual: step 4 is now "Turn the finder on" (centre knob until it clicks, then brighter); step 5
  names the front and back knobs; step 3 says the eyepiece view is upside down (not for refractors, whose drawing is
  drawn upright). In daylight the target is "your treetop or chimney".
- The stick drawing `TUBE_SVG` is gone: "Is your red-dot finder lined up?" shows the traced finder, and "Point the
  telescope at ..." shows the finder view and the eyepiece view.
- Checked in a 390-wide browser, day and night themes, daylight walkthrough and a night walkthrough on Saturn. Not on
  a phone.

## Build 195 (Dec 9): a live level on the Turn step
- Asked for: the Turn step didn't encourage laying the phone flat before steering toward the target; live graphical
  feedback of the phone's angle compared with flat.
- The Turn step now shows a bubble level (`bgLevelSVG`) with "N° off flat" until the phone is within 20°
  (`BG_FLAT_OK`, the ring); only then does the arrow appear. Once on, the arrow stays until 35° so it doesn't flicker.
  Before, the arrow only gave way to a line of text past 35° of top-edge tilt, and sideways tilt was ignored.
- While the arrow shows, a small copy of the level sits at the right of the arrow card, so drifting off flat is visible.
- Face down says "Screen up, please". The Look step is unchanged.
- Checked in a 390 × 844 browser with simulated sensors (tilt and roll, both thresholds, face down). Not on a phone.

## Build 194 (Dec 9): tilt tiles from the horizon to the zenith
- Asked for: pointing below the horizon makes no sense in beginner training; five steps from the horizon to the zenith,
  and teach that straight up is called the zenith.
- Tiles: Horizon (straight ahead), 20° up (2 fists), 45° up (4½ fists), 70° up (7 fists), Zenith (straight up). Within
  9° counts (12° at the zenith). The lead says to start flat and tip the top edge up all the way to straight over your
  head; the live line says "at the zenith", or "N° below the horizon: tip it up".
- The finished card: "All the way up, it points straight over your head: that point is called the zenith. (The word
  comes from an Arabic phrase meaning 'the path over the head'.)" (Arabic samt ar-ra's; medieval Latin scribes
  miscopied it as cenit.)
- Checked in a 390 × 844 browser with simulated sensors (each tile turns green; 30° counts for none). Not on a phone.

## Build 193 (Dec 9): flat on top is the default phone position
- Asked for: the default should be the phone lying flat on the telescope, because that is how beginner mode trains
  pointing (flat like a tray, top edge as the pointer).
- Default `mounting` is now 'top-sky' (flat on top, screen up, top edge pointing the same way as the telescope; the
  Skyward dock holds it this way). It was 'camera' since Build 168. State v4 moves anyone who never chose a position and
  isn't hand-held from Camera forward to it (and saves); a chosen position is kept. The set-up "yes, I have a telescope"
  path uses it, the "Not chosen yet" card names whatever is in use ("Flat on top is used until you say"), and the
  position pictures start with Flat on top. Hand-held mode still uses Camera forward.
- Beginner docking check: height alone can't tell flat-on-top from camera-forward at about 45° up (44° vs 46° in the
  test), so `bgDockRead` also checks which way the screen faces (flat or across: (90 − a)° up; camera-forward: −a°;
  side: about level; within 30°). A camera-forward phone on a flat-on-top setup is now caught: "The height is right, but
  the phone seems to be sitting another way…" and the matching position is offered.
- Checked in a 390 × 844 browser: a new phone, a v3 user who never chose (moved and saved), a v3 user who chose Camera
  forward (kept); the beginner path to a two-star alignment with the phone on correctly and on the wrong way. Not
  checked on a phone.

## Build 192 (Dec 9): a bridge from the phone to the telescope
- Asked for: after finding it with the phone, a graceful segue to how the phone will be mounted on the telescope and
  how that helps point it, with a preview of the sky chart and its arrows.
- `bgScopeNext`: a "Next: the telescope" card on both end screens (practice and real): the phone rides on the tube in
  a holder, pointing the same way, so the app always knows where the telescope points; it shows a sky chart with a
  cross and an arrow saying which way to push until the cross sits on the target. "Show me how it looks" opens the
  existing live demo ("How this app works": how the phone sits, then the live chart with arrows); its back button
  returns to the same beginner screen.
- Checked in a 390 × 844 browser with simulated sensors: the card, the demo opening, and the return. Not checked on a
  phone.

## Build 191 (Dec 9): practice ends without "The telescope" highlighted
- From a phone screenshot (Build 189): a full practice run with Vega at 8 PM worked ("The phone agrees: 20° up, facing
  north-west"), but the end screen highlighted "3 The telescope" as the current step, though practice stops before it.
- `bgStepChip(n, practiceEnd)`: on the practice end screen Get ready and Find it are ticked and The telescope is plain.

## Build 190 (Dec 9): the current tilt tile is thick green, not gold
- Asked for: the gold outline on the tile being pointed at looked like a caution; use an extra-thick green border.
- CSS only: `.bgtilt .tile.now` has a 5 px green border, a soft green glow and a green pointer line (padding reduced so
  the tile keeps its size). Finished tiles keep the 2 px green border, tint and ✓ badge.
- Checked in a 390 × 844 browser with simulated sensors (screenshot). Not checked on a phone.

## Build 189 (Dec 9): beginner mode: face it (green), look up, then point
- Asked for: on Turn, when the arrow points straight ahead make it turn green, then tell the user to look up about so
  many fists for a bright object that fits the description and confirm they see it; after that, point the edge of the
  phone the same way.
- Turn: the arrow (and its box) turn green within 15° ("That's it! Hold still…"); held 1.2 s, the on-target sound plays
  and it moves on by itself. "I'm facing Saturn" still works. After Back it waits until they've turned away once, so
  it doesn't bounce them forward again.
- Look (`eyes`, reached by turning): a green "✓ You're facing Saturn (south)" tag, "Now look up", a big "About 4½ fists
  up from the horizon" card with the fist tip, "Look for: …" (what it looks like), "Do you see something bright up
  there that fits?", then "Yes, I see it!" / "I can't see it". Reached another way, it keeps the Face/Look cards.
- Point: "Point the top edge at the bright dot you just found. Start with the phone flat, then tip the top edge up…"
- Checked in a 390 × 844 browser with simulated sensors: turned away (no green), facing (green, then on after 1.2 s),
  Back while facing (stays), turning away and back (moves on), then Point. Not checked on a phone.

## Build 188 (Dec 9): a green check on each finished tilt tile
- Asked for: a green checkmark on each tile as it is completed.
- CSS only: a tile with `.got` gets a round green ✓ badge on its top-right corner (`::after`), on top of the green
  border and tint it already had.
- Checked in a 390 × 844 browser with simulated sensors (screenshot). Not checked on a phone.

## Build 187 (Dec 9): steadier tilt in beginner mode, and the turn step says what it means
- Asked for (from a phone, Build 186): pointing straight down was clumsy and the level didn't seem quite level ("How is
  the Apple level so accurate when this one isn't?"); and on Turn, "I'm facing south" was confusing while the arrow
  said straight ahead with the phone facing almost west ("What are we trying to find, south or Saturn?").
- Why the level was off: (1) tilt came from Safari's three DeviceOrientation angles, which become unstable with the
  phone upright (pointing straight up or down: gimbal lock); Apple's Level reads the gravity direction from Core Motion
  instead. (2) "Flat!" accepted up to 8° while the ring meant about 5°. (3) The reading was averaged over 0.6 s.
- `sensors.js` `upVec()`: which way is up in the phone's own axes. The iPhone app's Core Motion up vector first (the
  SkyMotion plug-in already sent it as `U`), then Safari's `accelerationIncludingGravity` lightly smoothed (its sign
  differs between browsers, so it is checked against the orientation angles), then the angles alone. `bgPhone` takes
  heights from it (asin of axis · up) and the total tilt from flat; direction still comes from orientation + compass.
- The level shows the real number ("3° off") and says "Flat!" only within 2° (the inner ring, 6 units a degree).
- Turn step: "Tonight at 8:00 PM, Saturn will be in the south. … turn … until the arrow points straight ahead: then
  you're facing Saturn"; a live line "Your phone's compass says you're facing south-west (230°)"; a note that phone
  compasses get confused indoors and near metal, cars or speakers (check with the Compass app or step outside); the
  button reads "I'm facing Saturn". In Bryan's test the compass was roughly 70–90° off (facing west, read as south),
  most likely indoors: not reproducible here.
- Checked: `upVec` against made-up readings in Node (both accelerometer signs, Core Motion, a 1.5° tilt), and in a
  390 × 844 browser with simulated sensors the tilt tiles, the new order and the whole path to a two-star alignment.
  Not checked on a phone, so the accelerometer path on iPhone Safari and the Core Motion path in the app are untested.

## Build 186 (Dec 9): the quick check becomes live tilt tiles
- Asked for (from a phone, Build 185): the quick-check pictures were odd (the yellow pointer line didn't follow the
  phone), and tapping an answer was a strange kind of interaction. Instead: tiles for straight up, 45° up, the
  horizon, 45° down and straight down that light up by where the phone really points, turning from grey to green as
  each direction is reached.
- "Tip the top edge" (`quiz` step, sub-step now "Tip"): five tiles, each a side view of the phone tipped to that angle
  with its pointer line coming straight out of the top edge (`bgTiltIcon`). Live (`bgTick`): the tile for the way the
  top edge points now has a gold outline; held there 0.6 s (within 12°, 14° for straight up and down) it turns green
  and stays green. A line under the tiles says where the top edge points ("30° up") and "2 of 5 done". With all five
  green: "Yes! …" and Next. "Skip" for a phone without motion sensors.
- Checked in a 390 × 844 browser with simulated sensors: grey at the start, 30° (between tiles) lights nothing new,
  then 45° up, straight up, 45° down and straight down each turn green, Next appears and leads to Turn. Not checked
  on a phone.

## Build 185 (Dec 9): hidden "start fresh" for testing first-time use
- Asked for: an easy way to reset the app to "factory" to test the first-time experience, without current users
  getting caught: a secret reset during start-up.
- Tap the build line at the bottom of the start screen ("Build 185 · Dec 9") 7 times within 3 seconds (after
  Android's "tap Build number 7 times" for developer options). A box asks "Start fresh, like a first-time user?", says
  what will be erased, and offers Back up first (the existing backup), Erase and start fresh, or Cancel.
- Erasing removes the saved state (`skyward-pushto-v1` in localStorage and the iPhone app's native Preferences copy)
  and the cached forecasts (`fc4:`, `fcw:`, `fcarea:`, `wk:` keys), stops pending saves (`wiping`), and reloads.
  Nothing else on the tentelescopes.github.io site is touched.
- Not reset: the phone's own permissions (location, motion), which iOS keeps per site or app. To test those prompts
  too, delete the iPhone app and reinstall it from TestFlight, or remove the site's data in iPhone Settings › Apps ›
  Safari › Advanced › Website Data.
- Checked in a 390 × 844 browser: 4 taps do nothing, 7 open the box, Cancel, and erase → the first set-up screen with
  nothing saved. Not checked on a phone or in the iPhone app.

## Build 184 (Dec 9): "practice" for the verb too
- Asked for: Bryan prefers "practice" everywhere (noun and verb), not the Canadian/British verb "practise".
- Beginner mode's buttons and text now read "Practice now for tonight", "Let's practice with Saturn", "Practice with
  something else" and "Practice for another time"; the comments say "practicing". Nothing else in the app used it.

## Build 183 (Dec 9): beginner mode in daylight: practise for tonight, and line up the finder
- Asked for: in daylight the beginner start screen dead-ended ("Nothing easy is up in daylight right now"). The phone
  can still practise in daylight; offer a time shift to practise what the sky will look like after sunset tonight.
- In daylight (or whenever nothing easy is up) the beginner start screen now offers "Practise now for tonight" with up
  to three times still to come: "When it's dark" (end of nautical twilight, Sun 12° down), 8 PM and 10 PM.
  - `bgTargets(at)` works out the easy targets for that time (`sky.updateAll(at)`), copies them, and puts the sky
    back to now. Targets near where the Sun is now (within 35°) are left out, so practising never means looking toward
    the Sun.
  - The whole lesson runs on those positions, with a gold "Practice for tonight at 5:52 PM" tag on every step. The
    eyes step becomes "Where Saturn will be at 5:52 PM": "You can't see it now, in daylight. Look at that spot and
    remember what's there: a tree, a roof, a chimney."
  - It ends on "That's where Saturn will be! … Come back after dark and do it for real", with practise something
    else, line up the finder, or beginner start. The telescope steps are not offered in practice.
  - "Back to right now" leaves practice.
- Also in daylight: "Daylight is the best time to line up the red-dot finder" runs the six-step finder walkthrough on
  its own and returns to the beginner start.
- Simulator-only test hook `window.bgTarget()` (the current beginner target).
- Checked in a 390 × 844 browser with simulated sensors at 8:20 AM on Dec 9: the offer, practising with Saturn at
  5:52 PM (41° up, south-east) through to "That's where Saturn will be!", the finder walkthrough on its own, and back
  to right now. Not checked on a phone.

## Build 182 (Dec 8): beginner mode starts with the phone lesson
- Asked for: Bryan (on a phone, Build 180) expected the "hold it like a tray" step at the start; it only came after
  "Yes, I can see it!".
- New order after "Let's find Saturn": Get ready (Flat › Check) → Find it (Turn › Look › Point) → The telescope. So the
  tray and the quick check come first, then turning to face it with the flat phone, then "Find Saturn with your eyes"
  (face south, about 4½ fists up), then tipping the top edge up to point at it. The step chips were renamed to match.
- "Show me something else" and "Find something else" go to Turn for the new target (the lesson is already done);
  "help me point the phone at it" goes straight to Point. Back steps through the new order.
- Checked in a 390 × 844 browser with simulated sensors: the new order, Back, "Find something else", and the whole
  path to a two-star alignment again. Not checked on a phone.

## Build 181 (Dec 8): the very first screen offers beginner mode
- Asked for: the very first time anyone uses the app, it should offer beginner mode.
- The first set-up screen ("Welcome to Skyward Push-To", Set-up 1 of 4) now opens with a gold "New to all this? Start in
  beginner mode" button above "Do you have a telescope?". It ends set-up (`endOnboard(true)`), switches beginner mode
  on and opens the beginner start screen; the app reopens there until "Leave beginner mode".
- Set-up is skipped on that path, so `state.bgNoScope` makes the beginner steps say "the eyepiece with the biggest
  number on it (for example 25 mm)" instead of naming one from the default telescope. Choosing a telescope (set-up or
  Setup) clears it.
- Only a phone that has never been set up sees this screen; existing users still have the start-screen button.
- Checked in a 390 × 844 browser with no saved data: the first screen, the tap, what was saved, and reopening. Not
  checked on a phone.

## Build 180 (Dec 8): beginner phone lesson starts from a flat "tray", with the top edge as the pointer
- Asked for: start by holding the phone flat like a very small serving tray; then its top edge points at the horizon;
  in this lesson the top edge is the pointer; then point it at a planet ("maybe you got something better?").
- Why the top edge is better than the camera-style hold of Build 177: held like a camera the phone sits between your
  eye and the target, so you can't see what you're pointing at; with the top edge you sight along it and the target
  sits just above the phone. Flat is also where a phone compass reads best.
- "Your phone" is now Flat › Turn › Tip up:
  - Flat (`tray`): "Hold your phone like a tiny tray", a live bubble level (top and right edges level, screen up), then
    "Now the top edge of your phone points at the horizon… the top edge is your pointer, like a finger."
  - Quick check (`quiz`): "With the phone flat like a tray, where is its top edge pointing?" At the horizon (right),
    up at the sky, down at the ground, each with a small side-view picture and a short explanation.
  - Turn (`turn`): keep it flat and turn your whole body until the arrow points straight ahead.
  - Tip up (`aim`): "like raising a drawbridge" until the top edge points at it, live coaching on the top edge.
- The mix-up spotted now is holding it like a camera (back pointing at it). At about 45° a camera hold puts the top edge
  at nearly the same height the other way, so with a compass the direction decides (back within 30°, top more than
  50° off); "I'm pointing right at it" also catches it. A correct aim now completes by itself after a hint too.
- Checked in a 390 × 844 browser with simulated sensors (the phone held tray-style and camera-style), and the whole
  path to a two-star alignment again. Not checked on a phone.

## Build 179 (Dec 8): beginner mode lines up the red-dot finder
- Asked for: Bryan noticed the beginner screens only mentioned lining up the red-dot finder inside the "I can't" tips.
- "Now with the telescope" now opens "Is your red-dot finder lined up?" (with the date it was last done, from
  `profile().finder`). "No, or I'm not sure: show me how" walks through six steps, one card at a time: widest eyepiece;
  something far away by day (a treetop, pole or chimney a few hundred metres off, never near the Sun) or, at night,
  aim along the tube at the Moon if it's up, otherwise the target; find it in the eyepiece and centre it; don't move
  the telescope now; turn the finder's two knobs (with a drawing) until the dot is on it; check it is still centred.
  "The red dot is on it" records it (`profile().finder`) and goes on to the red-dot step. "Yes, it's lined up" skips it.
- Beginner screens now say "the Moon" (and "The Moon" at the start of a sentence) instead of "Moon".
- Checked in a 390 × 844 browser with simulated sensors: night (Saturn) and day (Dec 20, 3 pm, the Moon up) versions,
  back and forward through the steps, and the whole stage 2 path again. Not checked on a phone.

## Build 178 (Dec 8): Beginner mode, stage 2 of 3: the telescope
- Asked for: stage 2 (red-dot finder, putting the phone on the telescope, aligning on the same target).
- After "You found Saturn!", "Now with the telescope" starts a fresh alignment (old alignment cleared, widest eyepiece
  chosen: the biggest focal length in the scope's list) and three sub-steps (Red dot › Phone on › Line up):
  - Red dot (`finder`): a small tube drawing, then five numbered steps (eyepiece, switch the finder on low, both eyes
    open, red dot on the target, look in the eyepiece; blurry is fine). "I can't" gives three tips: tiny spiral moves
    (the eyepiece sees about a little finger's width at arm's length), focus all the way each way, and lining up the
    finder on a far treetop in daylight.
  - Phone on (`dock`): the telescope still points at the target, so the phone's height must match the target's
    (gravity). Live: "The phone sits right" or "Not matching yet" with both heights; every phone position the app knows
    is tried and one that fits is offered ("It looks like the phone sits this way: … Yes, that's how it sits", which
    calls `setMounting`). Passing marks the position checked (`state.mountOk`) and the phone as on a telescope.
  - Line up (`center`): "Put Saturn in the middle", then "Saturn is in the middle: line up". `bgAlign` checks the
    height (4°) and, for the second, the angle between the two (`checkPair`), with plain explanations ("The telescope
    hasn't moved since Saturn…"), then `addAlignStar(…, true, { stay: true })`.
  - If two are needed (`alignNeeded()`), `bgSecond` picks an easy one 30–150° away (nearest 70°, at least 18° up, not
    the Moon) and the Red dot and Line up steps repeat for it ("One more: Capella", found by eye first).
  - "Your telescope is lined up!", then "Open Observe" (the normal guided screen) until stage 3.
- Checked in a 390 × 844 browser with simulated sensors: the whole path to a two-star alignment (Saturn, Capella); the
  phone put flat on top while camera-forward was expected (spotted, offered, switched, passed); a "line up" tapped
  while still on Saturn (caught); Observe afterwards reports where the telescope points. Not checked on a phone or a
  real telescope.

## Build 177 (Dec 8): Beginner mode, stage 1 of 3
- Asked for: an "absolute beginner" mode for anyone who doesn't really know the telescope or the night sky. Bright, easy
  targets only; walks people through everything as if they were 10; a button that starts it and can be turned off any
  time; hides the advanced parts; its own start screen; confirm with your own eyes first; then point the phone (checking
  that they understand which way the phone points, against the sensors); later dock the phone and keep helping.
  Bryan chose the name "Beginner mode", a start-screen button, and delivery in stages.
- Stage 1 (this build), all in `main.js` (`renderBeginner`, `bgTargets`, `bgTick`, `bgCheckAim`, `bgFound`) and `app.css`:
  - Start screen: a gold "Beginner mode" button at the top. `state.beginner` (saved) makes `renderLaunch` show the
    beginner start screen instead, until "Leave beginner mode" (on every beginner screen).
  - Beginner start: the three easiest things up now (Moon first, then Venus/Jupiter/Saturn/Mars, then stars to
    magnitude 1; at least 12° up; planets ranked ahead of stars). Daylight: only the Moon, and a Sun warning. Twilight:
    "still getting dark, try around …". Nothing up: "try again in an hour".
  - Your eyes: face (8 compass words) and look ("about 3 fists up": a fist at arm's length ≈ 10°); what it looks like
    (planets steady, stars twinkle, colours); with the compass, a live arrow when the phone is held flat. "I can't see
    it" offers something else, help with the phone, or "it's cloudy".
  - Your phone: a question first (which part of the phone faces it: top edge / back / screen). Then live coaching with
    the phone read as a camera (back = `MOUNTINGS.camera.d`, whatever the telescope mounting is): big arrow and words
    ("Tip the phone up", "A little to the left"), a cold-to-hot bar, and the two mix-ups spotted (screen facing it; top
    edge pointing). Held on it for 1.5 s (height within 6°, compass within 20°) or "I'm pointing right at it" →
    celebration. If the height is off by more than 12° the tap says what the phone thinks and which mix-up it looks like;
    a compass more than 20° off is explained as normal near metal, not failed.
  - End: "You found Saturn!" with the object's one-liner; "Next: the telescope" says those steps come in the next update.
- `simGoto` (simulator test hook) is now set up when the sensors start quietly too (beginner mode, the tour).
- Checked in a 390 × 844 browser with simulated sensors (Toronto test location): the whole path, too low, 30° to the
  side, the screen facing Saturn, a 35° compass error, staying on after a reload, leaving; daytime (Venus was offered
  at 1 pm before the fix), twilight and night lists. README start screenshot retaken. Not checked on a phone.
- Stages 2 and 3 to come: red-dot finder, docking and aligning on the same target; focusing, the next easy target, and
  hiding the advanced parts of the app while beginner mode is on.

## Build 176 (Dec 8): a forecast everywhere else, from Open-Meteo
- Asked for: the second tier for the rest of the world (Bryan OK'd Open-Meteo knowing it needs a paid plan once the app
  earns money; its free API is for non-commercial use).
- 7Timer was dropped before building: its server answers over https but sends no CORS header, so a web page can't read
  it (checked from the browser pane, Dec 8).
- `forecast.js` `worldForecast`: one Open-Meteo request a night (cloud total/low/mid/high, temperature, dew point, wind,
  humidity at 500 and 700 hPa), saved like Environment Canada's (`fcw:` keys, same 90 min / 12 h rules). Used when
  `hourlyForecast` returns nothing (outside its area or the box). Rows carry `world`, `layers` and `rh`.
- Seeing and clear air were checked against Environment Canada's forecasts at the same points and hours before
  choosing (Dec 8, browser pane, live data; numbers in the `worldForecast` comment):
  - seeing from the 200 hPa jet-stream wind: correlation -0.03 over 59 points, worse than a constant. Dropped: there is
    no seeing figure outside Environment Canada's area, and the hour detail says to do the twinkle check;
  - clear air from CAMS aerosol optical depth (haze): -0.08. Dropped;
  - clear air from humidity aloft (0.8 x RH500 + 0.2 x RH700; under 10/30/45/65% = 5/4/3/2, else 1): fitted on 24
    points, checked on 48 others from another night and grid: correlation -0.76, within one step in 45 of 48, mean gap
    0.56 (a constant "good": 0.96). Kept, labelled as an estimate. Only checked in North America in December.
- `main.js`: the forecast is fetched everywhere now (no "outside the models" early exit); the hour detail, the hour-by-
  hour notes and the source line name Open-Meteo, with its required credit "Weather data by Open-Meteo.com" linked and a
  licence link; high cloud comes from Open-Meteo's layers when there is no Apple Weather; with Apple Weather the cloud
  is averaged and the breakdown says "from Open-Meteo".
- Checked: unit test added; the app in a browser with Open-Meteo mocked, phone time zone set to the spot's: Tokyo makes
  one request (no Environment Canada check, outside the box), Madrid makes Environment Canada's one "outside" check then
  one Open-Meteo request; tiles, hour detail and the credit line render. The live Open-Meteo API was checked for Madrid,
  Tokyo, Sydney, Lima, Cape Town, Kona and the Atacama (all fields present).
- Not checked: on a phone; the humidity estimate outside North America; southern-sky use of the rest of the app.
- Seen while testing (not new): "tonight" is worked out from the phone's own date, so a phone in Toronto looking at a
  Tokyo site in the morning gets no forecast. Only matters when planning far from home.

## Build 175 (Dec 8): Environment Canada's forecast wherever its models reach
- Asked for: forecasts beyond Canada; North America first. The app only asked GeoMet inside a fixed box
  (20–75° N, 40–160° W), which missed Mexico City, Central America, the Caribbean, the high Arctic and Europe.
- Checked live on GeoMet (Dec 8, from the browser pane, since the cloud and Mac shells can't reach it): the RDPS layers
  (cloud, seeing, transparency, temperature, dew, wind) answered at Alert, Anchorage, Seattle, Tucson, Big Bend, Miami,
  Mexico City, Baja, Costa Rica, Panama, Bogotá, Barbados, Puerto Rico, Nuuk, Reykjavik, London and Oslo; nothing at
  Kona (Hawaii), Madrid or Lima. HRDPS (2.5 km) answered at Guelph, Seattle, Chicago, New York, Halifax, Yellowknife,
  Whitehorse and Iqaluit; not Denver, Atlanta, Tucson, Miami, Anchorage or Alert, where the RDPS cloud stands alone.
- `forecast.js`: `ecccMayCover(lat, lon)` (northern hemisphere, 170° W to 45° E) decides whether to ask at all; then one
  RDPS cloud request for the coming hour checks the spot. Outside the area GeoMet answers `{}` (or an empty list), and
  that is remembered for a day (`fcarea:` key) so the 115 requests are skipped. A failed request is not taken as
  "outside". Test added.
- Full forecasts were run live for London, Bogotá and Tucson; Hawaii returned nothing, as expected. GeoMet was slow
  that day (about 7 s a request). Seeing and transparency near the model's edge (Europe, northern South America) are
  untested against reality. Bogotá's temperature looked high for 2,600 m (the 10 km model smooths the mountains).
- Next step agreed: a second tier for the rest of the world (Open-Meteo for cloud layers, 7Timer for seeing).

## Build 174 (Dec 7): panel wording
- The "What is the scope pointing at?" panel now says to compare the ringed stars with what you see through the
  eyepiece (check that it is centred), as Bryan worded it.

## Build 173 (Dec 7): "What is the scope pointing at?" no longer hides the chart
- Asked for (after a phone test): the full-screen dialog cut the user off from the chart, so they couldn't compare
  the app's guesses with the sky.
- `openWhatsThis` is now a panel fixed to the bottom (`#wtsheet`, at most 44% of the screen) instead of `#dlg`. While it
  is open, the Sky view's heading, status line and action bar are hidden so the live chart sits right above it.
- Each guess is drawn on the chart (`whatMarks`, `drawWhatMarks`): a dashed ring and name, or an arrow at the rim if
  it's off the chart; the picked one gets a solid gold ring. Before alignment the chart centres on the picked guess
  (12° each way), so a wrong compass doesn't hide it; once aligned it follows the scope and widens to show the guesses.
- Tapping a guess now only picks it. The button names it ("Fomalhaut is centred: align"), replacing the separate
  confirmation dialog on this path. Guess buttons are shorter ("10° up SSW · best"); the long compass text is gone.
- The panel closes on Close, after aligning or syncing, and when the screen changes.
- Checked in a 390 × 844 browser with simulated sensors only, not on a phone.

## Build 172 (Dec 7): "align on this" confirmations, in the right order
- Asked for: confirmations so the order is certain. Two paths: (1) the target is already in the eyepiece and the app
  guesses what it is, then aligns on it; (2) the user picks a target and the app guides them there, and aligns only
  when they confirm it is centred in the eyepiece (or red-dot finder).
- Path 1, "What am I on?" (Align and Observe): tapping a candidate no longer aligns or syncs at once; `confirmCentred`
  asks "Align on Betelgeuse? Only if Betelgeuse is in the middle of the eyepiece right now…" with "Betelgeuse is
  centred: align" / "Not yet". Same for sync once aligned.
- Path 2: "Choose any star yourself" used to align on a tap. Now the tap makes that star the one to go to
  (`assist.pick`, used by `suggestedStar`): the arrow and chart guide to it, and the action-bar button names it,
  "Betelgeuse is centred: align". The guided step's button is named the same way.
- Checked in a desktop browser with simulated sensors. Not on a phone.

## Build 171 (Dec 7): the forecast shows at once, and says when it is loading
- Asked for: "Why is the hourly forecast so slow to come up? can we cache it ..." then "just the first [the saved copy]
  ... give the user the impression that the data is being retrieved.. even if the affected tiles are blank until it is
  fetched". Slow because GeoMet answers one value per request: about 115 requests per night, six at a time.
- forecast.js `savedForecast(lat, lon, hours)`: the saved copy (up to `KEEP_MS`, 12 h), cut to the hours asked for.
  `hourlyForecast` uses it too (same behaviour as before).
- main.js `ensureForecast`: a new record starts from the saved copy when there is one (`stale: true`, `refreshing:
  true`), so the verdict chip and hour tiles show at once; the fresh forecast replaces it when it arrives. With none,
  the record keeps `hours` and `glanceHTML` draws empty hour tiles (`.cbar[data-wait]`) that pulse in sequence, with
  "Getting the hour-by-hour forecast…". Chips: "• Getting the forecast…" (pulsing dot), "• Updating · from 5:00 PM"
  beside the verdict while refreshing, "Saved at 5:00 PM" when the refresh failed. Reduced motion: no pulsing.
- Open-Meteo as a second source was offered and not chosen for now.
- Test in forecast.test.mjs. Checked in a desktop browser with GeoMet stood in and slowed (no cache; a 105-minute-old
  cache; GeoMet not answering). Not on a phone.

## Build 170 (Dec 4): adding from the highlights doesn't move the screen
- Asked for: "When I add something from this week highlights, it would be nice if the screen didn't jump around.
  Maybe I'd like to review the whole list and just add things."
- Cause: "+ Saturn" redraws the Plan tab; the plan card above grows (or shrinks) by a row and the highlights list is
  rebuilt with every item closed.
- `fillHighlights`: the click stores `hlKeep` (the tapped button's screen position and which items were open); after
  the redraw the open items are reopened and, for 1.2 s of animation frames, the main scroll is nudged so the same
  button sits where it was (other parts of the tab refill a moment later). Suggestions already did this.
- Checked in a desktop browser: six adds and removes in a row, the tapped button stays within 1 px. Not on a phone.

## Build 169 (Dec 3): the demo's instruction is directive
- Asked for, from the phone (How this app works, second target): "Text for Now Capella… is too small and doesn't look
  directive".
- `#hd-cap` is now a framed box (gold border): the action in 22 px bold gold ("Move the phone until the cross sits on
  Saturn", then "Now find Capella"), and under it a live direction in 15 px ("Move down and right", "Getting close: a
  little up", "Hold it there…", "Turn around: Saturn is behind you"), from `tangentOffset(cur, tgt)`. On finding it the
  box turns green: "✓ Found Saturn!". `say(big, small, state)` in `helpDemoTick`.
- Checked in a desktop browser with simulated sensors (far, near, found, next target). Not on a phone.

## Build 168 (Dec 3): the ground on the sky chart, and Camera forward as the default
- Asked for: "I think Camera forward is more intuitive, and perhaps we should more clearly label the horizon ...
  everything below the horizon, you can still sort of see through it, but it has the suggestion of earth somehow".
- Default `mounting` is now 'camera' (was 'top-sky'), also when a hand-held user switches to a telescope; the
  unset-phone row says "Camera forward is used until you say". Saved settings are untouched.
- `drawReticle`: the chart is a gnomonic (tangent-plane) projection, so the horizon is a straight level line. Below it,
  a see-through earth layer (gradient, gold-brown through the theme's tint; 0.5 to 0.7 alpha), so stars and lines still
  show through; along it a tree line built from a height profile every 3 px (conifers and round crowns, with gaps),
  fixed to azimuth so it stays put as you turn, drawn when the chart is 4° wide or more; compass points (N, NE ...)
  under the horizon and a small "Horizon" label. The existing dashed horizon line and blocked-sky fill are unchanged.
- Checked in a desktop browser (pointing 8° up, 15° below, 40° up). Not on a phone or in night mode.

## Build 167 (Dec 3): friendlier for beginners of any age
- From the "12-year-old's first time" walk-through; the owner: "We also want adults to use this and enjoy it ... implement
  the ones that will be kid and adult friendly first."
- Welcome screen: a framed line "Never point a telescope or binoculars at the Sun ... unless a proper solar filter
  covers the front" (`.sunsafe`).
- "You're set": the main button is now "Try it now: find a planet with your phone" (the existing demo in How this app
  works), so it isn't missed.
- Observe: the not-aligned banner is sentence case ("Rough position: not aligned yet"); the distance line adds words
  ("29° to go · keep going", "getting close", "almost there"); on landing in the eyepiece a gold ring spreads over the
  chart once (`foundBurst`, skipped with reduced motion), and the "In the eyepiece" box adds the first sentence of the
  object's write-up in italics ("The rings — visible even at low power.").
- Start screen chip: "Inner-city sky · Bortle 9" in place of "Bortle 9", with a tooltip saying what the scale is.
- Kept for later (more kid-leaning): a "Tonight's mission" card, alignment as a mission, picture icons for targets.
- Checked in a desktop browser with simulated sensors (Saturn: far, near, on target). Not on a phone.

## Build 166 (Dec 2): no duplicates in Find
- Asked for ("Do the data fix"), after the audit found Rasalgethi, Almach and Caldwell 14 listed twice in Find.
- Cause: some stars are in both the bright-star list and the double-star list (Cor Caroli, Rasalgethi, Almach,
  Polaris, Mintaka), and the Double Cluster is two NGC objects sharing the label Caldwell 14. The `twin` flag already
  kept the second copy out of suggestions and plans, but Find's "All" list showed everything.
- `filtered()` (main.js): "All" leaves twins out; a catalogue filter still lists them (the Doubles list shows the
  double-star entries, Stars the stars); a search drops a twin when its counterpart is also found.
- astro.js: Mintaka's two entries are a few arcminutes apart, so the 0.2° match missed them; a same-name match now
  marks one as the twin (the one without a write-up). The second half of the Double Cluster is labelled
  "Caldwell 14 (NGC 884)".
- Data error fixed: Caldwell 33 was also attached to NGC 5, a magnitude-14.6 galaxy in Andromeda, because the builder
  read "NGC 6992/5" as NGC 6992 and NGC 5. Entry removed from catalog.js; `tools/build_catalog.py` now expands a
  short second number ("6992/5" → 6995). The catalogue was not rebuilt.
- Checked: no label appears twice among non-twins; Find "All" in the browser, 357 rows, no repeats. Not on a phone.

## Build 165 (Dec 2): visual audit, one heading system
- Asked for: "a visual audit of the rest of the app to ensure the rest of it is consistent in layout in the same way"
  (as Build 164's highlights card). Every tab and every More screen captured at 390 px; headings measured.
- Found: card headings in three styles (gold 19-22 px; white bold 16 px `<b>`; white 15 px h3), section headings in
  three (white 15 px h3; gold 23 px h2 used for sections in Setup and Phone check-up; grey More group labels).
- Now, one system: page title h2 gold 23 px; section heading h3 gold 18 px (global `h3`); heading inside a card gold
  19 px 800 (`.card h3` and the new class `b.chead`, used for No plan yet, Check the phone position, Already on
  something bright?, Before you start, The camera has to look along the tube, Save this spot). Setup's Location,
  Display, About and Phone check-up's History moved from h2 to h3. More's grey group labels kept on purpose (they
  label groups of rows). Play's three cards keep their 22 px headings (feature cards). `.card.planhero h3` raised in
  specificity so the plan name stays 23 px.
- Check-the-phone hint said "tap Change" while the button read "Choose": now matches.
- Highlights (owner: "Moonless evenings isn't exactly a target"): the button names what it adds ("+ Saturn",
  "✓ M42") instead of "+ Plan"; the ▾ no longer wraps onto its own line. Feed: "Moonless evenings" target set to
  null (commit e004698), so no button.
- Not changed, worth a look: Find lists some objects twice (Rasalgethi, Almach, Caldwell 14) because they are in
  two catalogue lists; long lists (Find, Suggestions) are left unboxed.
- Checked in a desktop browser only.

## Build 164 (Dec 2): This week's highlights as a proper card
- Asked for: "This weeks highlights isn't laid out cohesively. Give it a border consistent with the design and
  highlight the heading also consistent with the appearance of the app".
- `fillHighlights`: the section is now a `.card.hlcard` (same border and radius as the other cards), heading
  "This week's highlights" in gold 19 px bold with "Southern Ontario · tap one for details" under it; "+ Plan" is a gold
  primary button and "✓ In plan" the outlined one (as in Suggestions); buttons are one width, in one column.
- Checked in a desktop browser. Not on a phone.

## Build 163 (Dec 2): "Build a plan for me" includes this week's highlights
- Feature request from the Eyepiece Daily task, passed on by the owner: a highlight only reached a plan through
  "+ Plan"; `autoPlan` ignored the feed.
- `autoPlan(rows, { featured })` (plan.js): `featured` is a Set of keys in the feed's order. The first of those that are up in the session, up for 30
  minutes or more, and Obvious or Visible (or Challenging with margin ≥ 0.1) go in first, `FEATURED_MAX` = 3 at most,
  ahead of the one-of-each-kind picks; a kind already covered by a featured pick is skipped there; a featured
  Challenging one counts as the plan's hard target. The plan's size is unchanged.
- `hlKeysFor(from, to)` (main.js): keys of feed items whose time span overlaps the session (an item with no end lasts
  6 hours from its start); passed by Build a plan / Rebuild for me.
- Test in plan.test.mjs (246 pass). In the browser for Dec 2, 6:24 to 8:24 PM: the built plan has M31, the Sailboat
  Cluster and Saturn from the feed. Not checked on a phone.
- Same day, feed: added the Sailboat Cluster (NGC 225), commit 129be1a "Highlights for 2026-12-02", pushed to main
  from the assistant's session (the owner had chosen automatic publishing for the feed). The scheduled task itself
  got 403 "repo not enabled for scheduled runs": the repo has to be added to the task's Repository list ***REMOVED***
(Edit the task. Until then its picks do not reach the feed.
- Fix, same day: the debrief is a Chat task, which cannot take a repository. The owner created a second task,
  "Skyward feed" (Code task, repo attached, daily 7:37 am), which reads the day's debrief and starred items from the
  Eyepiece Daily artifact and publishes `docs/data/highlights.json` to main. The debrief task (7:07 am) no longer
  touches the repo; it puts its best item first and gives items a "target".

## Build 162 (Dec 1): the plan is the hero of the Plan tab
- Asked for, from a phone screenshot: '"Your Plan" looks weak. The whole point of this screen is to make that plan so
  let's emphasize it.' The plan sat under a card of notes, New plan and My plans, with a small "Your plan" heading.
- Now (`renderPlanHere`): with targets, the plan is one card with a gold border straight under the session card:
  "Your plan" label, the plan's name as a large gold heading, "8 targets + 1 sync star · 6:24 PM – 8:24 PM", then
  Start observing (full width; "Carry on observing" once some are done), the opening-sync-star suggestion (button now
  beside the text), "In this order" with Edit, the list, the tools, and at the bottom the notes, New plan and My plans.
  With no targets, the old notes card and "No plan yet" card are as before. Ids are unchanged.
- Checked in a desktop browser (build, notes, Edit, New plan, My plans, reopen, Start observing). Not on a phone.

## Build 161 (Dec 1): highlights on the start screen, and a compact list in Plan
- Asked for (options 1 and 2 of three offered): one quiet line on the start screen for the next thing coming up,
  and a compact highlights list in Plan.
- Start screen (`hlLineHTML`, `hlPick`): under "Tonight in detail", "This week · <title> · <when> ›". It shows the
  next single event within the week (under a day long), or else the first thing on now. Tapping it runs
  `launch('highlights')` (no tune-up steps, no motion prompt), opens Plan and opens that item. With no feed, or an
  expired one, the line is absent.
- Plan (`fillHighlights`, `hlItems`, `hlWhen`): each item is a title and "Sat, Dec 5 6:00 AM · Naked eye" or
  "Tonight through Tue · Telescope"; tapping opens the text and "About <target> ›". Items already over, or starting
  more than 7 days ahead (`HL_AHEAD`), are left out, soonest first. "+ Plan" is unchanged.
- Checked in a desktop browser at three dates (Dec 1, Dec 5 morning, Dec 9 with the feed expired). Not on a phone.

## Dec 1: the highlights feed is live, and the daily task publishes it
- Found while answering "do we put comets, asteroids and other transitory targets in?": the feed file
  `docs/data/highlights.json` had never existed (404 on the site), so "This week's highlights" and the comet and nova
  targets from Builds 102 and 103 had never shown. Cause: no GitHub account was linked, so the scheduled task
  could not push. The owner linked GitHub on Dec 1.
- First feed: written by hand, merged as pull request #1. Seven items for Dec 1 to 8, empty `comets` and `fixed`
  (nothing brighter than about magnitude 10; 161P and C/2026 A2 are near 12; no recent magnitude for nova V1452 Tau).
  Times calculated for Toronto with `docs/vendor/astronomy.mjs`.
- The owner chose full automation: the "Eyepiece Daily debrief" scheduled task checks the feed every day and, when it
  needs changing, validates it and commits ONLY `docs/data/highlights.json` straight to main ("Highlights for
  <date>"). It never touches another file and never force-pushes. Its morning notification says what changed.
- Consequence for builds: the Mac clone is often a commit behind. Before committing a build on the Mac, run
  `git pull --ff-only origin main` there (pulling is fine; pushing stays the owner's).
- The comet code still has not run on a real comet from the feed. Asteroids are not supported; bright ones could use
  the same orbital-element path.

## Build 160 (Dec 1): the phone-position check, redone
- The owner, from the phone on Build 159: "The feedback of the angle in this view is too small and subtle. Use the
  wording we set up last night. Tell it what the target to point at as well as the current orientation", then "in fact
  this whole check dialogue is confusing".
- What was confusing (my reading; he did not list it): a jargon title ("the right way round"), the setting repeated
  from the card above, no reason given for pointing up, one small line for the reading, and a result paragraph frozen
  at the moment of the tap beside a reading that kept moving, so two different angles sat on screen (his screenshot:
  "36° below" live, "the closest is 60°" from the tap).
- Now (`mountCheckHTML`, `mountCheckState`, `wireMountCheck`): title "Check the phone position"; one sentence of
  purpose naming the setting; two large lines, "Point the telescope: Straight up" and "The app reads it as pointing:
  <pointingWords>", the reading gold until it passes and green when it does; one live line under the reading; one
  button whose label is the action for the state on screen. States: `ok` (setting's side 60°+ up: "Confirm"), `other`
  (a different side 60°+ up: asks "Is the telescope pointing up already?" and offers "Yes: switch setting"), `screen`
  (screen to the sky), `low` (raise it about N° more, or "That is below the horizon"), `wait`. The button is disabled
  in `low`, `screen` and `wait`. A tap acts on the state shown, not a fresh reading. No frozen result area.
- Known and kept: a Camera-forward phone on a telescope resting at 30° or lower has its top edge 60°+ up, which is the
  `other` state. The two cases cannot be told apart by gravity, so the card asks rather than asserts.
- Checked with simulated sensors in a desktop browser (each state, Confirm, Switch). Not checked on a phone.

## Build 159 (Dec 1): the phone-position check says where the telescope is pointing, in words
- Asked for, from a phone screenshot reading "With this setting the tube reads -50° up": "Translate this into an
  English phrase about where the software thinks you're pointing (eg. straight down, eastern horizon, 45 deg above
  the sw horizon etc)".
- `pointingWords(alt, az)` in `assist.js`: "straight up/down" (85° or more), "nearly straight up (76° above the
  horizon)" (70° or more), "at the eastern horizon" (within 4°), otherwise "45° above the southwestern horizon" or
  "50° below the northeastern horizon". Eight compass points; no direction when there is no compass reading or near
  straight up or down.
- The check card's live line now reads "With this setting, the app thinks the telescope is pointing …".
  `mountCheckRead` returns `az` (compass, with `state.compassCorr`) and `words`. Before star alignment the direction
  is only the compass's, so it is rough; the height comes from gravity and is good.
- Same card: "The app thinks the phone is phone camera pointed…" (ungrammatical for Camera forward) is now "The app
  has the phone set as: <label>". The Confirmed toast and the "not high enough" note use the same words.
- Checked in the browser with simulated sensors (seven aims) and unit tests (245 pass). Not checked on a phone.

## Build 158 (Nov 30): the cloud forecast no longer trusts one small square
- Reported from the owner's phone: "Tonight's forecast seems a little too optimistic compared to other forecasts."
  The strip showed a star-eyed 11 PM between clouded-out hours and a "Clear 6:00 PM–8:00 PM" chip.
- Cause, measured that afternoon from GeoMet for the same spot: the HRDPS square over the spot read 5% cloud at
  11 PM while squares 15 km north, east and south read 99–100%, the 10 km RDPS read 88%, and ECMWF and ICON (via
  Open-Meteo, for comparison only) read 80–89%. The HRDPS draws single gaps in broken cloud; their place and hour
  are not predictable at 2.5 km, and the app took the one square at face value. The RDPS cloud was only ever used
  beyond the HRDPS's range.
- Now (`forecast.js`): every hour fetches the HRDPS square and the RDPS cloud. Hours where the HRDPS square is under
  50% (`AREA_BELOW`) also fetch four squares about 15 km (`AREA_KM`) north, east, south and west, averaged with it.
  `blendCloud` takes the mean of the opinions (HRDPS area or square, RDPS, and Apple Weather's cloud in the iPhone
  app via `mergeApple`, `cloudSrc: 'both'`) and sets `cloudSplit` when they are 50 points or more apart. Rows keep
  the parts in `cl: { pt, area, reg, apple }`. Cache key `fc3` → `fc4`, so old single-square copies are not reused.
- `outlook`: a split hour is not a clear hour. `hourLevel`: "forecasts disagree about cloud" takes an hour down a
  step. The hour's detail lists the parts ("76%, the average of 5% right over this spot, 64% within about 15 km,
  88% in the wider regional model") and says when the forecasts disagree.
- Same night with the fix: chip "Cloudy"; 11 PM so-so (76%); 7 PM still "good" (47%, some cloud).
- Cost: about 115 requests for a 14-hour night in place of 84 (4.6 s against about 3 s, measured once), still
  saved for 90 minutes per place and night.
- Checked: unit tests with stand-in data (233 pass) and the start screen in a desktop browser fed the real GeoMet
  numbers from that afternoon. Not checked: a live fetch by the new code itself, the iPhone app, the Apple Weather
  blend with real WeatherKit data. Whether the averages match the sky better over many nights is unmeasured.

## Build 157 (Nov 30): the home page offers "Observe your plan" and "Game your plan"
- Asked for: "On the home page should have two buttons, observe your plan or game your plan."
- With a plan made (and its session not long over), the start screen shows two buttons side by side under the
  phone strip (`planBtns`, `.planbtns`): **Observe your plan** (as before: the plan's start-up screen, then target
  by target) and **Game your plan** (new, needs two or more targets). One alone takes the full width. The single
  full-width "Observe your plan" button it replaces is still what the Plan & play screen shows.
- Game your plan is `launch('planrace')`: location and phone position are asked if unknown, the sensors start,
  star alignment runs if the telescope is not aligned (a race follows the arrows), then `goActivity` opens Play and
  calls `racePlan()`, so the plan is waiting on its Start button. Alignment skipped: the Play page, which says to
  align first. A race already set up or running is left alone, and the home page shows "Back to your race" instead.
- Checked in the browser with simulated sensors. Not checked on a phone.

## Build 156 (Nov 30): four loose ends
Asked for as a set ("clear the loose ends").
- **One spelling for Almach.** The RASC double-star list calls Gamma Andromedae "Almaak" and the bright-star list
  "Almach", and the Find list showed both. `DOUBLE_NAMES` in blurbs.js gives the double-star entry the label Almach
  (the IAU's spelling). Ids are unchanged, so saved targets and plans keep working. It was the only such mismatch.
- **Leaderboard ranking across race lengths.** `points()` in game.js was found × 100000 − time, from when every
  race had ten targets; a perfect quick race of eight ranked below any nine found. Now: the share of the targets
  found, then pace (time per target), both put on the scale of a ten-target race, so a ten-target score is exactly
  what it was and rows already on the leaderboard keep their place. A race of fewer than eight targets
  (`FULL_RACE`) is measured against eight, so finishing a two-target plan cannot top a full race. Tests added. A
  line under the leaderboard says how it is ranked.
- **Magnified planet in the eyepiece views.** Reported earlier: "Saturn in the 4 mm seems small". It is to scale.
  The full-size views (Observe, and the full-screen view) now add a small circle just inside the field showing the
  planet enlarged by a round factor (×5 at 188×, ×30 at 33× for Saturn), placed on the diagonal furthest from the
  N, E and zenith markers. The notes under the views say so. Small previews still draw planets 4× larger, as before.
- **Shorter way into a game.** Play on the Plan & play screen went to a start-up screen (optional Phone check-up,
  Blocked sky, Star alignment, then "Start the game"), and Blocked sky ran by default at a place with no map. Now
  `openPlay()` is `launch('play')`: it asks only for location and the phone position if they are not known, starts
  the sensors, runs no steps and lands on the Play page. The Play page's Align button runs alignment as a one-step
  flow and comes back to the Play page. First game: Plan & play, Play, Align (two stars), New race, Start. The old
  start-up screen for games (`launchStage 'game'`, `PATH.game`, `GO.game`) is no longer reached.
- Checked in the browser with simulated sensors. Not checked on a phone; in particular the sensor permission prompt
  now comes from the Play tap.
- The profile-page picture was retaken (its Find screen showed the old "Almaak").

## Build 155 (Nov 30): README brought up to date; the owner's name taken out of the repo
- Asked for: keep the README and the repository's About text up to date. `README.md` was rewritten to describe the
  app as it is now (five tabs named Find, Plan, Observe, Play, More; first-time set-up; the two start tiles; the
  phone positions; the full-width Observe chart; the three games; eyepiece previews with coma and the corrector
  switch; the More list). Sections that had not changed (accuracy, dome, sky correction, building, credits) were
  kept, trimmed. Three screenshots at the top come from `media/shots/`, retaken at this build.
- The owner's first name appeared in this file and as a sample name in the leaderboard field and two tests. It is
  now "the owner" here and "Alex" as the sample. It is still in the Git history.
- No change to how the app behaves apart from that placeholder.

## Build 154 (Nov 30): a coma corrector switch for the eyepiece previews
- Asked for: "make it possible to enable and disable coma corrector preview".
- Per telescope: `profile.corrector` (true while a corrector is fitted). `drawEyepiece` draws no coma for that
  telescope while it is on (eyeview.js, the same line that already skips refractors). No residual coma and no
  change of magnification are modelled.
- Two places switch it, both only for mirror telescopes (`!lensView(p)`): a "Coma corrector fitted" row in Setup
  under the focuser picture, and a "Coma corrector: on/off" button on the full-screen eyepiece view, next to
  "Open in the simulator", so the two looks can be compared on the spot. The Advanced "Coma" effect switch is
  unchanged (it turns the effect off for learning, whatever the telescope has).
- The Setup simulator works from its own sliders and still shows coma. Checked in the browser.

## Build 153 (Nov 30): coma in the eyepiece previews toned down
- Reported: "the coma feels exaggerated in the eyepiece previews. Is it reduced towards the centre and gradually
  increasing towards the edges? Could it be a bit more subtle?"
- It did grow from zero at the centre (3θ / 16N², as seen through the eyepiece), but the drawing overdid it: every
  star past about a tenth of the way out got a fan at least 0.4 glow-radii long, reaching 2.5 glow-radii at the
  edge, made of four wide, fairly solid discs. To scale, the edge of a 62° eyepiece on an f/5 mirror shows about
  14′ of coma as seen: under half a percent of the width of the view.
- `coma()` in eyeview.js now: nothing until about 2′ as seen; from there the tail's length grows smoothly from zero
  (no jump) to about 1.5 glow-radii at the edge of an f/5, never more than 1.6; and it is a faint, narrow smear on
  the outward side of the star instead of a wide fan. Still larger than life, or it would not show at all.
  Refractors still get none. Checked in the browser on the Pleiades with the 23 mm.
- From this build on, commits are made on the Mac by the assistant ("Build NNN" plus a description, same author as
  before, no co-author line); the push stays with the owner.

## Build 152 (Nov 30): constellation lines more subtle, the centremost one stronger
- Asked for: "make the constellation lines a bit more subtle", then "the centremost constellation can be a bit
  stronger, and the ones off in the periphery less intense".
- In `drawReticle` each constellation's figure is now stroked on its own. The centremost (`centreCon`: the
  constellation the middle of the chart is in, the one the line under the chart names; failing that, the figure
  whose lines pass nearest the middle) is a little brighter and thicker than figures used to be. Every other figure
  is thinner and fades with the distance of its nearest line from the middle: about half strength close in, a
  quarter at the rim (a little more in the red Night look, where they were already faint). The name tags fade the
  same way but stay readable.
- This applies to every chart that function draws (Observe, the tour, alignment, the start tile). Checked in the
  browser in the standard and Night looks.

## Build 151 (Nov 30): the sky on Observe is drawn about 20% bigger, the circle clipped by its window
- Asked for: "In the observe window make the sky a little bigger, even clipping off some edges of the viewport
  circle."
- `CHART_RF = 0.55`: on the Observe chart only, the circle's radius is 0.55 of the canvas width instead of 0.46, so
  it is a tenth wider than its window. The four edges of the circle are cut off, its arcs still show in the corners,
  and everything in the sky is drawn about 20% larger. The tour chart, the alignment charts and the start tile keep
  0.46 (`drawReticle` sets `cv._rf`; `chartRF(cv)` reads it in `labelX`, the zone edge labels and hand steering).
- Follow-ons: the "N° across" label now gives the sky across the middle of the window (a little less than the
  circle); a target inside the circle but outside the window gets the edge arrow, and that arrow stops at the
  window's edge where the rim is cut off. Automatic zoom already keeps the target at 80% of the radius, which is
  inside the window in every direction.
- Checked in the browser (sky view, mid-push, target off the chart to each side, on target). Not checked on a phone.

## Build 150 (Nov 30): the stopwatch on the Plan & play tile is gone
- Asked: "Why is there a video count up timer?", then "Remove the video counter". The small running clock in the
  corner of the Plan & play tile (`#l-clock`, `.tclock`, added in Build 134 to hint at the timed games) read as a
  video timer. Removed, with its update line in `tileTick` and the room the first two rows left for it.

## Build 149 (Nov 29): one leftover "10", and screenshots for sharing
- The Push race line on the Play page still said "Fastest to all 10 wins" (game.js `STYLES.push.desc`). A quick
  race is eight now and a plan race is however long the plan is, so it reads "Fastest to all the targets wins".
- `media/shots/` (repo root, outside `docs/` so it is not served as part of the app or copied into the iPhone
  bundle): three phone-size screenshots (start screen, Observe part way through a push, a built plan) for posts
  and the README. Taken in the browser with simulated sensors and a Toronto test location.

## Build 148 (Nov 29): the Observe chart is edge to edge all the time; the corner button is a real maximise
- Feedback on 147: "Still not using the full width. It's basically the most important view of the whole app.
  Consider what can be sacrificed to get it back to full width, or make that maximize button truly effective."
- Given up so the chart is always the full width of the screen: the side margins; the two large Turn/Tilt boxes
  (now always the two chips over the chart's bottom corners, inside `.chartwrap`); the requirement that the line
  under the chart fit above the action bar. Build 147's "Big sky" look is simply the layout now (`state.bigSky`
  and the `.bigsky` / `.skybox` CSS are gone).
- The corner button now maximises (`state.skyMax`, `setSkyMax`, `body.skymax`): while Observe shows, the top bar,
  the bottom tab bar and the name line are hidden. That is what reaches full width on a short screen.
- Messages (toasts) show at the top of the screen on Observe, so they never cover the chips.
- Measured in the browser at 390 px wide, with a target: full width (390 px) at 844, 763 and 664 px tall; at
  553 px tall 306 px, and 390 px when maximised. Not checked on a phone.

## Build 147 (Nov 29): the Observe chart as large as it goes, and "Big sky"
- Build 146 made the whole circle show by shrinking the chart; the answer was "Nope, find a creative way to make it
  as large as possible and maybe scroll the other stuff away or make it appear and disappear with a tap".
- Above the chart now: only the name, Turn/Tilt and the status line. The rating line (`#p-rate`), the check-star
  suggestion (`#waypt`) and the eyepiece buttons sit under the chart and scroll. The chart is full column width on
  a screen about 760 px tall or more.
- "Big sky": a button in the chart's top right corner (`#z-big`, `state.bigSky`, remembered, `setBigSky`). The
  chart runs edge to edge and Turn/Tilt become two chips over its bottom corners (CSS on `#tab-push.bigsky`; the
  same `.delta` elements, so `setDelta` is untouched). Works in the sky view too. The canvas note about the
  phone's accuracy is drawn above the chips in that mode (`noteY` in `drawReticle`).
- Markup: Turn/Tilt, the status line and the chart share `.skybox`; the canvas sits in `.chartwrap` with the
  button (`CHART_BOX`). `fitChart()` sets the wrap's width and side margins: the column, or the full screen width
  in Big sky, unless the space down to the action bar is shorter; never under `CHART_MIN`.
- Measured in the browser at 390 px wide, target view: normal 362 px at 844 and 763 tall, 290 px at 667; Big sky
  390 px (edge to edge) at all three, with the whole circle and the line under it above the action bar. Not checked
  on a phone.

## Build 146 (Nov 29): the sky chart on Observe always shows its whole circle
- Reported: "In the observe view the sky portion of the screen is cropped by dialogue boxes. Make the sky window
  full height of the circle." With a target chosen, the rating line, Turn/Tilt, the check-star suggestion and the
  eyepiece buttons pushed the chart down until the action bar cut the bottom of the circle off. Its size came from a
  CSS sum (`100dvh - 400px`) that no longer matched what sits above it.
- `fitChart()` now sets the chart's size from what is really on screen: as large as fits between the things above
  it and the action bar (page at the top), counting the "In Lyra · on Vega" line under it, never wider than the
  page, never under `CHART_MIN` (250 px). It runs after `renderPush`, about twice a second from `updatePush`
  (boxes above come and go), and on resize. The CSS sums remain as the size before the first fit.
- The quick eyepiece buttons (`EP_ROW`) moved from above the chart to just under it, in the sky view and the target
  view, to give the chart that height back.
- Measured in the browser, target view with the check-star box showing: 844 px tall screen 344 px chart (was 362,
  cropped); 763 px 263 px; 667 px 250 px (the minimum, needs a small scroll). Sky view: full width at all three.
  Not checked on a phone.

## Build 145 (Nov 29): Play page order: Race your plan, Quick race (eight), Messier Marathon
- Asked for: "Race your plan should be the first option under Play, then an automatically selected 8 targets, then
  the Messier".
- `renderLobby` now draws three cards in that order. "Race your plan" was a link row at the bottom of the Race card;
  it is now its own first card, with the first three target names and a main button. With fewer than two targets in
  the plan the card stays and offers "Make a plan" / "Open your plan" instead. The old Race card is "Quick race" and
  picks eight targets (`RACE_N`, passed to `pickTargets`; `pickTargets` itself still defaults to ten, which the test
  uses). Its route picture has eight points. The Messier Marathon card is unchanged, now last.
- "How you find them", Join a friend's race and the leaderboard stay in the Quick race card; the label says Race your
  plan uses the same setting.
- Wording that listed the games was reordered to match: the Plan & play hub, the start tile line, the Play stage
  line, the Plan page's Play row, the help page, README.
- Not changed, worth knowing: the leaderboard ranks by targets found first, then time (`points` in game.js). A
  perfect quick race of eight therefore ranks below any earlier score with nine or ten found, and below longer plan
  races. Left alone until asked.
- Checked in the browser (with and without a plan, aligned and not). Not checked on a phone.

## Build 144 (Nov 29): Camera forward is the first card
- Asked for: "option 3 should be option 1". `MOUNT_ORDER` now starts with Camera forward, then Flat on top, On the
  side, and the rest as before. Only the order of the cards changed: until someone answers, the app still assumes
  flat on top (the "Not chosen yet" strip says so). Checked in the browser.

## Build 143 (Nov 29): a star for each telescope on the picker cards
- Asked for: "a star for each OTA so that we don't have a refractor that almost seems upside down". In
  `mountPairSVG` the two telescopes no longer lean in to share one star: each stands straight up the page with its
  own "points here" star above it and the dotted sight line between. Checked in the browser.
- Build numbers 141 and 142 are skipped on purpose: an earlier commit (the one for Build 132) was titled with one of
  them by mistake, and this keeps commit titles from repeating. Uploads only need the number to go up.

## Build 140 (Nov 29): "On the side" shows both telescopes from the same side
- Reported: with the reflector's focuser on the right, the reflector and refractor phones were not on the same side;
  "make sure the orientations match". The reflector's "On the side" picture is its right side (focuser facing the
  viewer), but the refractor's eyepiece stuck out to the right of the picture, which is its left side. Both are now
  the right side: from there the top of the tube is to the left of the picture, so the refractor's eyepiece sticks
  out to the left, and only the near focus knob shows, face-on. The reflector's knobs in that view moved to ahead of
  and behind the focuser, matching the view from above. The two "On the side" cards say which side is shown.
  Checked in the browser.

## Build 139 (Nov 29): the reflector's focuser is drawn on the right
- Asked for: "our Newtonians have the focuser on the right side of the OTA by default; don't show the focuser on the
  left". In `scopeArt` the reflector's focuser, knobs and eyepiece (the view from above: flat on top, across, camera
  forward) moved to the right of the tube, matching Setup's "On a Skyward it is on the right". In the pair it now
  sits between the two telescopes; it clears the refractor. Checked in the browser.

## Build 138 (Nov 29): phone-position pictures redrawn, picker is a swipe row of cards
- Asked for: the "points here" star at the centre top with more space between it and the front of the tube, so the
  telescope looks some distance toward the star; larger tiles; a more obvious focuser and eyepiece ("focusing knobs
  or something"); swipe-selectable cards with room for a refractor and a Newtonian side by side (refractor: focuser
  and eyepiece at the end away from the star); the less common positions as further cards in the same row.
- Pictures (`scopeArt(refr, k)` draws one telescope with the phone on it, pointing up, tube middle at 0,0):
  `mountPairSVG(k)` puts a reflector and a refractor side by side, each turned 24.7° to aim at one star at the centre
  top, with a dotted sight line across the gap. The focuser is solid, with two knobs and the eyepiece. `mountSVG(k)`
  (the small picture in the "Phone on the scope" strips) draws one telescope: a refractor when the telescope in use
  has the eyepiece at the back (`lensView`), otherwise the reflector.
- Picker: `mountCarHTML(attr, cur)` is a scroll-snap row of seven cards in `MOUNT_ORDER` (flat on top, on the side,
  camera forward, then the two "turned round" positions and the two across the tube), titles and lines in
  `MOUNT_CARD`. `mountCarInit(root)` runs the dots and the two arrow buttons (for a mouse) and opens the row on the
  chosen card. The same row is used by the first-time question (`data-ask`, one tap answers) and by Change
  (`data-mount`). Gone: the "Top of the phone points" switch, the "Other ways" fold, the "Another way" button and the
  `'other'` answer from `wireMountAsk`/`askMount`, and `ob.other` in the first-time set-up. "No telescope yet" and
  "Not sure yet" stay under the row.
- Checked in the browser at phone and desktop width, Day and Night looks: first-time set-up, the tour, the pop-up
  from Start, Change on the start screen. Not checked on a phone: how the swipe feels in the iPhone app.

## Build 137 (Nov 29): the Observe tile shows targets being marked and steered to
- Asked for: the Observe button "a bit more obviously animated", showing "targets being indicated and navigated to".
  The tile now plays a short film on the real chart (`tileTick`, state in `tileNav`): a real object that is up (from
  `helpTargets`: the Moon, planets, bright stars) is marked with a pulsing ring and its name, or with chevrons on the
  rim when it is off the chart, and a marching dashed line runs from the cross toward it (1.1 s); the view swings to
  it (1.5 to 3.2 s by distance, eased); the ring lands under the cross, turns green and sends a pulse outward (1.7 s);
  then the next object. It replaces the slow drift of Build 134 and no longer follows the phone: it is a film of what
  the sky view does, the same with sensors on or off. With nothing suitable up it drifts as before; under Reduce
  Motion it is one still frame with a target marked. Redrawn about 16 times a second while the start screen shows
  (was 8). The chart is lifted in the tile so the cross sits clear of the caption. Checked in the browser, night and
  day clocks; not on a phone (smoothness and battery are not measured).

## Build 136 (Nov 29): phone-position wording
- Asked for: "the phone orientation wording isn't great; maybe phone camera pointed in the same direction as the
  telescope". Every position is now described by which part of the phone points the same way as the telescope; "sky
  end" and "mirror end" are gone from what the user reads (`MOUNTINGS` in model.js: `where`, `edge`, new `tile`, `label`).
  - Flat on top: "Screen up, top of the phone pointing the same way as the telescope" (or "the opposite way to").
  - On the side: "Screen facing out, top of the phone pointing the same way as the telescope".
  - "Looking along" is renamed **Camera forward**: "Phone camera pointed in the same direction as the telescope".
  - Across the tube: "Left / Right edge of the phone points the same way as the telescope".
  The strip shows the short name in bold with the description under it. The picker's switch reads "Top of the phone
  points: Same way as the telescope / Opposite way"; its pictures are lettered "points here ★" and "back end"; the
  tiles carry two or three words ("Screen up", "Camera looks ahead"). The position keys in saved data are unchanged.
  Checked in the browser; not on a phone.

## Build 135 (Nov 29): the forecast chips on one line
- Asked: should tonight's forecast still be on the home screen, and can the hour tiles fit without it looking busy.
  The hour tiles (the faces, one per hour) were on the start screen all along, in `glanceHTML`; they were missing
  from the test screenshots only because the test machine cannot reach the forecast service. What made the top of
  the screen busy was the chips wrapping to three lines (Clear, Dark now, Moon, Bortle, Seeing, Feels, Dew). They now
  keep to one line that scrolls sideways (`.gchips`, with a fade at the right edge), which lifts the hour tiles and
  the two start tiles about 70 px up the first screen. Same change on the Plan page, which uses the same glance.
  Checked in the browser with a mocked forecast; not on a phone.

## Build 134 (Nov 29): the two start tiles preview what they open
- Asked for: the home screen should suggest what comes later: Observe as a large square with a small preview of the
  dynamic sky view, Plan & play as a large square beside it with an attractive preview of a list of targets, perhaps
  animated. The tiles are now two squares (`.act.tile`, `tilePreviewHTML`, `tileTick`):
  - **Observe**: the app's own chart (`drawReticle`) on a 440 px canvas showing the real sky for this place and time,
    with a cross at the centre. Sensors on: it follows the phone (alignment, else compass). Otherwise it drifts slowly
    along the sky (0.8° of azimuth a second around 40° up). No lettering is drawn at that size (the context's
    `fillText` is switched off for the draw). Redrawn 8 times a second, only while the start screen is showing.
  - **Plan & play**: four real targets (the plan's first four when there is a plan of three or more, else
    `tonightPicks`, else a fixed four when little is up, as by day) ticked off one after another in a nine-second
    loop (CSS only), with a small stopwatch counting for the game half.
  Both stand still under the system's Reduce Motion setting. The tile captions are shorter (`TILE_SUB`); the full
  wording is still on each start-up screen. Checked in the browser, Day and Night looks; not on a phone (battery use
  of the redraw is not measured).

## Build 133 (Nov 29): Start observing lands on the sky view
- Asked for: Home → Observe → Start observing "has got to show you the sky view", with targets listed below or an
  obvious Find button. `goActivity('observe')` now opens the sky view (it used to open the Find list), the same place
  Just look around goes; the two differ only in the start-up steps. Under the sky view's chart is the "Best right now"
  row from Find (`picksHTML(true)`: the eight best for this telescope and sky, a sideways-scrolling row; tap one to go
  to it; "All targets" opens Find). The main button in the bottom bar reads "Find a target" (was "Pick a target").
  The step bar says "Skip → Sky view". Checked in the browser (simulator); not on a phone.

## Build 132 (Nov 28): two start options (Observe; Plan & play), then a playability and usability audit
- Asked for: combine Observe + Explore into one function and Plan + Play into another, two main options not four; then
  audit playability and usability. The start screen's "What are we up to?" now has two tiles (`ACTIVITIES`):
  - **Observe** ("Look around, or follow the arrows to targets"): its start-up screen is Observe's as before (phone
    strip, start-up refinements, Start observing → the steps → Find), with **Just look around** under it: the old
    Explore. It runs no steps at all (`PATH.explore = []`) and opens the sky view. With no telescope (hand-held) Just
    look around leads as the main button, above the steps.
  - **Plan & play**: a new screen on the start panel (stage `plan`) with two cards. *Plan a night*: Start planning
    (or "Open your plan"), with planning's optional checks folded under "Optional checks first". *Play*: opens Play's
    start-up screen (stage `game`: phone check-up, blocked sky, star alignment → Start the game → the Play page).
    Back from there returns to Plan & play.
- Underneath, the five destinations are unchanged (`observe`, `explore`, `plan`, `game`, `resume`), and so is the bottom
  bar inside the app (Find, Plan, Observe, Play, More): Play keeps its own tab there. The Plan page gained a "Play"
  row; the Play page already had "Race your plan".
- Planning's checks have their own switches (`checkPlan`, `skyPlan`, `seeingPlan`, `horizonPlan`), all off until
  ticked. They used to share Observe's, so "Start planning" after dark opened the steady-air check unasked; now that
  they are folded away, nothing runs that was not switched on there. Explore's old `…Explore` switches are unused.
- The help page's "Four ways to use it" is "Two ways in"; the step bar names where it is going from `DEST_NAME`.
- Audit (walked in the browser with the simulator, phone-sized, Day and Night looks: first-time set-up → tour → start;
  Observe with all steps → Find → a target → on target; Just look around; plan → Observe your plan → target; the
  Marathon; a full ten-target race to the results). Found and fixed:
  1. The race's ready and results screens opened wherever the screen before was scrolled to, often below their own
     heading and the Start button's context. Each stage of a game now opens at the top (`gamePhaseShown`).
  2. Toasts sat exactly on the bottom action bar, hiding Start / Got it / Sync for 3 to 5 s. They now sit above it.
  3. On Star alignment the guide strip drew over the action bar when the two met. The action bar is now on top.
  4. The steady-air check is on by default and ran at midday, asking about a star nobody could see; the sky darkness
     check likewise if ticked. Both are now left out while the sky is too bright (`tooBright`), and their lines say so.
  5. Leaving a game with the house button left no way back but the bottom bar. The start screen and Plan & play now
     show "Back to your race" or "Carry on with the Marathon: N found" (`openPlay`), and go straight in when the
     sensors are on and an alignment exists.
  6. (From the merge) planning's hidden checks, above.
- Audit, noted but left alone: the Star alignment page is long before it reaches the star to point at (phone strip,
  then the "right way round?" check, then the star); a newcomer's path to a first game is long (Plan & play → Play →
  Start the game → phone position → blocked sky → two alignment stars → Start the marathon), each step meaningful;
  "New race" in daylight only says "Too bright" after the tap; default leaderboard name is "Player"; about 100
  spaced dashes remain in on-screen text.
- Not tested on a phone: all of the above was checked in the browser with simulated sensors.

## Build 131 (Nov 27): first-time set-up (telescope, eyepieces, phone), no-telescope use, faster location
- First-time set-up flow (asked for: "a first time user flow that has them select and equip their telescope"; built on
  "go" with the defaults proposed). `startOnboard` / `renderOnboard` draw four short cards on the start panel, before
  the start screen, the first time the app is opened: (1) Do you have a telescope? (2) Which one: the built-in list, or
  "Mine isn't listed" (name, type, aperture, focal length; `addOwnScope`, shared with Setup). (3) Which eyepieces: tick
  from 32, 25, 23, 20, 15, 10, 9, 6, 4 mm, each shown with its magnification on that telescope, or type a size; the
  Skyward kit (23, 10, 4) starts ticked on a Skyward, nothing is ticked on any other telescope; a refractor or SCT is
  also asked about a star diagonal. An eyepiece the app does not know is given a 52° apparent field (`OB_AFOV`).
  (4) How the phone sits (the question below, without its no-telescope answer). Then a summary with "See how it
  works" and "Go to the start screen". "Not yet" at card 1 sets hand-held use and goes to the summary. Every card has
  Back and "Skip set-up for now"; each answer is written to the ordinary settings at once.
- A link to the Skyward telescopes for people with none (asked for): `SKYWARD_URL` = https://www.tentelescopes.com (the
  home page: it shows the range with Build one / Get a kit / Borrow one). Shown on the set-up summary after "Not yet"
  as a button, and as a text link in the tour's hand-held hint and on Observe's start-up note. It uses
  target="_blank" like the forecast licence link; not yet tried in the iPhone app.
- Wording: the Blocked sky start-up step said only "one slow turn with the phone, once per place"; it now says what it
  is for: "to map out which parts of the sky are visible from here: one slow turn with the phone, once per place".
- Wording: a start-up step an activity does not use said "not needed for this"; it now names the activity ("not needed
  for planning", "not needed for the game").
- Observing a plan has a proper path (asked: "what's our path to executing the plan?"; built on "go"). Start observing
  on the Plan page, and the start-screen button, now open "Observe your plan" (`openPlanStage`, stage `resume`): the
  plan's name, how many targets and which is next, the phone-position strip, and Observe's start-up steps (same
  switches as Observe, star alignment on by default), then Start observing → the steps → the next target
  (`planNext`). Back returns to the Plan page or the start screen, wherever it was opened from.
  Fixed with it: Start observing used to jump straight to the first target whenever the sensors were already on, aligned
  or not (after Explore, and since Build 128 after the tour). It now goes straight in only when the sensors are on
  AND an alignment exists. Also: a plan whose session was over, or fully ticked off, used to land back on the Plan
  page after the steps; it now goes to the first target.
  The start-screen button reads "Observe your plan: 6 targets" until something is done, then "Carry on with your plan:
  2 of 6 done". Plan's own start-up screen says of alignment "not needed for planning: you will be offered it when you
  start observing the plan". Checked in the browser (simulator); not on a phone.
- Who sees it: `state.setupDone` is set true on first load for anyone with saved data, so existing users are not asked;
  Setup has "Run first-time set-up again". Finishing also marks the welcome card as seen; skipping leaves it.
- The location question no longer pops up over the flow: `autoLocate` defers to the end of it (`ob.locate`).
- Checked in the browser: yes → own telescope (bad figures refused) → eyepieces (none ticked refused; typed size) →
  phone → summary → start screen, then the location question; reload shows no flow; Not yet → summary → tour in
  hand-held; Skip; Back; Skyward kit ticked, Orion 80ED not, with the diagonal box; run again from Setup. Not on a phone.
- The first-time user is asked how the phone will sit:
- Asked for: ask the first-time user, in very simple terms, which way the phone will be mounted before the app assumes
  anything, then apply the answer to the settings. The question (`mountAskHTML`, `wireMountAsk`): "How will the phone
  sit on your telescope?" with three pictures to tap: Flat on top (screen up, top of the phone toward the sky; the
  Skyward dock), On the side (screen facing out), Looking along it (on end, back camera toward the sky); plus "Another
  way" (the full set, with mirror end and across the tube) and "Not sure yet". One tap sets `state.mounting` and
  `state.mountSet`.
- Where it is asked: in the tour, in place of the sky chart until it is answered (so the chart never points by an
  assumed position); from Start, before any activity that points (Observe, Explore, Play), as a pop-up (`askMount`);
  and from the "Choose" button on the Phone-on-the-scope strip, which reads "Not chosen yet · Flat on top is used
  until you say" until there is an answer (`mountSet()`).
- "Not sure yet" carries on with flat on top for this run only and asks again next time. An answer to the old dock
  question (`state.dock`) or a mount check counts as an answer, so people who already use the app are not asked.
- The old "Does your telescope have a phone dock?" question at Start is gone (this one replaces it; its only effect
  was to set the position). Explore is now asked too, since it points as well. The Phone dock line in Setup is left.
- Checked in the browser (simulator): tour → pick → chart appears with that position; skip the tour → Start → pop-up →
  Another way → Looking along → carries on; Not sure yet → chart on flat-on-top → Choose → set. Not yet on a phone.

- Location was slow ("a big long pause getting a GPS fix", from TestFlight). `getGPS` asked only for a high-accuracy fix
  with nothing cached (up to 30 s; slowest indoors). It now takes two steps: a quick fix from network positioning
  (`enableHighAccuracy: false`, 8 s limit), accepted when it is no vaguer than 3 km and no older than a minute (ten
  minutes for the quiet start-up refresh); only otherwise the full GPS request as before. A kilometre of error moves a
  star by about half an arcminute, so the quick fix is ample. Messages say "Finding your location…" and, if it comes
  to the second step, "Still looking: asking the GPS…". Checked in the browser with a mocked location service (good,
  vague, stale, timed-out and blocked first answers); the speed-up itself is not measured on a phone.
- No telescope yet (asked for: "for folks that don't have a scope yet let's have an option"). The question has a fourth
  answer, "No telescope yet: hold the phone up to the sky and see what is there". It sets `state.handheld` and points
  out of the back of the phone (the same axis as Looking along), so the chart shows what is behind the phone. The
  strip then reads "No telescope yet · Held up in your hand, back to the sky"; Change offers the telescope
  positions (any of them ends hand-held), and the picker has "No telescope: I am using the phone in my hand" to go
  back. Wording follows: the tour ("Saturn is right there, behind the phone"), the Sky view ("The chart follows the
  phone"), and Observe's start-up screen says star alignment needs a telescope and points to Explore. Nothing else
  is switched off for hand-held use. Checked in the browser; not on a phone.
- Wording: the word list on the help page was headed "Words you'll meet"; now "Astronomy terms, explained" (and the two
  lines that point to the page say "astronomy terms explained").

## Build 130 (Nov 27): one phone position everywhere, and shown; tour wording
- Reported from TestFlight: the tour assumed an orientation that the other screens did not, and nothing obvious said
  which way the app has the phone mounted. Cause: the Build 129 tour chart guessed the pointing direction from how the
  phone was held (top edge, or the back when held up), while every other screen uses the position that is set
  (`state.mounting`). The tour chart now uses the set position too (`model.axis()`, and the alignment if there is one).
- The "Phone on the scope" row (picture, the position in words, Change) is now a bordered strip with a larger picture,
  and appears on: the start screen, each activity's start-up screen (not Plan), the tour under its chart, the Sky view
  and the target view under their charts, as well as Star alignment and Setup. Changing it anywhere changes it
  everywhere (and clears the alignment, as before).
- In-the-hand hint for every position (`handHint`): "point the top edge of the phone at the sky, like a TV remote",
  bottom / left / right edge, or "aim its back camera at the sky" for Looking along. Used in the tour and the Sky view.
- The tour's daytime line said "daylight or not", which read as careless. Now: "By day or behind cloud these stars are
  still there, just not visible right now" (at night: "right now, even if cloud is hiding it").
- Build numbers: the label now moves on whenever the iPhone project already carries the current number (a sync was run
  with it, so it may have been uploaded), since an upload must have a higher number than the last.

## Build 129 (Nov 27): the tour shows the real sky
- The tour shows the real sky, not numbers (asked for: "an actual image of the sky and have them navigate; if it's
  daytime just show whatever is up including the sun"). The Turn / Tilt boxes at the top of the tour (live since Build 128) are replaced by
  the app's own chart (`drawReticle` on `#hd-chart`, driven by `helpDemoTick`), following the phone: the cross in the
  middle is where the phone points, and a real object that is up is ringed as the thing to steer to (`helpTargets`:
  the Moon, then Venus, Jupiter, Saturn or Mars, then the brightest stars; 15° to 75° up, at least 20° apart, never
  within 30° of the Sun, and never the Sun itself). Within 3° for half a second: the on-target chime, "On the
  telescope, Vega would now be in the eyepiece", then the next object. By day the chart is the same, with the Sun and
  its solar-filter warning drawn when it is in view, and the caption says "By day or behind cloud these stars are still
  there, just not visible right now" (at night: "even if cloud is hiding it"). The phone points along
  its top edge (as on the tube), or out of its back when held up like a window. Direction is from the compass; with
  no compass the chart starts 25° to one side of the target; with no sensors it is a still chart of the sky around
  the target. Checked in the browser with the simulator (?sim), for a night and a daytime clock; not yet on a phone:
  whether the iPhone app starts the sensors without a question, and how steering feels in the hand.
- The build number moved to 129 in case Build 128 had already gone to TestFlight (an upload needs a higher number
  than the last one); nothing else differs from 128 but the tour's chart.

## Build 128 (Nov 27): first App Store upload, and what it flagged
- Build 127 was uploaded to App Store Connect (TestFlight) on Nov 27: the first upload. The listing "Skyward Push-To"
  exists (bundle ID com.tentelescopes.skyward, SKU skyward-pushto), individual membership.
- Snag on the way: the Organizer refused with "Team … does not have permission to create iOS App Store provisioning
  profiles". Xcode had been signed in since before the paid membership; signing out of the Apple Account in Xcode
  Settings, quitting Xcode and signing in again fixed it (the logs showed Apple's servers never refused anything).
  An Apple Distribution certificate was also created by hand (Settings → Apple Accounts → Manage Certificates).
- Apple's email after the upload: (1) ITMS-90683, missing NSLocationAlwaysAndWhenInUseUsageDescription: the location
  plug-in's code can ask for "always" location. `patch-native.mjs` now adds that message to Info.plist (the app still
  only asks while open). (2) ITMS-90725: from April 2027 uploads must be built with Xcode 27, which only runs on Apple
  silicon Macs (Apple's release notes), so the Intel Mac can upload until then; after that an Apple silicon Mac or
  Xcode Cloud is needed.
- The build label is 128 so the next upload gets a new build number.
- Wording (asked for): the welcome card and the help page opened with "Your telescope has no motors", which reads as a
  shortcoming; a first rewrite called the app "the navigator", which made the user sound like the app's helper. Now
  "Your telescope is hand-guided: you do the steering. The phone rides on the tube and shows which way to push, and how
  far, to reach the targets you have selected": the user chooses and steers, the app is the instrument. The Push-to entry in the word list still mentions motors, where it explains
  go-to telescopes.
- The tour came up with no sensors (reported from the first TestFlight install). Now the tap that opens the tour from
  the start screen (See how it works, the ? button, How this app works) also starts the sensors quietly
  (`warmSensors`): no screen change, no activity, a refusal says nothing and the Start button asks again as before.
  `startSensors` waits for a quiet start in progress and reuses the sensors it finds. On the web on an iPhone this is
  where the motion-access question now appears.
- The tour's Turn / Tilt boxes went live while the sensors are on: a pretend target 12.4° left and 3.1° up of wherever
  the phone points, counting down as the phone moves. Replaced in Build 129 by the sky chart.

## Build 127 (Nov 27): shower circles only near the peak; phone position and start-up screens
- The sky chart drew a 40° dashed circle (with sparks and two lines of text) around the radiant of every active meteor
  shower, so a minor shower two weeks past its peak (Northern Taurids, about 2 an hour) filled the chart. Now only for
  a shower near its peak and worth watching (`showerNearPeak`: at least 5 an hour under a dark sky, and within 1.5 days
  of the peak or still at half its peak rate). In 2026 that is ten showers, 2 to 10 nights each: Quadrantids Jan 1–3,
  Lyrids Apr 20–22, Eta Aquariids May 2–8, S. Delta Aquariids Jul 26–Aug 3, Perseids Aug 10–13, Orionids Oct 18–23,
  S. Taurids Oct 31–Nov 9, Leonids Nov 16–17, Geminids Dec 12–14, Ursids Dec 21–22. Showers stay listed under Find.
- The other big zone, the green "Northern lights possible" arc, still only shows while the Kp forecast puts the aurora
  within reach of the site, after dark.
- Zone edges are labelled (`edgeLabels` in `drawZones`): the name is written along the dashed line, like a contour
  label on a map ("Geminids meteor zone"; "Northern lights possible below here"), sized like the star names, first
  where the line passes nearest the middle of the chart and repeated about a label-and-a-half apart each way. So a
  stretch of edge crossing the chart says what it is even when the radiant and its label are off screen. Checked on
  the chart for Dec 13 (Geminids) at 50° and 112° across; the aurora label was not seen drawn (it needs the chart
  pointed north with a high Kp).
- Start screen says how the phone is mounted: a compact row under the location, with a small picture of the position,
  "Phone on the scope: On top, top edge to the sky end" and Change (opens the same pictures and sky-end / mirror-end
  switch in place). It is the same row as on Align and Setup (`mountRowHTML(plain)`), which now also carry the picture;
  the row is wired inside its own screen (`wireMountRow(redraw, root)`, classes `.mr-change` / `.mr-pick` instead of
  ids, since three screens can hold one). Checked in the browser: shown for every activity, switched to the mirror end
  from the start screen, Setup showed the change and switched it back.
- Start-up screen per activity (asked for: the start-up options offered as before when an activity starts). The start
  screen now has two stages (`launchStage`): the main one (sky, location, phone position, the four choices) and, on
  tapping a choice, that activity's start-up screen: its name, "Start-up refinements" as the path of stars to switch on
  or off exactly as before Build 125 (same rows and wording), ending in the Start button; ‹ Start screen goes back. The
  Start button and the folded "Before you start … Change" line are gone from the main stage (two taps to start, as
  before: choice, then Start). The house button, More and the tour return to the main stage; coming back from the
  blocked-sky map returns to the start-up screen (`showStart(true)`). Leftover styles `.go1`, `.pathd`, `.pathsum`
  are unused. Checked in the browser: all four start-up screens, a step toggled, the map and back, Start, house button.

## Build 126 (Nov 26): the tour stays on the start screen
- Reported: a first-time user who took the tour ended up in the app with the sensors off. "See how it works" (and the
  ? button) left the start screen for the help page inside the app, where the tabs at the bottom were live; tapping one
  skipped Start, and Start is the tap that switches the motion sensors on (iOS only allows it from a tap).
- Now the tour is drawn on the start screen's own panel (`renderHelp` into `#launch` when `helpFrom === 'start'`,
  class `gatehelp`): no tabs or header to wander into, and "Back to the start screen" (a bar flush with the bottom,
  `.gatebar`) or ‹ Start screen are the only ways on. Background redraws of the start screen (forecast arriving,
  location) wait while the tour is open (`renderLaunch` returns early), so it isn't wiped mid-read. From More the help
  page is still an ordinary page with the tabs.
- Checked in the browser: tour open while the forecast arrives (stays), back (start screen with the forecast, welcome
  card gone), ? button and back, help from More. Not yet on a phone.

## Build 125 (Nov 26): design and usability pass, help page, Play
Asked for: less overwhelming for a first-timer, still practical for a seasoned observer, more fun, a more enticing Play,
a basic help page, and nothing that looks more machine-made. Audited from screenshots of every main screen at phone size.
- Start screen: the Start button now sits right under the four choices. The set-up steps fold into one line
  ("Before you start: seeing check, blocked sky and star alignment · Change"; open state remembered, `state.ui.pathOpen`).
  The key to the forecast tiles folds behind "What the tiles mean" (`details.tkeyd`, `state.ui.tileKey`). A first visit
  (`!state.welcomed && !state.seenIntro`) gets a short "First time here?" card with "See how it works". A ? button beside
  the sun button and a "How this app works" row at the bottom open the help page.
- Help page (new `tab-help`, `renderHelp`, `HELP_WORDS`; also first in More): what the app is, a sample of the two
  arrows, a night in four steps, the four ways in, reading the screen (faces, dots, sun and house buttons), first-night
  tips, a glossary with where the words come from (push-to, seeing, Bortle, Messier, marathon…), and "if something
  seems off". Back returns to the start screen when it was opened from there (`helpFrom`).
- Play: "Align first" is a slim strip, not a card ahead of the games. Messier Marathon card: all 110 as a grid of dots
  (`marathonCard`: bright = in reach tonight for this scope, sky and place via `marathonList`; ringed = found tonight),
  with the count ("52 of the 110 can still be caught tonight from here"). Race card: a small route picture, the three
  styles as a segmented control (was a drop-down), "New race", "Join a friend's race", "Paste a code", and "Race your
  plan" when the plan has two or more targets (`racePlan`, shared with the Plan tab). Lobby render 15–76 ms in Chromium.
- Look (app.css, last blocks; theme.js): headings, object names and big numbers in the system rounded face
  (`--round`: ui-rounded = SF Rounded on iPhone, falls back to the system face; no font files, works offline; NOT
  visible in the Chromium checks, so unseen until it is on a phone). The one main button per screen is filled
  (`--pfill/--ptext/--pline`: gold by day, a dark red panel at Night so it adds no light; outline when disabled). The
  background is a blue dusk (the purple horizon is gone). More is a plain list with dividers, not eleven boxed cards.
  Small labels are sentence case (were capitals). Plan's location block: the two buttons side by side.
- Wording: about 35 spaced dashes on the most-seen screens rewritten as plain sentences; the status pill says "Turn
  sensors on" / "Tap to align" (was "Sensors off — tap"). About 110 remain on deeper screens.
- Fixed while auditing: (1) returning to the start screen (house button and six other places) replayed the splash's
  2.35 s fade delay, leaving it blank; `showStart()` turns the animation off after the first showing. (2) The four faces
  in the tile key were all green since Build 121 (colour by position broke when each got wrapped); now by class.
  (3) Explore said "no set-up" but ran the seeing check and blocked sky by default; it now has its own switch for every
  step, all off until ticked (`stepKey`). (4) Sliding to the Night look left the forecast tiles blue until the next
  redraw. 
- Checked in the browser, Day and Night looks: first visit, skip, each activity, folding steps, help from all three
  doors, Play, More, Plan; plus the earlier plan race, shared start (5 ms apart) and route preview. Tests pass.

## Build 124 (Nov 26): faster route preview
- Route preview 2.5× faster: 1.44 s at each stop and 0.44 s moving to the next (was 3.6 s and 1.1 s). The buttons
  read "◀ Back · Pause/Play · Next ▶" (were ‹ and ›), and Back/Next now keep it playing or paused as it was (they used
  to pause it). Checked in the browser: 4 stops in 6 s, pause holds, Next then Back returns to the same stop.

## Build 123 (Nov 26): start a race together
- Race: start everyone together. The ready screen offers "Start everyone together in: 30 s / 1 min / 2 min"; that start
  time goes into the race code (6th field, base-36 seconds; `encodeChallenge({start})`), so the QR changes and every
  phone that scans it shows "Everyone starts together at 9:00:41 PM" and a big count (0:28…), then the usual 3-2-1
  beeps end exactly on the shared moment (`startGame(at)`). Joining up to 15 s late starts at once (time counted from
  their own Go); later than that it says the group has started. A phone whose clock puts the start over 3.5 minutes
  away is told to check its clock. Relies on phone clocks agreeing (normally well under a second). Codes without a
  start time are unchanged; an older app can't read a code with one. Checked with two simulated phones: B joined by
  the code 9 s later and both stopwatches started within 54 ms. Test in plan.test.mjs.

## Build 122 (Nov 26): where a scope's numbers come from
- Setup showed the scope's source note on its own, under the focuser picture ("D150F750 primary — Skyward 150 Compact
  Sourcing Guide (Jan 2026)"), which read like a stray label. It now sits right under the aperture as "Where these
  numbers come from: …" (`scopeNote`), and the 150's note is in plain words: "Skyward 150 mirror: 150 mm across, 750 mm
  focal length (sold as "D150F750": D for diameter, F for focal length). Edit if yours is marked differently."
  Built-in scopes always show the current wording, even when the phone saved an older copy of the profile.
- Telling the app how the phone sits: a "Phone on the scope: <how> · Change" card (`mountRowHTML`, `wireMountRow`) is
  now always on the Align page and in Setup (it used to be inside "Phone mount and sensors (advanced)"). Change opens
  the pictures; picking one clears the alignment and counts as checked. All seven positions can be told to the app
  now (before, only three): three pictures (on top, on the side, camera along the tube), a "Phone's top edge points
  to: Sky end | Mirror end" switch for on top / on the side, and "Other ways" (across the tube, either way) tucked
  away. The note under the switch says why it matters: the screen doesn't rotate, and at a Newtonian you stand at the
  sky end, so top edge to the mirror end reads the right way up from the eyepiece. The pictures stay open while
  choosing (`mountRowOpen`). Checked in the browser: switch to the mirror end, camera (switch hidden), across-left
  under Other ways, and Setup showing the same.
- Race a plan with friends (Plan tab → "Race this plan with friends", next to Preview the route): makes an ordinary race
  code from the plan's targets (sync stars left out), in the plan's order, as many as the plan has, with the race
  style from Play. It opens the race's ready screen with the QR; friends at the site join with Play → Join: scan (or
  paste). Targets below 20° are skipped when the race starts, as before, and the button says how many. The ready
  screen now says "race the same N" (was always "the same 10"). Meant to be run there and then by a group; no notes
  or time window travel with it. Checked in the browser: an 8-target plan at 9 pm → race code with the same 8.
- Find: "All" is the first list and the default (was Messier, last in the row). A phone still on the old default
  switches to All once; anyone who tapped a list keeps their pick (`state.catPicked`).

## Build 121 (Nov 25): forecast legend tidied
- The key under the hour tiles wrapped in the middle of an item ("bottom: [swatch]" on one line, "light pollution" on
  the next). Each picture now stays with its word (`.qkey b`, nowrap), and the tile colours get a line of their own:
  "Tile top: [moonlight swatch] moonlight · bottom: [light-pollution swatch] light pollution". Checked at iPhone 13 width.

## Build 120 (Nov 25): globulars break into stars; "there's more to see"
- Globulars resolve into stars (new `js/globulars.js`, `gcResolve` in vis.js): Harris 2010 horizontal-branch magnitudes
  (V_HB) for the 107 NGC/IC globulars, fetched Nov 25 with the owner's OK and checked against known values (M13 14.90,
  M3 15.64, M5 15.07, M92 15.10). Brightest giants ≈ V_HB − 3. With the faintest star the scope shows in its best
  eyepiece (less 0.5 mag for the cluster's glow and extinction): reaches V_HB + 0.3 → "resolved right across its face",
  V_HB − 1.5 → "edges break into stars", V_HB − 2.7 → "grainy, a few stars at the edges", else a glow. Thresholds are a
  rule of thumb, not a published method. M13 at 60°: 80 mm suburb = glow; 150 mm dark = edges; 16-inch dark = resolved.
  Credit added under About; globulars.js added to the offline cache (sw.js). Test in plan.test.mjs.
- "There's more to see" card (`betterNightHTML`) on a deep-sky object's details: when tonight (Moon, twilight, low,
  light pollution) shows less than the scope can, says what it shows on a moonless night with the object high, from
  here and from a dark site if that adds more, and the month it's highest at about 10 pm. "First look?" when it isn't
  logged as seen. Checked: M13 at 6:45 pm tonight from Guelph with the 150.

## Build 119 (Nov 25): "Passing through" lists only what's worth a look
- Plan → Passing through (`fillEvents`): a meteor shower only when it gives 5 or more an hour at its best tonight, a
  comet or nova only when the scope can show it from here (rating better than "not visible"), anything already in the
  plan; the northern lights only when NOAA's Kp makes them possible here (the "not expected" line is gone). With nothing
  worth a look the section is hidden. Checked: Nov 25 (nothing, hidden), Dec 13 (Geminids, peak, about 14 an hour).
- Eyepiece view: switching the seeing effect on no longer spreads a double apart. The pair's spacing (want / clearance
  of the companion from the bright star's glow) now uses the star sizes without the seeing swell (`starR / bloat`);
  only the drawn glows swell and blur. Reported on Achird at 4 mm (the pair looked like it zoomed out).
- Simulator: the apparent-field (AFOV) slider now changes the size of the field circle, as it looks at the eyepiece
  (`drawEyepiece` option `afovScale`: radius × AFOV/110, so 110° fills the frame). Before, it only widened the true field
  inside a fixed circle, so everything shrank a little and the slider seemed to do nothing. Checked at 40/62/100°: the
  circle grows from 1.23° to 3.07° of sky with the target the same size.
- Simulator: always full dark. The "Sun below the horizon" slider is gone and the twilight term is 0, whatever the time
  of day (asked for in the field).
- Eyepiece view: bright nebulae (NB, CN) get an inner glow a third the size and 2 mag/arcsec² brighter than the
  average, so M42's heart still shows under a city sky. A rough rule; no sourced core surface brightness yet.
- Eyepiece view and simulator: "All off" is now a perfect night with your scope (dark sky, no Moon or twilight, clear
  air, overhead, still air, no coma, catalogue magnitudes beside the stars). It keeps the scope's light grasp; before,
  it drew every scope as a 150 mm. It looked dimmer and smaller than all on because the grey sky glow, the seeing swell
  and the coma tails were gone: stars become sharp small points on black, which is the better view.
- Wording: the simulator's "Mirror (aperture)" row is now "Aperture (main objective diameter)", right for a mirror or a lens;
  tips that said "mirror size" now say "aperture".
- Forecast with no data connection (`hourlyForecast`, `ensureForecast`, `fcStale`): one saved copy per place and night
  (key `fc3:`, by the night's last hour, cut to the hours asked for). Under 90 minutes old and online: used without a
  fetch. Offline (the phone says so, or every request failed): a copy up to 12 hours old is shown, marked "Cached 12:05"
  on the home tiles and "Cached forecast from 12:05 (no data connection)" in the outlook and hour details; older is
  dropped. With nothing saved: "No data connection" (offline) or "the forecast service didn't answer" (online).
  While the app is open a failed, cached or 90-minute-old forecast is fetched again on the next redraw (at most every
  2 minutes, the old one stays on screen meanwhile), and at once when the phone reports it is back online. Before, a
  failed forecast was never retried and an open app never refreshed. Tests: forecast.test.mjs (saved copies). Checked
  in the browser with the forecast service faked: online, offline with a copy, offline without, back online.
- Your own telescope (Setup → Telescope): "Add your telescope" opens a short form: name, type (Newtonian/Dobsonian,
  refractor, or Schmidt-Cassegrain/Maksutov), aperture and focal length, checked by `scopeErr` (aperture 20–1500 mm,
  focal length 100–10000 mm, f/2–f/30). It is saved as profile `my…` with `custom: true` and starts with the current
  scope's eyepieces. Any scope's name and type can be edited; focal length and aperture changes are checked the same
  way (refused with the reason). Own telescopes can be deleted (two taps, no pop-up); the built-in ones can't.
  `lensView(p)`: refractors and SCT/Maks share the view orientation (diagonal = upright, mirror-reversed) and skip the
  focuser picker; collimation says "Collimate your telescope" for a non-Skyward reflector and points SCT owners to their
  manual. Fixed: the star-diagonal checkbox had the same id as the sensor readout (#s-diag), so the readout never
  showed; the checkbox is now #s-diagonal. Checked in the browser: bad focal length refused, an 8-inch SCT added
  (f/10, diagonal on, no focuser picker), renamed, a 5 mm aperture refused, deleted with two taps.
- Forecast wording: "Best for …" is now "Tonight's sky conditions are best for …" on the home tiles and the outlook card
  (`skyWhose`: "Friday night's" for another night in the plan).
- Wording: every "steadiness" on screen now reads "steadiness (seeing)": the forecast sentence ("good steadiness
  (seeing)"), the hour details row (was "Seeing (steadiness)"), and the source notes under the forecast.
- Wording, to teach the term: "steady air" on screen is paired with "seeing" too. Labels: "Steady air (seeing):" (plan,
  check result, tips list, plan picker); "Seeing: eyepiece check" (was "Steady air: eyepiece check"); "Seeing (how
  steady the air is) decides how much power…"; "when the air is steady (good seeing)"; "Unsteady air (poor seeing)";
  "needs steady air (good seeing)"; planets: "As much power as the air allows: good seeing tonight". Left alone where
  "steady" isn't about the air (hold steady, a steady pace, a planet's steady light, steady diffraction rings).

## Build 118 (Nov 25): hour details controls moved to the top
- The bottom Earlier / Later / Close row still took several taps on the phone. The card now has a header: ‹ (earlier),
  the hour with its face and "N of M", › (later), ✕ (close), 48 px buttons using `fastTap`. Swiping the card sideways
  more than 50 px steps an hour; tapping outside the card closes it. Simulator: taps, swipe and close all work.

## Build 115–117 (Nov 25): hour details buttons, caps and "Seeing" wording
- Hour details card: Earlier / Later / Close were unreliable on the iPhone (a sticky button row inside a scrolling
  card lost taps to the scroll). Now the card is a column (`.hdcard`): a scrolling middle (`.hdbody`) and a fixed
  button row outside it, 50 px tall, touch-action: manipulation. Still took several taps on the phone, so the buttons
  now act on the finger lifting (`fastTap`: pointerup within 12 px; the trailing click is ignored for 700 ms, shared
  across buttons because the card re-renders) and the page behind is locked while the card is open (`html.dlg-open`).
- "stars to magnitude X" → "stars brighter than magnitude X" wherever the naked-eye limit is given.
- Dew advice, made practical (the Skyward has no finder cap): away more than about 20 minutes, cover the scope and the
  eyepieces; on a wet night a dew shield helps, and a hair dryer on low clears fogged glass.
- The forecast's steadiness is called seeing: chip "Seeing: steady / fair / unsteady", "Seeing (steadiness)" row,
  "Seeing" column; the start-up step is "Seeing: steady air check".

## Build 113–114 (Nov 25): the compass from Core Motion, like sky apps; "Align on this" asks which way you face
- Field report (Build 112): pointed at Saturn with the phone looking down the tube, "Align on this" offered Rigel.
  Cause: on iOS a web page only gets webkitCompassHeading, and the app took it as the heading of the phone's top edge;
  held up, iOS reports the heading of the back of the phone instead, so the compass guess was on the wrong side of the
  sky. Two fixes:
  1. sensors.js (web fallback): the heading is matched to the top edge or the back by tilt, then by which axis gives a
     steady offset as the phone turns (`_axisC`, `compassAxis`).
  2. `native/ios/SkyMotionPlugin.swift` (iPhone app): Core Motion attitude in the true-north frame (or magnetic +
     declination from CLHeading), sent 30×/s as east/north/up unit vectors in the phone's own axes; the matrix
     direction is told from gravity, so no convention is assumed. sensors.js `_onNative` turns that into the compass
     offset for the most horizontal phone axis and ignores webkitCompassHeading while it is coming in. Maths tested
     (`test/skymotion.test.mjs`, 21 orientations, plus the declination sign). NOT YET compiled or run on a phone.
- "Align on this": a row of eight directions; starts on the compass direction, one tap overrides; without a known
  direction no "best match" is claimed and brightness no longer decides; planets fainter than mag 3 left out.
- Phone position check before aligning (`mountCheckHTML`, `wireMountCheck`): on the Align page until the position is
  confirmed (kept 14 h per position, `state.mountOk`). Point the tube near straight up and tap Check: the setting's
  axis must read 60° or more; otherwise the side of the phone that does point up (top, bottom, left, right edge or the
  back) is named and one tap switches the setting (`setMounting`). Screen facing the sky is called out. "What am I on?"
  links to it while it is unchecked. Tested in the simulator (right setting confirmed; camera-mounted phone set as
  top-sky caught and switched).
- Screen off or locked: the compass offset is noted on hide (`sleepCompass`) and measured again on return (fresh
  samples only, up to 8 s); the difference is how far the gyro frame turned, and `model.theta` is turned back by it
  (`resumeWithCompass`, logged in align.syncs as 'compass-resume'). Without a compass reading it falls back to the old
  "centre a bright star and Sync" message. Not yet tried on a phone.
- Hour faces (`hourLevel`): cloud ≥80 % clouded out, ≥50 % so-so; otherwise great, minus one step for each of: some
  cloud (≥20 %), bright Moon up (>40 % lit), twilight (Sun above −15°), haze (transparency ≤2), unsteady air (seeing
  ≤2); two or more → so-so. Light pollution is NOT counted (Build 114, so town observers can still get the top face);
  instead each tile is coloured by the sky's light that hour (`hourSkyLight`, `tileBG`): top = Moon + twilight
  (black → dark blue → light blue → white-blue), bottom = light pollution (black → brown → pale yellow), a vertical
  gradient between them; each 0–1 from 22 to 16 mag/arcsec² added to a 22 natural sky. Red-only at Night. The bright
  Moon icon is a crescent with a glow and rays. The tooltip gives the total mag/arcsec². The tooltip lists the reasons. The
  headline face is the median hour in the clear window. Field report: a clear night with a 97 % Moon, Bortle 8 and poor
  seeing showed star-eyed faces all night while Clear Sky Chart and Astrospheric looked far less rosy.
- Tap any hour in the strip (`openHourDetail`; rows kept in `glanceRows` by strip id, one capturing click handler):
  verdict and what holds it back, cloud (and high cloud), steadiness and clear air with what they mean, darkness
  stage, Moon (% lit, height, direction), sky overhead in mag/arcsec² and naked-eye limit split into town lights and
  Moon + twilight, dew and wind (Apple Weather), planets above 10°, "Good for", the sources, and Earlier / Later.
- Cold and dew from Environment Canada (web app too): `hourlyForecast` also fetches temperature and dew point at 2 m
  and wind at 10 m (HRDPS.CONTINENTAL_TT / _TD / _WSPD, falling back to RDPS_10km_AirTemp_2m / RDPS_10km_DewPoint_2m /
  RDPS_10km_WindSpeed_10m; names and units checked live against GeoMet on Nov 25; wind m/s → km/h; cache key now fc2).
  `comfort(r)` merges with Apple Weather; `feelsLike` is Environment Canada's wind-chill formula; `coldWord` uses its
  frostbite bands. `outlook` adds `extra.cold` {feels, temp, at, dressFor = feels − 10} and a warning when it feels 5 °C
  or colder; dew now works without Apple Weather. Shown as glance chips ("Feels −9° · dress for −19°", "Dew from 9:00
  p.m."), rows in the hour card (temperature, feels-like, "Dress for about N°C: you hardly move at a telescope", dew
  advice, wind) and "Feels like / Dew gap / Wind" rows in Hour by hour. Tests added.
- WeatherKit entitlement is opt-in (`native/ios/WEATHERKIT_ON`), because signing failed without the App ID capability.

## Build 112 (Nov 24, from a night under the sky): chart zoom, labels, one-tap eyepieces, "What am I on?", align arrow
- Chart (Observe, with or without a target): by hand it zooms to 0.08° radius (ZMIN; about 10′ across), past the
  phone's accuracy if you like (the chart then says so). Automatic zoom now follows the scope (`motionZoom`, speed from
  `motion.vz`, the distance moved over the last half second): still for 0.7 s → closes in (×e^−0.5 per second) down to
  2.2× the eyepiece's field radius (or keeps the target on the chart); moving faster than 0.5°/s → widens to about
  three seconds of travel, so a nudge widens it a little and a slew a lot. Before alignment the auto zoom stops at the
  compass uncertainty (5° radius or more). Sky view now starts in auto (it was fixed at 30°). Motion is tracked before
  alignment too (from the phone's own frame).
- Text: chart text scales with the canvas (`FS = W/800`): names 30–34 px on the 800-px canvas (about 14–15 px on a
  phone; were 20 ≈ 9 px), target 38 bold, header line "N° across".
- Labels thin out with the zoom: named stars to mag 1.0 (≥30° radius), 1.8 (≥15°), 2.8 (≥7°), 4.5 (≥3°), all closer;
  planets always; Messier under 15°; others under 5°; asterism names under 12°; brightest claim space first and a
  label that would overlap another is skipped. The target is always labelled.
- Eyepieces: a row of one-tap eyepiece chips sits right above the chart (`EP_ROW`, `pickEyepiece`); the cycling button
  is gone; "Fit" became "Auto zoom" (lit when on). The eyepiece's name is written over its field circle.
- "What am I on?" (`pointedCandidates`, `openWhatsThis`): from Sky view ("Align on this" / "Sync on this") and the
  Align page. Height from gravity (±4°), direction from the alignment (±8°), else the compass (±45°), else none; bright
  candidates only (stars to mag 3, planets, the Moon), ranked by fit and brightness. Tap the right one: it becomes an
  alignment star (`addAlignStar`, moved out of renderAlign; same tilt and pair checks) or a Sync.
- Align page: a big arrow and "Raise 30° · swing 70° right" in a box that stays at the top while the page scrolls
  (`.alguide`, sticky); a ring when it should be in the finder. Before alignment left/right is the compass guess (or
  "face NE" without a compass).

## Build 111 (Nov 24): Apple Weather in the iPhone app; "Start-up refinements" is a heading
- `native/ios/SkyWeatherPlugin.swift` (Capacitor plug-in `SkyWeather.hourly({lat, lon, from, to})`): WeatherKit hourly
  temperature, dew point, humidity, total cloud, low/mid/high cloud (iOS 18+), wind and gust, visibility, rain chance,
  plus Apple's attribution (mark URLs, legal page). Registered in `MyViewController`; `patch-native.mjs` copies it in,
  adds it to the Xcode project, and writes `App.entitlements` (com.apple.developer.weatherkit) with
  CODE_SIGN_ENTITLEMENTS. Setup steps for the App ID: IOS.md step 4. NOT yet built or run on a phone.
- forecast.js: `appleHourly` (cached 90 min per place and night), `mergeApple` (Apple fields on each Environment
  Canada hour as `ap`; Apple's total cloud fills gaps, or becomes the rows outside Environment Canada's area), and
  `outlook` now returns `extra` {dew, wind, highCloud, warn[]}: dew/frost when air − dew point ≤ 2.5 °C in the clear
  window, gusts ≥ 25 km/h, median high cloud ≥ 40 %. Tests added.
- main.js: `ensureForecast` asks both (Apple only when `Capacitor.isPluginAvailable('SkyWeather')`), so outside
  Canada the iPhone app still gets a forecast; the panel shows the warnings, "Dew gap", "Gusts" and "High cloud" rows,
  and the Apple Weather mark with the "other data sources" link. Web app unchanged (no key can live in a public page).
- Light-pollution map (Your sky): zoom is continuous from about 3 km to 670 km tall (`lpH`, `LP_MIN`/`LP_MAX`), with
  pinch, mouse wheel and Closer/Wider (×2.5), drag to move (`lpC`) and "Back to me"; a line gives the map's height and,
  closer than the 5 km map squares, says the colours are smoothed and the streets are for finding your spot.
- Launch screen: "Start-up refinements" is now an h3 like "What are we up to?", with the tap-a-star note under it.

## Build 109–110 (Nov 24): alignment-star sheet, tuck-away eyepiece controls, physical sky background, pinned simulator view
- Alignment stars (sheet for a star that is only there to line up): an "Alignment star" badge by the name and a card in
  place of the eyepiece previews (`alignCardHTML`): a drawn field with one star and a centring ring, "Nothing to study
  here, and that is the point", and why it is useful (bright, easy to find, a point centres exactly, then Sync). The
  pointless "Your log" row is dropped for them.
- Full-screen eyepiece view: the controls live in a drawer (`.epz-drawer`) with a handle. Tap it or flick it down to tuck
  the controls away; the handle then says "Show controls · N effects off". The view sizes itself to the room left
  (`fit()`), growing when the drawer is tucked; choice kept in `state.ui.epzMin`. Effect chips are one sideways-scrolling
  row; explanation shortened.
- "Open in the simulator" now closes the target sheet too (it stayed on top of the simulator).
- Sky background in every eyepiece picture is now physical: the sky's surface brightness (light pollution + Moon toward
  the target via Krisciunas & Schaefer + twilight + haze) dimmed by 5·log10(7 mm / exit pupil), mapped on a log scale
  (24 mag/arcsec² black, 16 mid grey). Before, it was a narrow linear ramp on top of the theme's 25% grey floor, so the
  Moon changed it by only a few grey levels. The zoom header shows "background NN.N mag/arcsec²". Checked: dark site
  (NELM 6.5), full Moon well away from M29: 22.6 → 19.6 at 33× (clearly grey); Toronto (NELM 4): 18.9 → 18.5 (a small
  step, which is real: the Moon adds little to a city sky).
- Previews are drawn for when you will look, not for this minute (`previewTime`): a planned target at its best time
  in the session, anything else in daylight or twilight at tonight's full dark (if it is up then); the caption says
  "As it will look at 6:30 p.m.", and the full-screen view shows "at 6:30 p.m.". Route preview stops use the stop's own
  time for the sky too (`eyeEnv(tg, s.t)`): before, a daytime visit drew M57 and Capella into a daylight sky, so the
  circles came up empty.
- Deep-sky glow strength now follows the object's contrast with the sky, C = object ÷ sky surface brightness (mean
  surface brightness from magnitude over the catalogued ellipse), which magnification does not change; galaxy cores
  get their own (about 2.8 mag/arcsec² brighter than the mean). Before, it was dimmed again by the exit pupil, which,
  with the new physical background, left M57 a faint smudge at 188×.
- Route preview: the stop card (name, height, push) is now above the map, so it is never pushed under the Play bar;
  the "rim = horizon" key moved under the map.
- Simulator: the view and a one-line summary (aperture, f-ratio, power, exit pupil, field) are pinned at the top
  (`.simdock`, sticky) while the sliders scroll under it; each slider's explanation is behind an ⓘ; the full numbers
  moved to "The numbers" below the sliders; Basic/Advanced sits above the view.

## Build 108 (Nov 24): faces and hour labels on the forecast strip; clearer tips
- Forecast strip, second pass:
  - Emoji-style faces per hour (`FACEPIC`), drawn rather than real emoji so Night stays red. Filled in the `--q0…3`
    colours with dark features: star-eyed grin (great), smile (good), flat mouth (so-so), frown behind a cloud (cloud).
  - Every tile is labelled with its hour; am/pm shows on the first and last tiles and on 12a/12p.
  - The key under the strip uses the same faces.
- "Tonight in detail" (`details.more.tdetail`, start screen and Plan): no divider above it; the divider now sits below, so it reads as part of the forecast.
- Explore now offers the phone check-up as an optional start-up step (`checkExplore`, off by default): "optional — once per phone, 4 min: how far to trust the sky view". Finishing or skipping the check-up switches it off for both activities.
- The phone check-up is offered on every start-up path (Observe, Explore, Play, Plan). It's one switch, `launch.check`,
  off by default once done: "optional — once per phone, 4 min: how far to trust the arrows and the sky view".
- Steady air check after dark only: the step note reads "10 s, after dark". While the Sun is above −6° the start screen
  adds "needs stars: only possible once it is dark", and the check itself shows a short note (it needs stars, come
  back after sunset; until then the forecast or "average" is used) with "Skip for now".
- Sky darkness check: the step note reads "30 s, once fully dark". Before the Sun is 18° down, the start screen adds "needs a fully dark sky (from …)", and the "Your sky" page explains why and falls back to the light-pollution map, with the check still available as "… anyway".

- Dec 8: the working notes (this file, `AUDIT.md`, `IOS.md`, `APPSTORE-BRIEF.md`) moved from the repo root into `notes/` so the top of the repo shows only the app. Keep writing build entries here, in `notes/HANDOFF.md`. Not in `docs/`, which GitHub Pages publishes.
