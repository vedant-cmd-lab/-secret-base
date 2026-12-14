# Art Direction — "Secret Base" Strategy Desk

> Permanent design spec. Every component, asset and copy decision is checked against this file.
> If something here is wrong, change this file first, then the code.

---

## 1. Owner & Positioning

| | |
|---|---|
| **Owner** | Vedant Mazumdar |
| **Line** | *"I build and market things for gaming, esports and sports. Looking for Founder's Office and marketing roles."* |
| **Programme** | Sports Management & Gaming, Masters' Union, Gurugram (Class of 2027) |
| **Targeting** | **Founder's Office** and **marketing** roles in gaming, esports and sports |
| **Proof style** | Case competitions, live builds and a venture — shown, not listed ("Career Mode 2026–27") |
| **Stats** | 6 Matches on record · 8 Achievements unlocked · 14 Skills in loadout · Valorant Ascendant 3 (IGL) |

Name, line, bio, stats and contact links live in `profile` in `src/data/projects.js` and feed the top bar,
the CRT menu status bar, the BIOS cartridge and the "Skip the game" section, so they never drift apart.

The site is the pitch. A recruiter should leave knowing three things in under 60 seconds:
1. Marketing thinking (case wins judged by a CRO, a GTM machine, consumer-behaviour research).
2. Shipping (PlayLead AI and Aaj Kya Pehnu are live; AgentGuard was built in 3 hours).
3. Being the gaming audience (Ascendant 3 Valorant IGL, college tournament winner, VenroX channel).

---

## 2. Concept

A nostalgic **1990s / early-2000s gamer's secret base**: a warm wooden desk at night, lit by
a CRT glow and a desk lamp. A Trinitron-style TV, a front-loading NES-style console, a wired
controller, and a shelf of eight cartridges. Each cartridge is a case study. You don't scroll a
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
- **OSD:** green/amber pixel-LED text, e.g. `AV-1 · VEDANT MAZUMDAR`, cartridge code `MATCH-03`, slide counter `2/3`.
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

| Code | Title | Badge · Role | Label colour | Cover |
|---|---|---|---|---|
| `MATCH-01` | ONE8 ONE DAY CHALLENGE | TOP 8 · Case Competition | Signal red | `cover-one8.webp` |
| `MATCH-02` | PEPPERFRY CX | 1ST RUNNER-UP · Case Competition | Tangerine | `cover-pepperfry.webp` |
| `MATCH-03` | PLAYLEAD AI | LIVE · Build | Electric teal | `playlead.webp` |
| `MATCH-04` | GAMECRAFT | IN PROGRESS · Venture | Arcade violet | `cover-gamecraft.webp` |
| `MATCH-05` | SOULTIED GTM | SUBMITTED · Build · Case Union 4.0 | Bubblegum pink | — |
| `MATCH-06` | AGENTGUARD | 3-HOUR BUILD · Buildathon | Sky blue | — |
| `SIDE-Q` | SIDE QUESTS | Builds & Channel | Amber | — |
| `BIOS` | PLAYER PROFILE | Origin, Loadout & Achievements | Phosphor green | — |

Slides can be plain copy, a labelled list (`items`, optionally a two-column `grid`), skill `chips`, and
`links` (http links open in a new tab with `noopener noreferrer`). Carts without a cover boot straight to slides.
A slide can also be a **deck page** (`deck: { src, alt, page }`): the real competition deck shown on the
tube with the CRT glass over it. A / Enter / click opens it full screen (`DeckViewer`); ← → keep moving through
the cart's slides, and Esc / Enter / ✕ close it. MATCH-01 and MATCH-02 carry four pages each, placed between
the copy slides so the story reads Brief → deck cover → pitch/strategy → evidence pages → Result.
The "Skip the game" footer lists every cart with deck pages under **Case decks**; *View deck* opens the same
viewer paging through that deck's pages only, without touching the console's state.
The wall shelf (≥1200px) holds three per plank (3 · 3 · 2); below that the desk rack is one row that scrolls sideways.
Content is the source of truth in `projects.js`; components never hard-code copy.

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

### 7a. Lighting & grounding (craft pass)
- **Lamp + falloff:** the wall (`.scene`) and desk carry a warm lamp pool top-left and a radial vignette, so
  the room's edges fall into shadow. Lighting lives in surface backgrounds, never in an overlay, so it can't
  cover controls or the dragged cartridge.
- **Screen spill:** while the TV is on, `.tv-wall-glow` lights the wall around the set and `.desk-glow`
  reflects in the varnish in front of it. Both use `--screen-glow` (a registered `@property` colour): blue
  for NO SIGNAL, phosphor green for the menu, the inserted cartridge's label colour while it plays.
