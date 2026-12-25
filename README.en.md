# DSH Lucid Studio (`dsh-lucid-studio`)

[简体中文](./README.md) | English

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Sister Project: agy-lucid-studio](https://img.shields.io/badge/Sister%20Project-agy--lucid--studio-0ea5e9)](https://github.com/ME262SSER/agy-lucid-studio)

Minimalist full-canvas live video & static image wallpaper bundle (`dsh.bundle`) for **DeepSeek Harness Desktop**. Combines **Liquid Glass SVG refraction**, a **bottom-left Context / Speed / Balance status dock**, and a **4-view Token & Cost Monitor Dashboard** — with zero modifications to `app.asar`.

> Sister project: If you also use **Google Antigravity 2.x**, check out **[agy-lucid-studio](https://github.com/ME262SSER/agy-lucid-studio)** for matching visuals and a shared local wallpaper library.

> [!IMPORTANT]
> **Dark Mode Strongly Recommended**: Light Mode in `v1.0.0` is currently rough with poor contrast and visual consistency — especially on DeepSeek Harness Desktop. **Please switch to Dark Mode** in DeepSeek Harness settings for the intended Liquid Glass experience.

---

## Highlights

- **Zero Core Modifications (`dsh.bundle`)**: Delivered as a standard external Cordis plugin — `app.asar` remains completely untouched.
- **Visual Wallpaper Library & HTTP 206 Range Streamer**: Drag-and-drop or multi-select import into `$DSH_HOME/dsh-lucid-studio/media` (`~/.dsh/dsh-lucid-studio/media`), 16:9 thumbnail gallery switcher, next/random buttons, delete action, and localhost HTTP `206 Partial Content` streaming.
- **Liquid Glass SVG Optics**: Chromium SVG `feDisplacementMap` edge refraction, diagonal sheen, and specular bevel highlights on static sidebar, composer, and status dock panels; scrolling chat flow, code blocks, and terminals remain blur-free and crisp tuned primarily for Dark Mode (Light Mode is still rough in v1.0.0).
- **Playback, Grading, Framing & Auto-Rotation**: Tune playback speed (`0.25x` – `2.00x`), pause/freeze frame, mute & volume, brightness/contrast/saturation, focal point (`posX` / `posY`), zoom scale (`mediaScale`), and startup or timed auto-rotation (sequential/random).
- **Bottom-Left Status Dock + Quick Studio Popover**: Docked above the Account menu in the left sidebar, showing context %, draggable auto-compact threshold, one-click compact, auto-compact toggle, decode speed, and balance. Collapses into a single-line pill and opens a Liquid Glass Quick Studio popover via the gauge button.
- **4-View Token & Cost Monitor Dashboard**: Overview, Request Logs, Tools & Timing, and All Sessions with Today / 7d / 30d / All filters and **CNY (`¥`) / USD (`$`)** currency switching, parsed locally from read-only session logs.
- **Live Translucent Settings Preview**: Adjust sliders and immediately see background and glass updates behind the translucent Settings dialog.

---

## Preview

> Demo wallpapers shown in these screenshots are for UI preview only and are not bundled in this repository.

### Live Demo (Snowy Wallpaper + Liquid Glass Sidebar + Collapsible Status Dock)
![Live Demo](./docs/assets/preview-demo.webp)

### 1. Main UI (Ocean Sunset Live Wallpaper + Liquid Glass Composer)
![Main UI - Ocean Sunset](./docs/assets/preview-home-sunset.jpg)

### 2. Main UI (Space Waves + SVG Liquid Glass Edge Refraction)
![Main UI - Space Waves Liquid Glass Refraction](./docs/assets/preview-home-space.jpg)

### 3. 4-View Token & Cost Monitor Dashboard
![Monitor Dashboard](./docs/assets/preview-monitor.jpg)

### 4. Settings Gallery & Translucent Live Preview
![Settings Live Preview](./docs/assets/preview-settings.jpg)

---

## Installation & Usage

### 1. Clone the repository

```bash
git clone https://github.com/ME262SSER/dsh-lucid-studio.git
```

### 2. Install as a local bundle into DeepSeek Harness Desktop

```bash
dsh plugin --profile desktop add file:/path/to/dsh-lucid-studio
```

> Windows PowerShell example:
> ```powershell
> dsh plugin --profile desktop add file:C:/path/to/dsh-lucid-studio
> ```

### 3. Restart & import wallpapers

Restart DeepSeek Harness Desktop, then open **Settings → DSH Lucid Studio** to import and manage your own local videos or images.

### Supported Formats

- **Video**: `.mp4`, `.webm`, `.mov`, `.m4v`
- **Image**: `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.avif`

---

## Configuration Reference

Settings persist to `$DSH_HOME/dsh-lucid-studio/settings.json` (default `~/.dsh/dsh-lucid-studio/settings.json`), and initial defaults can be overridden via Cordis `config:`:

| Key | Default | Description |
| --- | --- | --- |
| `enabled` | `true` | Enable or disable the background theme |
| `mediaPath` | `""` | Absolute path to active video or image file |
| `dimOpacity` | `0.18` | Canvas background dim scrim opacity (`0.00` – `0.85`) |
| `cardOpacity` | `0.20` | AI reply & visible process card opacity (`0.04` – `0.90`) |
| `bubbleOpacity` | `0.24` | User message bubble opacity (`0.04` – `0.92`) |
| `sidebarOpacity` | `0.20` | Left sidebar frosted opacity (`0.04` – `0.92`) |
| `composerOpacity` | `0.22` | Bottom composer frosted opacity (`0.04` – `0.92`) |
| `blurPx` | `8` | Frosted glass blur radius in pixels (`0` – `32`) |
| `borderRadiusPx` | `20` | Floating card corner radius in pixels (`8` – `28`) |
| `pauseOnModal` | `false` | Pause background playback while modals are open |
| `playbackRate` | `1.0` | Video playback speed (`0.25` – `2.00`) |
| `videoPaused` | `false` | Freeze/pause background video playback |
| `muted` | `true` | Mute background video audio |
| `volume` | `0.30` | Background video audio volume (`0.00` – `1.00`) |
| `brightness` | `1.00` | Media brightness filter (`0.30` – `1.80`) |
| `contrast` | `1.00` | Media contrast filter (`0.50` – `1.80`) |
| `saturate` | `1.00` | Media saturation filter (`0.00` – `2.00`) |
| `posX` | `50` | Horizontal focal point percentage (`0` – `100`) |
| `posY` | `50` | Vertical focal point percentage (`0` – `100`) |
| `mediaScale` | `1.00` | Media zoom scale (`1.00` – `2.00`) |
| `rotateOnStartup` | `false` | Automatically switch library wallpaper on startup |
| `rotateIntervalMin` | `0` | Timed rotation interval in minutes (`0` = off, up to `240`) |
| `rotateOrder` | `"sequential"` | Rotation order (`"sequential"` or `"random"`) |
| `liquidGlass` | `true` | Enable SVG edge refraction and specular bevel highlights |
| `refractionStrength` | `14` | Liquid Glass edge displacement strength (`0` – `40`) |
| `specularIntensity` | `0.72` | Specular rim, sheen, and button hover intensity (`0.00` – `1.00`) |
| `dockEnabled` | `true` | Show the bottom-left status dock |
| `dockCollapsed` | `false` | Collapse the status dock into a single-line pill |
| `autoCompactEnabled` | `false` | Enable automatic context compaction |
| `autoCompactThreshold` | `80` | Auto-compact context threshold % (`40` – `95`) |
| `monitorEnabled` | `true` | Show the Monitor Dashboard nav entry |
| `monitorCurrency` | `"cny"` | Default Monitor Dashboard currency (`"cny"` or `"usd"`) |

---

## Credits & Attribution

The bottom-left context status dock and 4-view Monitor Dashboard UI/UX concepts were adapted from **[hongyanmo/agy-beautify](https://github.com/hongyanmo/agy-beautify)** (MIT License, `Copyright (c) 2026 Kaora (hongyanmo)`).

See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for provenance details and the verbatim upstream MIT license text.

---

## Disclaimer

- **This is an unofficial community plugin and is not affiliated with, endorsed by, or sponsored by DeepSeek or Google / Antigravity.**
- It runs strictly as an external Cordis bundle (`dsh.bundle`) and does not modify official `app.asar` files.
- No copyrighted third-party wallpaper videos or official brand logos are included in this repository.

---

## License

Licensed under the [MIT License](./LICENSE).
