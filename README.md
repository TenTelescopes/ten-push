<h1 align="center">Ten Push</h1>

<p align="center">
  <strong>A phone app that shows you which way to push your telescope to find your target.</strong><br>
  Formerly Skyward Push-To. On the App Store as Ten Telescopes Push.<br>
  Made for the Skyward 150 and Skyward 200, and works on any telescope with a phone attached. In beta.<br>
  Free. Part of <a href="https://www.tentelescopes.com">Ten Telescopes</a> in Guelph, Ontario. Start here: <a href="https://www.tentelescopes.com/start-here?utm_source=github&utm_medium=referral&utm_campaign=start_here">tentelescopes.com</a>
</p>

<h2 align="center"><a href="https://push.tentelescopes.com/">Try it on your phone: push.tentelescopes.com</a></h2>

<p align="center">
  Open the link in your phone's browser. Nothing to install.<br>
  On a computer? Point your phone's camera at this code.<br><br>
  <a href="https://push.tentelescopes.com/"><img src="media/qr-push.png" alt="QR code for push.tentelescopes.com" width="160"></a>
</p>

<p align="center">
  <a href="https://github.com/TenTelescopes/Skyward150">Skyward 150</a> ·
  <a href="https://github.com/TenTelescopes/Skyward200">Skyward 200</a> ·
  <a href="https://discord.gg/kwv2z3wfGd">Discord</a>
</p>

<p align="center">
  <img src="media/shots/start.png" alt="Start screen" width="230">
  <img src="media/shots/observe.png" alt="Observe: part way through a push to Saturn" width="230">
  <img src="media/shots/plan.png" alt="A plan for the night" width="230">
</p>

---

The phone rides on the telescope, and the app shows which way to push, and how far, to reach the target you picked.
It is made for Ten Telescopes' **Skyward 150 Visual** and **Skyward 200 Visual**. On any other telescope, enter your
own aperture, focal length and eyepieces. With no telescope at all, hold the phone up to the sky and it shows what is there.
New to all of it? **Beginner mode** (a button on the start screen) picks the brightest, easiest things up tonight and goes
step by step: find it with your eyes, point the phone at it, then the red-dot finder, putting the phone on the telescope
and lining up. Then the arrows guide you to three easy targets, with a focus check at the eyepiece.