- **Crevice:** a dark ambient-occlusion band where the desk meets the wall (`.desk` background + `::before`).
- **Two-layer shadows everywhere:** each object has a tight, dark contact shadow where it touches its surface
  plus a softer, wider ambient shadow (TV feet, console, controller, cable, cassette, poster, postcard,
  sticker, shelf planks, each cartridge).
- **Plastics:** matte charcoal TV with stepped bezel bevels, recessed tube, etched aluminium badge and a
  curved-glass specular; console with micro-grain, moulded top edge, bottom lip, recessed button wells and
  louvred vents; controller with circular A/B wells and bevelled D-pad; cartridges with ribbed top/left
  grips and a gloss sheen on the label.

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
  ("Greetings from Gurugram" — 1990s LAN Championship postcard, pinned on wall; 720×509. The earlier
  California postcard is kept in `references/originals/postcard-california*.webp`), `igl-sticker.webp` (on the TV corner).
  The desk cassette ("VENROX · RANKED MIX") is built in CSS, not an image: the old LP sleeve repeated the
  old California postcard's beach art, so it was retired (original kept in `references/originals/lp-california.webp`).
  The desk figurine (`vedant-figurine.webp`, transparent, cropped tight so its round base fills the width)
  stands just right of the controller, base level with the controller's front edge, 146px tall (126px at
  ≤1365px wide or ≤820px tall). Two-layer shadow: a tight near-black contact ellipse under the base plus
  a wide blurred ambient one pushed front-right, away from the top-left lamp. It's an easter egg: hover
  lifts + wiggles it with a "Hey! Click to boot BIOS" tip; click inserts and boots the Player Profile.
  Original kept in `references/originals/vedant-figurine-original.webp`.
  Wall + desk props show at ≥1200px only; the sticker shows everywhere.
- Props are preloaded in `index.html` (`fetchpriority="high"`; poster/postcard only at ≥1200px) and their
  frames carry an aged-paper gradient, so tape and pin never hang over bare wall while the images load.
- Cartridge covers (`public/assets/covers/`, 4:3 WebP): `cover-one8`, `cover-pepperfry`, `cover-gamecraft`
  (1024×768 16-bit arcade title screens) and `playlead` (1200×900, drawn bezel cropped off). Uploads and the
  retired v1 Pepperfry/GameCraft covers are in `references/originals/`. Shown as an arcade title screen after boot (A / Start / → / click to begin); the TV OSD hides
  over them because the art has its own HUD. Covers sit inset (~2.5%, `object-fit: contain`) so the HUD and
  credit line clear the curved glass; `playlead` was re-cropped from the original to keep its © line. Carts without `cover` in `projects.js` boot straight to slides.
- Deck pages (`public/assets/decks/`, 1600×900 WebP, 50–125 KB): `one8-01/03/06/11`,
  `pepperfry-01/02/06/14`. Rendered from the PDFs with `pdftoppm -scale-to-x 1600`, then WebP q80. Only the
  chosen pages are in the repo; the full PDFs are not committed (the repo is public). They load only when
  their slide is shown, so the first page load is unchanged.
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
4. ✅ Props, recorded `.mp3` SFX (synth as fallback), Career Mode content, lighting & craft pass
5. ✅ Live at **https://vedantmazumdar.com** (registered at Namecheap; DNS: `A @ 216.198.79.1`,
   `A @ 64.29.17.1`, `CNAME www a20cfc7bb8bff463.vercel-dns-017.com.`; `www` 308-redirects to the apex).
   Hosted on Vercel (project `vedant-secret-base`, team `ved`); `https://vedant-secret-base.vercel.app`
   still serves the same build. Every push to `main` deploys to production; preview deployments stay
   behind Vercel login. `og:url`, `og:image`, `twitter:image` and the canonical link use the custom domain.

**Tests:** `npm run test:e2e` builds, serves `dist` on :4173 and runs the suite in `tests/` (state machine,
49 interaction checks on desktop / tablet / touch mobile, sound effects, assets + link-preview tags,
above-the-fold). Run it after any visual or content change. First run on a new machine:
`npx playwright install chromium`.

**Sound:** `src/hooks/useRetroAudio.js` plays the recorded MP3s (preloaded and decoded at page
idle, before any click) and falls back to Web Audio synth recipes if a file is missing or still
loading. To add a recording, put it in `public/assets/sfx/` and map it in `FILES`. SFX default ON
(unlocked on first gesture), preference saved in localStorage.

