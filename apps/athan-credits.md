# Athan app — asset credits and licences

## Adhan screen background (3.16+)

- In the APK: `assets/mosque_adhan.jpg` — 1080×2340 JPEG, 164 KB. Composed from the photo below:
  the photo fills the frame (centre crop, 9:19.5), then darkened with a top-to-bottom scrim so the
  white text stays readable.
- Photo: **"Side view of Sultan Omar Ali Saifuddien Mosque; 2009.jpg"**
- Author: **Bernard Spragg. NZ** (Christchurch, New Zealand)
- Licence: **CC0 1.0 — Public Domain Dedication** (no attribution required; credited here anyway)
- Source: https://commons.wikimedia.org/wiki/File:Side_view_of_Sultan_Omar_Ali_Saifuddien_Mosque;_2009.jpg
- Subject: Sultan Omar Ali Saifuddin Masjid, Bandar Seri Begawan, Brunei

## Adhan audio shipped in the app (3.14 through 3.16)

- In the APK: `res/raw/adhan_aqsa.mp3` — 1,132,285 bytes, full adhan (~3 minutes)
- Label shown in the app's sound picker: «أذان المسجد الأقصى — ناجي قزاز — Assabile.com»
- Source: Assabile.com
- Licence: **not established.** The site states no licence for the recording and no other source
  ties it to a licence. Recorded as a known gap, not as a cleared asset. The file is bundled inside
  the APK (not fetched at runtime), so it ships with every install from GitHub Pages. If the app is
  ever distributed beyond personal use, replace it with the CC0 file below or get permission.

## CC0 replacement kept in this repo, not shipped in the APK

- File: `apps/athan-adhan-cc0-aqib-azeez.mp3` — 1,448,294 bytes, 86.5 s, MP3 134 kbps
- Commons title: "The Adhan - Muslim Call to Prayer - Aaqib Azeez.mp3"
- Author / uploader: **Atcovi** (own work); reciter named in the file title: **Aaqib Azeez**
- Licence: **CC0 1.0 — Public Domain Dedication**
- Source: https://commons.wikimedia.org/wiki/File:The_Adhan_-_Muslim_Call_to_Prayer_-_Aaqib_Azeez.mp3
- Note: 86 seconds, so a shortened call rather than the full ~3 minute adhan.

### Swapping the adhan audio (one file)

1. Replace `res/raw/adhan_aqsa.mp3` with the new recording, keeping the resource name (or add a new
   `res/raw` entry and point the bundled sound entry in `AdhanSounds` at it).
2. Update the label in `AdhanSounds` so the sound picker and the adhan notification name the new reciter.
3. Nothing else changes: `AdhanService` plays whatever `Prefs.soundFor(prayer)` returns and
   `AdhanPlayer` opens the raw resource by id.
