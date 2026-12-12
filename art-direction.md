# Art Direction — "Secret Base" Strategy Desk

> Permanent design spec. Every component, asset and copy decision is checked against this file.
> If something here is wrong, change this file first, then the code.

---

## 1. Owner & Positioning

| | |
|---|---|
| **Owner** | Vedant Mazumdar |
| **Line** | *"I turn consumer behaviour into strategy."* |
| **Programme** | PGP in Sports Management & Gaming (SMG), Masters' Union, Gurugram |
| **Targeting** | Marketing roles in **gaming, esports and sports business** |
| **Proof style** | Ventures, live consulting wins and shipped AI builds — shown, not listed |

The site is the pitch. A recruiter should leave knowing three things in under 60 seconds:
1. He thinks like a marketer (frameworks, STP, unit economics, CX indices).
2. He ships (two live ventures, a D2C brand that did ₹4L, deployed AI tools).
3. He *is* the gaming audience (Ascendant 3 Valorant IGL, tournament winner).

---

## 2. Concept

A nostalgic **1990s / early-2000s gamer's secret base**: a warm wooden desk at night, lit by
a CRT glow and a desk lamp. A Trinitron-style TV, a front-loading NES-style console, a wired
controller, and a shelf of five cartridges. Each cartridge is a case study. You don't scroll a
portfolio — you **boot** it.

The tone fuses three worlds:
- **Retro console nostalgia** — plastic, scanlines, chunky buttons, cartridge labels.
- **Indian gaming culture** — Hinglish asides, ₹ pricing, Valorant/BGMI-era esports, IPL Auction energy.
- **Strategy craft** — every cartridge reads like a mini consulting deck: Challenge → Strategy → Outcome.

**Anti-goals:** no SaaS hero sections, no card grids, no gradient blobs, no glassmorphism,
no generic "Hi, I'm…" headers, no stock icons. Nothing that looks template-generated.

**Originality note:** all hardware is *inspired by* the era, not a replica. Use original
wordmarks (see §6) — never real Sony/Nintendo logos, names or trade dress on the rendered page.

---

## 3. Hero Objects (pure 2D: HTML / CSS / SVG / JS — no Blender, no Three.js)

### 3.1 CRT TV — `src/components/CrtTv`
- Deep, slightly rounded charcoal bezel with layered box-shadows for depth; faint plastic grain (SVG noise filter).
- Speaker grille (repeating radial dots), original wordmark, `CH−` / `CH+` buttons, power button with glowing LED.
- **Screen stack** (bottom → top): content → scanlines (repeating-linear-gradient) → RGB-mask hint →
  vignette (radial) → curved-glass glare (skewed radial highlight) → OSD.
- **OSD:** green/amber pixel-LED text, e.g. `AV-1 · VEDANT MAZUMDAR`, cartridge code `PRJ-02`, slide counter `2/3`.
- **Power-on:** dark → thin horizontal line → vertical expand with brightness overshoot → settle (≈600ms).
- **Power-off ("spot-killer"):** image collapses vertically into a bright white horizontal line →
  line shrinks to a centre dot → dot fades (≈550ms total).

### 3.2 Console — `src/components/NesConsole`
- Two-tone grey shell (light top, darker lower band), signature dark vertical vent/ridge stripe.
- `POWER`, `RESET`, `EJECT` buttons; red power LED.
- **Flip-up lid:** CSS 3D `perspective` on the parent, `transform-origin: top center`, `rotateX(-70deg)` open.
  Opens on click and when a cartridge is dragged over the bay. Inner bay is dark with connector pins.

### 3.3 Controller — `src/components/Controller`
- Rectangular two-tone body, wired (SVG cable curving back to console).
- Hover: subtle 3D tilt toward the viewer (`rotateX(8deg) translateY(-4px)`), soft shadow grows.
- Tactile press states (inset shadow, 1–2px depression) on **D-pad, Select, Start, B, A**.
- Mapping: `◀/▶` prev/next slide · `▲/▼` cycle cartridge on shelf · `A`/`Start` boot / confirm ·
  `B` back · `Select` eject.

### 3.4 Cartridges — `src/components/Cartridge`
Five physical cartridges, each with grip ridges, an end-label and a code stamp. Drag-and-drop
**or** click to insert. Insert sequence: lid opens → cart snaps in → lid closes → 8-bit boot →
slides load.

---

## 4. Cartridge Library (`src/data/projects.js`)

| Code | Title | Role | Label colour |
|---|---|---|---|
| `PRJ-01` | PEPPERFRY CX | 1st Runner Up · Team Pitch Lead | Tangerine |
| `PRJ-02` | PLAYLEAD AI | Founder & Builder | Electric teal |
| `PRJ-03` | GAMECRAFT ACADEMY | Founder | Arcade violet |
| `PRJ-04` | AFTERHOURS | Co-Founder | Ambient amber |
| `BIOS` | VEDANT.EXE | About · AI Builds · Contact | Phosphor green |

Each holds three slides. Content is the source of truth in `projects.js`; components never hard-code copy.

---

## 5. Palette

| Token | Hex | Use |
|---|---|---|
| `room-night` | `#14110f` | Wall / background |
| `desk-walnut` | `#5a3a24` | Desk top |
| `desk-edge` | `#3a2416` | Desk front edge, shadows |
| `lamp-warm` | `#ffb86b` | Warm light pool, highlights |
| `plastic-light` | `#cfccc4` | Console top shell |
| `plastic-mid` | `#9e9b93` | Console lower band, controller |
| `plastic-dark` | `#2b2a28` | TV bezel, vents |
| `crt-black` | `#0b0f0c` | Unlit screen |
| `phosphor` | `#7dffa1` | OSD / boot text |
| `phosphor-amber` | `#ffcf5a` | Secondary OSD |
| `led-red` | `#ff3b2f` | Power LEDs |
| `ink` | `#f4ead8` | On-screen body copy (warm white) |

