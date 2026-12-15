# App Store submission notes

Everything to paste into App Store Connect, plus the checks to do first. Written Dec 14, 2026 (Build 239).

## 1. Before submitting

- [ ] Push Build 239. Wait for an Xcode Cloud build to succeed (the first since `ci_post_clone.sh` was added in Build 222).
- [ ] Install that build from TestFlight and do the **outdoor test** in section 7, on a clear night.
- [ ] In Xcode: **Product › Archive**, then in the Organizer **Generate Privacy Report**. Check that it lists `PrivacyInfo.xcprivacy` and no "missing reason" warnings.
- [ ] Open https://tentelescopes.github.io/skyward-pushto/privacy.html and check it reads right (it goes live when Build 239 is pushed).
- [x] Contact line in the privacy policy: admin@tentelescopes.com, tentelescopes.com and the Discord.
- [ ] App Store screenshots: the required slot is "iPhone with Dynamic Island (medium display)": upload `media/appstore/6.3-inch/` (1206 × 2622). `media/appstore/` holds the same six at 6.9-inch (1320 × 2868) for the optional large slot.

## 2. App information

| Field | Value |
|---|---|
| Name (30) | Ten Telescopes Push |
| Home Screen name | Ten Push (`CFBundleDisplayName`; the web app's short name too) |
| Subtitle (30) | Find stars with your telescope |
| Primary category | Education |
| Secondary category | Reference |
| Privacy policy URL | https://tentelescopes.github.io/skyward-pushto/privacy.html |
| Support URL | https://www.tentelescopes.com/skyward-push-to |
| Marketing URL | https://www.tentelescopes.com |
| Price | Free |
| Kids Category | **No.** The app is for kids and adults, but the Kids Category has much stricter rules (no outside links, no third-party services). |

**Promotional text (170):**
Clear tonight? Put your phone on the telescope and let it show you which way to push, and how far. New to all this? Beginner mode starts with your own eyes.

**Keywords (100, no spaces after commas):**
telescope,dobsonian,astronomy,stargazing,push-to,star finder,planets,moon,messier,sky map,beginner

**Description:**

Ten Telescopes Push turns your phone into a guide for a hand-pushed telescope. Put the phone on the tube, pick a target, and the app shows which way to push, and how far. A chime tells you when it is in the eyepiece.

It's made for the Ten Telescopes Skyward 150 Compact and Skyward 200, and works with any hand-guided telescope: enter your own aperture, focal length and eyepieces.

NEW TO ALL THIS?
Beginner mode starts with your own eyes. It shows you how to read the sky, helps you line up the red-dot finder in daylight, and walks you step by step to your first find. No telescope yet? Hold the phone up like a camera and see what's in the sky.

FIND
Messier, Caldwell and Herschel 400 objects, double stars, asterisms, the planets and the Moon, each rated for your telescope and tonight's sky.

PLAN
A night's tour in a sensible order, with the evening's cloud forecast, darkness times and the week's highlights.

OBSERVE
A sky chart centred on where the telescope points, with push arrows and a chime. Line up on two or three stars the first night, then one is enough.

PLAY
Race a friend to a set of targets, or try a Messier Marathon.

WORKS AT A DARK SITE
Star positions, planets, the Moon, the catalogue and the pointing maths all run on the phone, with no signal. An internet connection adds the forecast, the highlights and the aurora outlook.

No accounts, no ads, no tracking. Made in Guelph, Ontario, by Ten Telescopes. Free and open source.

**What's new (first release):** First release on the App Store.

## 3. App Privacy answers (App Store Connect › App Privacy)

"Do you or your third-party partners collect data from this app?" **Yes.** These match `ios/App/App/PrivacyInfo.xcprivacy`.

| Data type | Used for | Linked to the user | Tracking |
|---|---|---|---|
| Location › Precise Location | App Functionality (cloud forecast from Open-Meteo, Environment Canada, Apple Weather) | No | No |
| Location › Coarse Location | App Functionality (leaderboard: latitude to the nearest degree, only when Submit is tapped) | Yes | No |
| Contact Info › Name | App Functionality (leaderboard name, only when Submit is tapped) | Yes | No |
| User Content › Gameplay Content | App Functionality (leaderboard score) | Yes | No |
| Other Data › Other Data Types | App Functionality (leaderboard: telescope and phone model) | Yes | No |

Not collected: contacts, health, financial info, browsing or search history, identifiers, purchases, usage data, diagnostics, photos (pictures stay on the phone; saving to Photos is the user's choice).

## 4. Age rating

- No objectionable content of any kind.
- **User-generated content: yes.** The game leaderboard shows player names and site names. It has filtering, a report button on every row and a way to hide a player (guideline 1.2).
- No web browsing, no messaging, no gambling, no purchases.
- Expected result: 4+ (Apple may set it higher because of the user content; that is fine).

## 5. Notes for App Review (App Review Information › Notes)

> Ten Telescopes Push guides a hand-pushed (Dobsonian) telescope: the phone rides on the tube, and its motion sensors and compass (Core Motion, through our native plug-in) measure where the telescope points. No login is needed.
>
> Native features: Core Motion attitude and compass heading (SkyMotionPlugin), a camera star-finder that identifies stars in a long exposure to work out where the camera points (SkyCamPlugin, AVFoundation with manual exposure), and Apple Weather cloud forecasts (WeatherKit, SkyWeatherPlugin).
>
> To try it without a telescope, in daylight:
> 1. On the welcome screen choose "No telescope yet" (or "I'm new to telescopes" for the guided lessons).
> 2. Allow motion and location when asked.
> 3. Tap "See how it works" on the start screen: the picture follows the phone as you turn and tip it.
> 4. In Find, pick the Moon or a planet, then hold the phone up like a camera and follow the arrow until the cross sits on it.
> 5. Beginner mode › "Practice now" rehearses tonight's sky in daylight.
>
> The leaderboard (Play › Show leaderboard) filters names, and every row has ⋯ to report it or hide that player. Reports are reviewed by Ten Telescopes.
>
> Location is used to compute where objects are in the sky, and is sent without identifiers to weather services for the cloud forecast. See the privacy policy.

## 6. Export compliance

`ITSAppUsesNonExemptEncryption` is `false` in Info.plist (only the HTTPS built into iOS), so App Store Connect won't ask on each upload.

## 7. Outdoor test on TestFlight (do before submitting)

Clear night, outside, away from the car. Phone in the dock, flat on top.

1. **Fresh install:** delete the app first, then install from TestFlight. Go through "I'm new to telescopes": do the motion and location prompts appear, and does the welcome text read right?
2. **Compass:** on beginner mode's Turn step, face a direction you know (Polaris is north). Does "You're facing…" match? (A wrong reading happened once on Dec 11 and hasn't come back in later tests.) If it's wrong: note the Compass correction in Setup › Phone mount and sensors, and compare with Apple's Compass app.
3. **Figure 8:** does the "Wake up the compass" reading show a ±° figure, or nothing?
4. **Screen edges:** nothing hidden under the notch or the home bar (the Build 205 fix).
5. **Alignment:** align on two bright stars, then push to three targets. Do they land in the 23 mm eyepiece?
6. **Beginner home:** does the sky picture turn with you, and does the ⊕ rise when you tip the phone up?
7. **Forecast:** with a signal, does Tonight show the hour-by-hour cloud?
8. **Leaderboard:** post a score with a nickname, then try a rude name (it should be refused). Report a row, then check it appears in the Wix CMS (SkywardScores, challenge starting "report:"), and delete it there.
9. **Privacy link:** the start screen's Privacy policy link opens the page, and "Back to the app" returns.
10. **Offline:** airplane mode, reopen the app: the sky, Find and the chart still work.

## 8. Reports from the leaderboard

Reports are rows in the Wix collection **SkywardScores** with `challenge` starting `report:`. `title` is "REPORT: " plus the reported name, `siteName` holds the reported row's id, and `scope` its site name. Delete the reported row and the report row once dealt with. Apple expects "timely responses to concerns" (guideline 1.2).
