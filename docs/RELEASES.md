# Releasing without App Review (EAS Update)

Most changes ship in minutes, straight to phones:

| Change | How it ships |
| --- | --- |
| Screens, games, bug fixes, text, layout, built-in content (coloring pages, books, lessons) | `scripts/release.sh production "message"` — no review |
| Extra coloring packs | Upload PNGs + edit `catalog.json` on the content host — no release at all (see below) |
| New native library, permission text, icon/splash, Screen Time, app version | New store build: `eas build -p all --profile production` + submit |

## One-time setup
1. `npm i -g eas-cli && eas login`. The EAS project id is already in `app.config.ts` (`6813e97e-…`); `EAS_PROJECT_ID` overrides it.
2. Build and submit one store version with it (`eas build -p all --profile production`). From then on that build receives updates.

## Rules
- Updates only reach builds with the same app `version` (runtime version policy `appVersion`). When you bump `version` in `app.config.ts`, you must ship a new store build.
- Apple allows updating JS/assets as long as the app keeps its reviewed purpose (guideline 2.5.2). Keep everything age-appropriate: reviewers never see later updates.
- Always test on the `preview` channel first: `scripts/release.sh preview "message"` on a preview build.
- Phones check on launch (`checkAutomatically: ON_LOAD`, no waiting): the new version is used from the next launch.

## Content packs (no release at all)
The app reads `catalog.json` from `EXPO_PUBLIC_CONTENT_URL` (any https static host, e.g. Vercel Blob; see `src/services/contentPacks.ts`). Each entry adds a coloring page; its `url` must be under that same host folder:

```json
{ "version": 1, "pages": [ { "id": "pack1_dino", "title": "Dino", "category": "fantasy", "url": "https://<content-host>/pages/pack1_dino.png" } ] }
```

Pages must be 1024×1024 PNG, pure black lines on white, closed shapes. New pages are Family-only. Downloaded once and kept on the device for offline use.