Cartridge label accents: Tangerine `#ff7a2f` · Teal `#18d4c4` · Violet `#8f5bff` · Amber `#ffb000` · Green `#39e36b`.

Light model: one warm key light top-left (desk lamp), cool fill from the CRT. Shadows fall
down-right and are warm-tinted, never pure black.

---

## 6. Typography

- **Pixel / OSD:** `"Press Start 2P"` (Google Fonts) — OSD, boot screens, cartridge codes only. Never for paragraphs.
- **Screen body:** `"VT323"` — slide copy on the CRT, large sizes (22–28px) for legibility.
- **Physical labels / UI chrome:** `"Space Grotesk"` (700, tight tracking, uppercase) — button labels, top bar.
- Original hardware wordmarks: TV = **"TRINIBASE"**, console = **"SECRET BASE ENTERTAINMENT SYSTEM"**.

---

## 7. Materials & Texture

- Plastic: flat base colour + 1–2% SVG `feTurbulence` grain + inner highlight on top edges.
- Glass: radial glare + 2–4% white sheen gradient; never fully opaque.
- Wood: layered linear gradients for grain, plus a soft lamp pool radial.
- Paper props (Step 4 assets): slight rotation (−6° to +6°), warm drop shadow `0 12px 24px rgba(30,15,5,.45)`.

---

## 8. Motion

| Interaction | Duration | Easing |
|---|---|---|
| Button press | 80ms down / 140ms up | `ease-out` |
| Controller tilt | 250ms | `cubic-bezier(.2,.8,.2,1)` |
| Lid open / close | 320ms | `cubic-bezier(.3,1.4,.5,1)` (slight overshoot) |
| Cartridge snap | 260ms | `cubic-bezier(.5,0,.2,1)` |
| CRT power-on | ~600ms | stepped keyframes |
| CRT power-off | ~550ms | stepped keyframes |
| 8-bit boot screen | 1.2–1.6s | `steps()` |
| Slide change | 180ms static-flicker | `steps(3)` |

Respect `prefers-reduced-motion`: replace tilts/flicker with simple fades, keep the spot-killer as a fade.

---

## 9. Layout & Responsiveness

- **Desktop (≥1024px):** TV centre-left and dominant; console + controller in front on the desk;
  cartridge shelf on the right; props on the wall behind.
- **Tablet (640–1023px):** TV full width; console + controller row below; shelf as a horizontal rack.
- **Mobile (<640px):** TV first (fills width), cartridge rack horizontally scrollable beneath,
  console compact, controller shown as a simplified pad. Tap-to-insert is primary; drag is a bonus.
- Props hidden or reduced on mobile so nothing crowds the TV.

---

## 10. Interaction & Accessibility

- Three input paths, all equal: **on-screen CRT buttons**, **controller**, **keyboard**
  (`←/→` slides · `↑/↓` cartridge focus · `Enter` boot/confirm · `Esc` eject/back).
- Every button is a real `<button>` with an `aria-label`; cartridges are focusable and insertable with `Enter`.
- Slide content is real text in the DOM (screen-reader and recruiter-skim friendly), not baked images.
- A visible "skip the game" link exposes plain contact info for anyone in a hurry.
- SFX off by default until first interaction; toggle in top bar (Step 4).

---

## 11. Asset Locations

- Reference photos: `references/`
- Props (`public/assets/props/`, WebP): `poster.webp` (tournament poster, wall), `postcard.webp`
  (California postcard, pinned on wall), `igl-sticker.webp` (on the TV corner), `mixtape-lp.webp` (LP on desk).
  Wall + desk props show at ≥1200px only; the sticker shows everywhere.
- Cartridge covers (`public/assets/covers/`, 4:3 WebP, drawn bezel cropped off): `pepperfry`, `playlead`,
  `gamecraft`. Shown as an arcade title screen after boot (A / Start / → / click to begin); the TV OSD hides
  over them because the art has its own HUD. Carts without `cover` in `projects.js` boot straight to slides.
- Untouched originals of every uploaded image: `references/originals/`. The web copy of the poster has a
  third-party console wordmark painted out (see §2 originality note).
- Sound effects: `public/assets/sfx/` — `tv-power.mp3` (power-on), `tv-power-off.mp3`
  (power-off: the click-off at the end of the same Suno take, 1.97–2.30s), `lid-flip.mp3`, `cartridge-insert.mp3`
  (insert + eject), `button-click.mp3`. Trimmed to one hit each, faded, peak-normalised, artwork stripped;
  untouched originals in `references/originals/sfx/`. The boot chime stays synthesized.

---

## 12. Build Roadmap

1. ✅ Spec + scaffold
2. ✅ Hardware: CRT TV, console with flip-up lid, controller
3. ✅ Cartridge shelf, drag/click insert, boot sequence, slide player, synthesized SFX
4. Props, custom `.mp3` SFX (auto-override the synth), Vercel deploy

**Sound:** `src/hooks/useRetroAudio.js` plays the recorded MP3s (preloaded and decoded at page
idle, before any click) and falls back to Web Audio synth recipes if a file is missing or still
loading. To add a recording, put it in `public/assets/sfx/` and map it in `FILES`. SFX default ON
(unlocked on first gesture), preference saved in localStorage.
