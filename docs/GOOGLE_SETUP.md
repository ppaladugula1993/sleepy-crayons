# Parent account setup (Google + Apple, no server)

The app has no backend of its own. A parent can sign in with **Google** (backup to their own Google Drive, Family Gallery as a shared Drive folder) or **Apple** (iPhone/iPad; keeps purchases on a new device). Kids never sign in; everything is behind the parental gate.

## 1. Google Cloud (same steps as your other app)
1. Google Cloud Console → create/select a project → **APIs & Services → Library** → enable **Google Drive API**.
2. **OAuth consent screen**: External, app name "Sleepy Crayons", support email, privacy policy URL. Add scopes `.../auth/drive.appdata` and `.../auth/drive.file` (both are non-sensitive, no security review needed).
3. **Credentials → Create OAuth client ID** three times:
   - **Web application** → copy the client id → `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`
   - **iOS**, bundle id `com.gpc.doodleden` → copy the client id → `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`, and its "iOS URL scheme" (`com.googleusercontent.apps.…`) → `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME`
   - **Android**, package `com.gpc.doodleden`, SHA-1 of the signing key (`eas credentials` → Android → show SHA-1; add both the upload key and the Play app-signing key)
4. Put the three `EXPO_PUBLIC_GOOGLE_*` values in EAS environment variables (they are public ids, not secrets).

## 2. Sign in with Apple
Apple Developer → Identifiers → `com.gpc.doodleden` → enable **Sign In with Apple**. The app config already sets `usesAppleSignIn`. Apple requires this option whenever Google sign-in is offered (App Review 4.8).

## 3. Optional
- `EXPO_PUBLIC_CONTENT_URL`: https folder with `catalog.json` + PNGs for extra coloring packs (Vercel Blob, any static host). See `docs/RELEASES.md`.
- `EXPO_PUBLIC_AI_URL`: only if AI Magic comes back with a server (AI is parked; the old server code is in git history under `supabase/functions`).

## What lives where
| Data | Where |
| --- | --- |
| Drawings, profiles, rules, usage | On the device (SQLite + files) |
| Backup (if the parent turns it on) | Parent's Google Drive, hidden app folder: `snapshot.json` + `art_<id>.png` |
| Family Gallery | Folder "Sleepy Crayons – Family Gallery" in the parent's Drive, "anyone with the link" can view while sharing is on |
| Purchases | RevenueCat, app user id = `google:<id>` or `apple:<id>` |
| Lock clock check | HTTP Date header from `www.googleapis.com` |

"Delete all data" deletes the backup folder contents and the gallery folder, revokes the app's Google access, signs out and wipes the device.