## Easter eggs
- **Konami code** (↑ ↑ ↓ ↓ ← → ← → B A, on-screen pad or keyboard; letter keys `b`/`a` only feed the code):
  synthesized victory fanfare, "ACHIEVEMENT UNLOCKED: SHOT CALLER" banner (LET'S TALK → `#contact`;
  Esc / B / click outside dismiss) and emerald-gold Shot Caller mode for the session. The B and A that finish
  the code skip their game action, so finishing it never ejects or boots a cartridge. Logic: `src/hooks/konami.js`.
- **Cassette**: click plays VENROX · RANKED MIX: `public/assets/sfx/venrox-mix.mp3` (32 s), fetched on the first
  click (never on page load), looped gaplessly (encoder padding trimmed via loopStart/loopEnd) at 0.25 volume,
  so foley clicks stay crisp on top. If the file can't be fetched or decoded, an 82 BPM lo-fi chiptune loop on the
  Web Audio clock plays instead. Reels spin, a ▶ glows. SFX OFF stops either one.
- **Postcard**: click lifts it into a centred 3D flip card; the cream back has a CSS/SVG stamp
  (INDIA · 1995 · LAN), a postmark and a handwritten note in Caveat.
- **LAMP / 2AM** (top bar, remembered): 2AM switches off the lamp gradients, dims props and hardware with
  brightness-only filters, counter-brightens the console LED and strengthens the CRT spill.
- **Blow on the cartridge**: RESET with a cart in → scrambled-pixel glitch + "BLOW ON CARTRIDGE" (button, Enter, A)
  → filtered-noise whoosh → white flash → boot straight to slide 1.
- All of it respects `prefers-reduced-motion` (no reel spin, flip, pop, glitch jitter) and uses no large blur.

## V2: aim lab, hidden channels, ASK.SH

- **PLAY-01 · IGL AIM LAB** (9th cartridge, completes the 3×3 shelf): boots a 15-second aim & reaction benchmark on the CRT.
  One pixel target at a time; a target left alone for 1.4 s moves. Hits play `button-click.mp3`; misses lower accuracy.
  Result card: rank (IRON → SILVER 12 → GOLD 18 → DIAMOND 24 → ASCENDANT 3 at 30 targets; under 60% accuracy drops a tier),
  accuracy, average reaction, COPY SCORE (clipboard challenge text), 3-letter A–Z initials → HI-SCORE board. A / Enter starts.
- **HI-SCORE board** (`src/lib/leaderboard.js`): Supabase `aim_scores` (schema + RLS in `supabase/schema.sql`) when
  `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set at build time; otherwise, or on any network failure, localStorage
  seeded with VED · 28, IGL · 24, MU1 · 21. The board says which one it is showing (GLOBAL / LOCAL).
- **Hidden channels**: with the bay empty and the TV on, CH−/CH+ flip AV-1 → CH 03 (blue NO SIGNAL) → CH 07 (SECRET BASE
  SPORTSCENTER '95, a scrolling ticker of 8 achievements) → CH 11 (VENROX LIVE TV, opens YouTube) → AV-1, each with a short
  burst of snow and a static sound. Any console or cartridge action switches back to AV-1. With a cart in, CH± pages slides.
- **ASK.SH**: `> ASK VEDANT` on the menu footer and the BIOS slides opens a green-phosphor terminal on the tube. Five quick
  chips plus free text, keyword-matched against `src/data/ask.js` (answers use only facts already on the site). Typewriter
  reveal (click to skip; instant under reduced motion). Esc / EXIT / controller B closes it; the cartridge stays in.

## Strategy pass: MATCH-07 to 09, shelf tags, skip list, touch paging

- **New cartridges** (text slides, same format as MATCH-03 to 06, each ending on a Result line):
  MATCH-07 Hero MotoCorp 30% stake (ratio work, the governance question, the decision memo) and MATCH-08 ICICI Bank & HAL,
  both from the written pieces on the earlier portfolio; MATCH-09 AfterHours (Co-Founder, Jun'26 – Sep'26, ₹4L in sales).
- **Shelf tags**: every cartridge has a cream label pinned to the plank under it with its one number (`stat` in
  `projects.js`), or its outcome word where there is no number. The wall shelf is 3 × 4 and sized so the console,
  controller and figurine still clear the fold at 1280–1920 px.
- **Skip the game** (`#contact`): resume download first, then the profile, then every MATCH-* as a row (code, name,
  one-line `outcome`, "Open cartridge", which boots it on the TV and scrolls up, plus View deck where there is one),
  contact links last. `#play-match-07` style links deep-link a cartridge; audio stays silent until the visitor interacts.
- **Touch paging**: with a cartridge in, a tap on the picture is the next slide and a horizontal swipe on the glass pages
  either way (`touch-action: pan-y`, so vertical drags still scroll). Below 1200 px a PREV · n / N · NEXT strip sits right
  under the TV. The aim game, ASK.SH, the hidden channels and open dialogs keep their own taps.
