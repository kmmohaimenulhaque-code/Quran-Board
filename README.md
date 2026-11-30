# Quran-Board

A minimalist, tactile, offline-first Quran recitation and memorization instrument designed around a dual-face hardware slab aesthetic. Built with React, TypeScript, Vite, and Tauri v2 for Web (PWA), Windows, macOS, Linux, Android, and iOS.

Live Web App: https://quran-board.vercel.app/

## Screenshots

<p align="center">
  <img src="screenshots/QURAN%20BOARD.png" alt="Quran-Board Face A Control Deck" width="500" /><br />
  <em>Face A (Control Deck) Matte-black hardware control deck for selecting Reciter, Madani Mushaf Page, Verse Ranges, and Repetition count, with localized labels, native numeral displays, and an MP3 slot.</em>
</p>

<p align="center">
  <img src="screenshots/QURAN%20BOARD2.png" alt="Quran-Board Face B Recitation Slate" width="500" /><br />
  <em>Face B (Recitation Slate) Scrollable, resizable Arabic recitation slate (8L / 10L / 12L / 15L) with word-by-word highlight sync, adjustable text scale (A- / A+), playback speed control (0.75x-2x), auto-follow with LIVE snap-back, and localized telemetry.</em>
</p>

<p align="center">
  <img src="screenshots/QURAN%20BOARD3.png" alt="Quran-Board 114 Surahs Index" width="500" /><br />
  <em>114 Surahs Index Full 114-Surah directory across all 604 Madani Mushaf pages with localized Surah names, native-digit search, and instant switching between Page Range Mode and Full Surah Mode.</em>
</p>

<p align="center">
  <img src="screenshots/QURAN%20BOARD4.png" alt="Quran-Board Offline Audio Manager" width="500" /><br />
  <em>Offline Audio Manager Persistent offline caching for individual Surahs or the complete 114-Surah Quran (6,236 Ayahs) per reciter, with resumable downloads and dual progress indicators.</em>
</p>

<p align="center">
  <img src="screenshots/QURAN%20BOARD5.png" alt="Quran-Board Language and Script Selector" width="500" /><br />
  <em>Language and Script Selector Persistent 13-language interface with native numeral systems (Arabic, Urdu, Bengali, Hindi, Chinese, Japanese) and full mirrored RTL layout with Nastaliq typography for Urdu and Arabic.</em>
</p>

<p align="center">
  <img src="screenshots/e929d0cf-3a3b-4860-a78e-cef65c9cbd99.jpeg" alt="Quran-Board macOS Japanese Localization" width="500" /><br />
  <em>Desktop (macOS) Japanese localization of the 114 Surahs Index, showing Page Range Mode, native Japanese labels, and full localized Surah names with Arabic script.</em>
</p>

## Core Features

- **Dual-Face Hardware Slab:** Flip smoothly between Face A (Control Deck) and Face B (Recitation Slate) via the bottom dock, right-edge hardware button, or keyboard.
- **6 Integrated Reciters:**
  1. Sheikh Muhammad Hisham
  2. Sheikh Mishary Rashid Alafasy
  3. Sheikh Mahmoud Khalil Al-Husary
  4. Sheikh Mohamed Siddiq Al-Minshawy
  5. Sheikh Abdul Basit Abdus Samad
  6. Sheikh Yasser Al-Dosari
- **Complete Mushaf Coverage:** All 114 Surahs and 6,236 Ayahs mapped across 604 Madani Mushaf pages, with Page Range Mode and Full Surah Mode.
- **Memorization & Repetition Engine:** Full-range block repetition (1-99 passes), Tajweed waqf pauses, automatic Bismillah handling on Pass 1, and pitch-preserving playback speed (`0.75x` to `2x`).
- **13-Language Localization & RTL:** English, French, Arabic, Spanish, Portuguese, German, Russian, Chinese, Hindi, Urdu (Nastaliq), Bengali, Indonesian, and Japanese, persisted automatically across sessions.
- **Offline-First Storage:** Persistent local caching for audio, Mushaf pages, language, and display settings.
- **WCAG Keyboard & Screen-Reader Accessibility:** Full keyboard control, ARIA `spinbutton` semantics, polite live-region announcements, and subtle `:focus-visible` hardware glow rings.

## Keyboard Navigation

### Face A (Control Deck)
- `1` / `2` / `3` / `4` : Jump focus directly to Reciter, Page, Verse Ranges, or Repetition
- `ArrowUp` / `ArrowDown` : Increment or decrement the focused parameter
- `ArrowLeft` / `ArrowRight` : Switch active row (on Verse Ranges, toggles `start`/`end` digits first; automatically mirrored in Arabic and Urdu RTL)
- `Tab` / `Shift+Tab` : Move focus across rows, rockers, MP3 Slot, bottom dock, and language button
- `Space` / `Enter` : Play and flip to Face B (when not focused on a button)

### Face B (Recitation Platform)
- `Space` / `Enter` : Pause or resume recitation
- `Escape` : Stop playback and flip back to Face A
- `ArrowLeft` / `ArrowRight` : Step backward or forward by 1 Ayah in the active range (mirrored in Arabic and Urdu RTL)
- `ArrowUp` / `ArrowDown` : Increase or decrease playback speed (`0.75x` to `2x`)
- `M` : Mute or unmute audio

### Drawers & Popovers
- `Escape` : Close the active drawer (`114 Surahs` / `Offline`) or language menu

## Platforms

- Web & Installable PWA (Desktop and Mobile)
- Windows (`.exe`, `.msi`)
- macOS (`.dmg`)
- Linux (`.AppImage`, `.deb`)
- Android (Signed Universal `.apk`)
- iOS (Unsigned `.ipa`)

## Local Development

```bash
# Install dependencies
npm install

# Run web dev server
npm run dev

# Run verification tests
node scripts/run-node-tests.mjs

# Type-check and build production bundle
npm run build
```
### macOS Installation (Apple Silicon & Intel)

1. Download **`Quran-Board_<version>_universal.dmg`** from the [Latest Release](https://github.com/kmmohaimenulhaque-code/Quran-Board/releases/latest) page (native Universal binary for M1/M2/M3/M4 and Intel Macs).
2. Open the `.dmg` file and drag **Quran-Board** into your **Applications** folder.
3. **Clear the Gatekeeper Quarantine Flag (First Launch):** Because this build is not signed with a paid Apple Developer certificate, macOS may show *"Quran-Board is damaged and can't be opened"*. The file is safe; macOS shows this message whenever an unsigned app carries a browser download quarantine attribute:
   - Click **Cancel** on the popup (do **not** click *Move to Trash*).
   - Open **Terminal** (`Cmd + Space`, type `Terminal`, press `Return`) and run:
     ```bash
     xattr -cr /Applications/Quran-Board.app
     ```
   - Open **Applications** and double-click **Quran-Board** to launch.

> **Alternative (Zero-Terminal Install via Safari):** Open [quran-board.vercel.app](https://quran-board.vercel.app) in **Safari**, click **File > Add to Dock** (or **Share > Add to Dock**), and click **Add** to install Quran-Board as a standalone offline Mac app with no Gatekeeper warnings.