**Status: beta.** Try the [web app](https://push.tentelescopes.com/) on your phone; nothing to install. The iPhone app
is in TestFlight testing and headed for the App Store. We'd love to hear how it goes on
[Discord](https://discord.gg/kwv2z3wfGd).

The catalogue, star positions, planets, Moon and all the pointing math run on the phone, so observing needs no signal.
A few extras use the network when it is there: the evening forecast, this week's highlights, the aurora outlook and the
online leaderboard.

## What's in it

Five tabs: **Find**, **Plan**, **Observe**, **Play** and **More**. The header shows the telescope and the pointing
state ("Not aligned", "Synced 4 min ago").

### First run and the start screen

- **First-time set-up** asks four things in plain words: do you have a telescope, which one, which eyepieces, and how
  the phone sits on it. It can be run again from Setup.
- **Start screen**: this week's highlight at the top, like a newspaper headline with a byline (tap it to read the
  story); two tall tiles, **Observe** and **Plan & play**; **Beginner mode** and "Phone on the scope" side by side; and
  **Tonight**: one line (the forecast's verdict, when it gets dark, the Moon, the seeing) over the hour-by-hour bar,
  which opens to the details and your location.
  Each tile is a small live preview of what it leads to. Once a plan is made, two more buttons appear:
  **Observe your plan** and **Game your plan** (race it against the stopwatch).
- **How this app works**: a two-minute tour with a live sky chart you steer by moving the phone, and astronomy terms
  explained.
- Before observing or playing, the app offers the checks that matter for that activity (location, Blocked sky, Sky
  darkness check, Star alignment). Planning needs none of them; its checks are optional and off by default.

### How the phone can sit

The app has to know this to point the right way. It is asked once, shown on every screen that depends on it, and can
be changed any time; until it is chosen, the app assumes Camera forward. The picker is a swipe row of cards, each
showing a reflector and a refractor:

- **Camera forward**: the phone's camera pointed in the same direction as the telescope.
- **Flat on top** of the tube, screen up (the Skyward dock holds it this way), or **on the side**, screen facing out.
  Either can be turned round, so the top of the phone points away from the sky end.
- **Across the tube**, left or right edge ahead.
- **No telescope**: the phone in your hand, back toward the sky.

However it is held, it must sit square to the tube and must not shift when the telescope is pushed.

Feel free to print our phone dock for your own telescope, Skyward or not. The files are in the Skyward 150
[`Other Accessories`](https://github.com/TenTelescopes/Skyward150/tree/main/STL%20Files/Other%20Accessories) folder
and the Skyward 200
[`Accessories Printed Parts`](https://github.com/TenTelescopes/Skyward200/tree/main/STL%20Files/D200%20Visual%20Scope%20STLs/Accessories%20Printed%20Parts)
folder. The bridge mount is sized for the Skyward tubes, so on another telescope you may need to change it or find
your own way to attach the dock.

### Observe

- With no target it is a **sky view** that follows the telescope, with tonight's best picks underneath and a
  **Find a target** button.
- With a target, the **sky chart fills the width of the screen**. **Turn** and **Tilt** sit on its bottom corners, the
  status line ("11° to go") is above it, and everything else scrolls below. A corner button hides the app's bars for an
  even cleaner view. The chart zooms itself as the telescope moves (pinch to set it by hand), draws the eyepiece's true
  field to scale, and shows stars to magnitude 8 when zoomed in and constellation figures when zoomed out. The
  constellation you are pointing in is drawn strongest and the ones toward the edge fade.
- When the target should be in the eyepiece the screen says so, plays a chime and asks whether you saw it.
  **Centred: sync**, **Log** and previous/next stay pinned at the bottom.
- **Where am I**: a line under the chart names the constellation you are in (official IAU boundaries), any named
  asterism, and the nearest named star or Messier object.
- **Long pushes**: when the estimated error at a far target is wider than the eyepiece field, the app suggests a bright
  check star near the target to sync on first.
- **Before alignment** the chart is a labelled best guess from the compass. With no compass it still turns with the
  phone, and with no sensors at all you can drag it to look around.
- Optional **sounds**: a chime when the target enters the field, tones on Sync and Log, and ticks that speed up as you
  close in, so you can watch the sky and not the phone.

### Find

Messier (110), Caldwell (109), Herschel 400, RASC double stars (110), named asterisms (114), the planets and Moon,
bright stars, and what is passing through: meteor showers near their peak, comets and novae from a weekly highlights
feed, and the aurora outlook. **Best right now** lists what the visibility model rates Obvious or Visible for your
telescope and sky. Every row has a ●●● rating; tap one for a page saying what it is, how it will look tonight, the best
time and the best eyepiece.

### Plan

Pick when you are going out and for how long. **Build a plan for me** chooses a varied tour (a planet, a double star,
clusters, a nebula, a galaxy; mostly Obvious and Visible; about four an hour) and orders it so pushes are short, things
about to set come first. It opens with two bright alignment stars, the second near the first target, and a bright sync star
comes before each long jump. Or build your own. **Start observing**
runs the plan target by target.

**This week's highlights** lists what is worth a look in the coming week for Southern Ontario (a planet at its best, a
Moon pairing, a meteor shower, a comet), title and time only; tap one for the details and **+ Plan** to add its
target. **Build a plan for me** puts up to three of these in on its own when they are up during the session. The list comes from a small file on the website that is checked and updated every day, so it stays current
without an app update.

### Play

- **Race your plan**: your own list, against the stopwatch.
- **Quick race**: the app picks the eight best targets for your sky, telescope and time, plans a short route and times
  you. Each find is confirmed by holding the target in the eyepiece field. Three styles: **Push race** (arrows),
  **Star-hop** (chart only) and **Hybrid** (a Hint shows the arrows for 10 s at a 30 s penalty). Ranking is the share
  of the targets found first, then pace (time per target), so races of different lengths compare fairly.
- **Messier Marathon**: how many of the 110 can you find in one night? No clock; the app picks the order.

Racing with friends: the host shows a QR code and others scan it to race the same targets in the same order, offline,
with an optional shared countdown. Scores can also be posted to an online leaderboard on the Ten Telescopes site.
Results are sensor-confirmed but not cheat-proof.

### In the eyepiece

Small previews of the target in each eyepiece, drawn to scale: stars from Hipparcos to magnitude 8, deep-sky objects at
their catalogue size and angle, planets at tonight's real size. They are shown the way your telescope presents them
(from the focuser position, or a refractor's star diagonal), with N, E and zenith marked, and they account for the
Moon, light pollution, twilight, transparency, altitude and seeing. Tap one for a full-screen view where each effect
can be switched off to see what it does.

A planet is drawn to scale, which makes it very small (Saturn's rings are about 3.5% of the width of a 188× view), so
a small circle near the edge of the view shows it enlarged, labelled with how much.

A mirror telescope's **coma** is drawn as a faint outward smear on stars toward the edge of the field. Each telescope
has a **Coma corrector fitted** switch (Setup, and on the full-screen view) that draws the previews without it.

### More

- **Star alignment**: guided. The app picks bright stars at good heights and gives plain directions with a finder
  chart. Two or three stars solve how the phone is tilted against the tube; that is saved per telescope, so one star is
  enough on later nights. A wrong-star check compares the telescope's altitude, and the angle between the stars, with
  the catalogue.
- **Camera star finder**: with the phone's camera looking along the tube, a photo of the sky is matched against the
  star catalogue and used to align or sync.
- **Sky darkness check**, **Blocked sky** (trace the parts of the sky that trees and buildings hide, once per place)
  and a **Telescope simulator** (build any telescope and eyepiece, set the sky and the air, see what each changes).
- **Phone check-up and sensor tests**: a guided test, no stars needed, that grades the phone on its mount, plus four
  detailed tests (precision and drift, repeatability, level bias, sky accuracy), saved and exportable.
- **Observing log**: seen, not sure or not seen for each target; Messier count, planets, nights out and milestones;
  exports as CSV. **Back up or restore** keeps a copy of the log, plans and places.
- **Setup**: telescope (reflector, refractor, or Schmidt-Cassegrain or Maksutov), eyepieces, focuser position, coma
  corrector, phone position, azimuth source (gyro with star alignment, or compass), location.
- **Look**: one fader on every screen blends the whole app from the Day look (evening-sky blues) to Night (red on
  black). Colours live in `docs/js/theme.js`.

## Pointing and accuracy, in more detail

- **Accuracy-aware chart**: after a Phone check-up the app estimates pointing uncertainty live, from jitter, gyro
  drift × time since the last sync, slew error × distance from the last sync, and the alignment fit. The chart won't
  zoom tighter than about 3× that uncertainty, draws it as a dashed circle, says "sweep or sync" in place of "in the
  field" when the uncertainty is wider than the eyepiece, and flags eyepieces narrower than the phone can support.
- **Sky-consistency dome** (More > Star alignment): every centred object (alignment, syncs, accuracy test) is plotted
  on a dome, looking up, as truth against what the sensors said. The azimuth offset, phone tilt and gyro drift are
  removed first, so only distortion remains, drawn as a warped mesh coloured against the eyepiece field. Points that
  disagree with the rest are named, with a Remove button.
- **Sky correction** (on by default): the dome is also a lookup table that corrects the arrows. From every confirmed
  object the app refits the offset, drift and phone tilt, then keeps what is left over at each object as a table of
  local errors, blended across the sky. It needs 6 objects that agree with each other, starts a new stretch after a
  heading jump, and has to earn its place: the app replays the session and corrects the arrows only while the replay
  shows a clear gain; otherwise the card says "Standing by".
  Simulator only so far (`test/dome.test.mjs`): on a sky bent by 3° at the zenith, mean error at fresh targets went
  from 22′ to 9′ after 2 alignment stars and 8 syncs. Not yet tried on a real phone.

### How the pointing works

- Altitude comes from gravity, so it is absolute. The mount doesn't need to be level.
- Gyro azimuth has an arbitrary zero. One centred star sets the offset.
- The phone never sits perfectly parallel to the tube. Two or more stars solve that tilt by least squares, and it is
  saved per telescope.
- Gyro azimuth drifts slowly. **Sync** on anything you centre resets it. Two syncs at least 2 minutes apart give a
  measured drift rate.
- Compass mode (Setup > Azimuth source) skips alignment and uses the magnetometer plus a correction (true − magnetic).
  Gyro with star alignment is the recommended mode and is usually more accurate.
- Near the zenith the phone is vertical and azimuth readings become unstable. Every phone-sensor push-to has this
  limit.

## Build the iOS and Android apps

The web app is served by GitHub Pages from `docs/`, at the custom domain in `docs/CNAME`. The old
tentelescopes.github.io/skyward-pushto address forwards to it. The iPhone app is the same code in a Capacitor shell.
Most checking so far has been in a desktop browser with simulated sensors; [`notes/HANDOFF.md`](notes/HANDOFF.md)
records, build by build, what was and was not tried on a real phone.

You need Node 20+, then **Xcode** on a Mac for iOS and **Android Studio** for Android.

```bash
npm install
npm run native:add      # creates ios/ and android/, copies the Capacitor runtime, applies permissions/portrait/keep-awake
npm run native:icons    # app icons + splash from assets/icon.png
npm run ios             # opens Xcode: pick your team under Signing, then Run on a device
npm run android         # opens Android Studio: Run, or Build > Build APK(s)
```

After changing anything in `docs/`, run `npm run sync` (or `npm run ios:sync` for iOS only).

`scripts/patch-native.mjs` adds the motion and location usage strings (iOS), location permissions (Android), portrait
lock and a keep-screen-on flag, and sets the iOS build number from the `Build NN` label in `docs/index.html`. It is
safe to run repeatedly. Only the iPhone app is being built and tested at the moment.

### Desktop testing

`npm run serve`, then open `http://localhost:8080/index.html?sim=1` and choose **Simulate sensors**.
The arrow keys move the simulated telescope (Shift for fine moves). In the console, `sim.drift` (°/min), `sim.noise`
(°) and `sim.trueOffset` (°) change its behaviour.

## Tests

`npm test` runs the unit tests in `test/`: pointing math and alignment recovery for the phone positions, the dome and
sky correction, constellation lookup, planning, the games and their codes, the eyepiece model, the forecast parser and
more. They do not exercise the screens.

## Rebuilding the catalog

`tools/build_catalog.py` regenerates `docs/data/catalog.js` from OpenNGC and the PiFinder catalog lists:

```bash
git clone --depth 1 https://github.com/mattiaverga/OpenNGC ../data/OpenNGC
git clone --depth 1 https://github.com/brickbots/PiFinder ../data/PiFinder
npm run catalog
```

## Project notes

- Working notes are in [`notes/`](notes/): `HANDOFF.md` is the build log (one entry per build saying what was asked
  for, what changed and how it was checked), `IOS.md` has the Xcode and Capacitor steps for the iPhone app,
  `AUDIT.md` is the Build 73 usability audit and `APPSTORE-BRIEF.md` is the brief for the pre-App-Store review.
- Each build bumps the label in `docs/index.html` ("Build NN · Mon DD") and the cache name in `docs/sw.js`.
- `media/shots/` holds phone-size screenshots used here and in posts. It is outside `docs/` so it is not part of the
  app. The scripts that take them are in `tools/shots/`.

## Part of Ten Telescopes

- **Hardware:** the [Skyward 150](https://github.com/TenTelescopes/Skyward150), the [Skyward 200](https://github.com/TenTelescopes/Skyward200) and the [2 inch focuser](https://github.com/TenTelescopes/Ten-Telescopes-2-Inch-Focuser), free to build. Ten Telescopes kits, sold at [tundra3d.ca](https://tundra3d.ca/?utm_source=github&utm_medium=referral&utm_campaign=readme), have the optics and hardware. You print the parts or have them printed.
- **Software:** [Ten Push](https://github.com/TenTelescopes/ten-push), a free phone app that shows where to point the telescope. Made for the Skywards, and works on any telescope with a phone attached. In beta. [Try it on a phone](https://push.tentelescopes.com/).
- **Documentation:** a step by step manual for each design, and a Teacher Edition for classes and clubs.
- **Community:** people who have built these answer questions and share their builds on [Discord](https://discord.gg/kwv2z3wfGd).

Start here: [tentelescopes.com](https://www.tentelescopes.com/start-here?utm_source=github&utm_medium=referral&utm_campaign=start_here)

## Credits and licences

- App code: MIT (see `LICENSE`).
- Astronomy Engine © Don Cross, MIT (`docs/vendor/astronomy-engine.LICENSE`).
- Deep-sky data from OpenNGC © Mattia Verga, CC BY-SA 4.0. `docs/data/catalog.js` is a derived work under the same licence.
- The Caldwell, Herschel 400, RASC double-star and bright-star selections were compiled from the PiFinder project's `astro_data` files.
  Only identifiers, positions and numeric data were taken; no descriptive text.
- QR codes: qrcode-generator © Kazuhiko Arase (MIT); jsQR (Apache-2.0).
- Star field: Hipparcos main catalogue (ESA 1997), stars to V 8.0 with proper motion applied to J2000.
- Constellation figures: Stellarium 'modern' sky culture. Constellation boundaries: IAU (B1875). Named asterisms: Saguaro Astronomy Club asterism list v3.2 (names, positions and sizes only).
- Forecast data: Environment and Climate Change Canada open data (see the licence link shown with the forecast in the
  app). Cloud is averaged over two of its models and the area around you, so one lucky gap is not called a clear hour.
  It covers North America from the Arctic to northern South America and the Caribbean, plus Greenland, Iceland, the UK
  and Scandinavia. Everywhere else, cloud, temperature, dew and wind come from [Open-Meteo](https://open-meteo.com/),
  with clear air estimated from the humidity high up and no seeing forecast.
- Scope specs come from the TenTelescopes Skyward150 and Skyward200 repositories (CC BY-NC 4.0).
