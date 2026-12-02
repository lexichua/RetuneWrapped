# Retune Wrapped — Top Artists by Place (Interactive Prototype & Dev Handoff)

Interactive HTML/CSS/JS prototype and engineering handoff spec for the **Retune Wrapped — Top Artists by Place** story slide.

- **Figma Source:** [Retune-Wrapped (node `96:15`)](https://www.figma.com/design/eCfw1ddTTCDH9Il4indlpV/Retune-Wrapped?node-id=96-15&m=dev)
- **Base Design Canvas:** `402 × 874` (iPhone 17)
- **Intentional Copy Update vs. Figma:** The bottom lime-green banner reads **`BY PLACE`** (not `BY CITY` as in the raw Figma file), with angle and vertical placement tuned so the wider copy never clips against the bottom viewport edge.

---

## Quick Preview

No build step or dependencies required. From this directory:

```bash
python3 -m http.server 8765
```

Open [http://localhost:8765](http://localhost:8765) in your browser.

**Prototype Controls:**
- **Replay** (or press `R`) — restarts the full choreography from `0.00s`
- **Play / Pause** (or press `Space`) — pauses at any frame for visual inspection
- **Timeline Scrubber** — scrub frame-by-frame to inspect curve alignment and trigger timing
- **Speed Toggle** (`0.75×` / `1×` / `1.5×`) — slow down to verify easing curves

---

## Repository Structure

```text
.
├── index.html          # 402x874 canvas markup, inline SVG route + reveal mask, playback controls
├── styles.css          # Design tokens, exact Figma coordinates, z-layering, responsive frame scaling
├── app.js              # Deterministic rAF timeline engine, easing curves, scrubber/playback controls
└── assets/
    ├── vector2.svg     # Raw Figma dashed route vector (reference)
    ├── stamp1.svg      # Scalloped stamp for Rank #1 (purple fill, lime border)
    ├── stamp2.svg      # Scalloped stamp for Rank #3 (pink fill, purple border)  ← note Figma naming!
    ├── stamp3.svg      # Scalloped stamp for Rank #2 (indigo fill, pink border)  ← note Figma naming!
    ├── stamp4.svg      # Scalloped stamp for Rank #4 (periwinkle fill, indigo border)
    ├── olivia.png      # Sample artwork — Rank #1 (Olivia Rodrigo)
    ├── laufey.png      # Sample artwork — Rank #2 & #4 (Laufey)
    └── beabadoobee.png # Sample artwork — Rank #3 (Beabadoobee, web-optimized to 800px)
```

> **Asset Naming Caveat:** In the original Figma file, `Stamp 3` (`assets/stamp3.svg`) is used on **Rank #2**, and `Stamp 2` (`assets/stamp2.svg`) is used on **Rank #3**. Double-check this mapping when importing assets into the app bundle.

---

## Design Tokens

### Colors

| Token | Hex | Usage |
| --- | --- | --- |
| `bg.canvas` | `#120F26` | Story slide background & Rank #1 label mask fill |
| `accent.lime` | `#B2D214` | Top/bottom title banner fills & Rank #4 stamp digit |
| `accent.royalBlue` | `#130ECE` | `TOP ARTISTS` and `BY PLACE` banner typography |
| `accent.route` | `#6B4EFD` | Dashed connecting curve (`stroke-width: 4`) |
| `stamp.blue` | `#3E2BC2` | Rank #1 and Rank #3 stamp digits |
| `stamp.pink` | `#ED1E99` | Rank #2 stamp digit |
| `text.primary` | `#E7E7E8` | Artist name (`20px`) |
| `text.secondary` | `#CDCDD4` | Place name (`12px`, uppercase) |

### Typography

Font family: **`Figtree`** (Google Font / bundle `Figtree-Bold.ttf`, weight `700`).

| Element | Size | Weight | Line Height | Letter Spacing | Transform |
| --- | --- | --- | --- | --- | --- |
| Top Banner (`TOP ARTISTS`) | `52.26px` | `700` | `1.0` | `1.0452px` (`+0.02em`) | Uppercase |
| Bottom Banner (`BY PLACE`) | `50px` | `700` | `1.0` | `1.0452px` | Uppercase |
| Stamp Rank Digit (`1`–`4`) | `95px` | `700` | `1.0` | `0` | — |
| Artist Name | `20px` | `700` | `1.2` | `0` | Title Case |
| Place Label | `12px` | `700` | `1.15` | `1.2px` (`+0.1em`) | Uppercase |

---

## Layout & Layering Spec (`402 × 874` Reference Frame)

For non-`402 × 874` devices, scale proportionally from the `402 × 874` coordinate space (or anchor horizontally/vertically with aspect-fit) so stamps, photos, and the winding SVG curve stay aligned.

### Z-Index Stack (Back → Front)

1. **Layer 1 (`z: 5`) — Dashed Route (`Vector 2`)**: Sits behind everything.
2. **Layer 2 (`z: 10`) — Numbered Stamps (`1`–`4`)**: Sit behind the artist photos (the photos intentionally overlap the inner scalloped edge of each stamp).
3. **Layer 3 (`z: 20`) — Artist Photos & Text Labels**: Photos overlap stamps; Rank #1's text container (`info-1`) has a solid `#120F26` background with `10px` padding so it masks the dashed line passing behind `Olivia Rodrigo / B-FIT`.
4. **Layer 4 (`z: 30`) — Slanted Green Banners (`TOP ARTISTS` & `BY PLACE`)**: Sit above the top and bottom ends of the dashed route so the line cleanly enters/exits underneath the ribbons.

### Element Coordinates

#### Slanted Green Banners (`472 × 54.5px`, fill `#B2D214`)

| Banner | Left | Top | Rotation | Alignment |
| --- | --- | --- | --- | --- |
| `TOP ARTISTS` | `-35.4px` | `54.4px` | `-5.85°` | Center (`padding-right: 12px`) |
| `BY PLACE` | `-31.8px` | `810.0px` | `-8.20°` | Right (`padding-right: 50px`) |

#### Ranked Entries (Stamps, Photos, Labels)

| Rank | Stamp Asset | Stamp Box (`x, y, w × h`) | Stamp Rot | Digit Color | Photo Box (`x, y, w × h`, radius) | Label Box (`x, y, w`) |
| --- | --- | --- | --- | --- | --- | --- |
| **1** | `stamp1.svg` | `324.95, 152.8, 91.39 × 120.53` | `+11.33°` | `#3E2BC2` | `214, 192.5, 130.5 × 130.5`, `r: 13.5px` | `49.42, 178.5, 153` (`pad: 10px`, bg `#120F26`) |
| **2** | `stamp3.svg` | `-9.47, 291.7, 93.16 × 122.87` | `-16.50°` | `#ED1E99` | `72.53, 331.53, 117.45 × 117.45`, `r: 12.15px` | `244, 369.5, 144` |
| **3** | `stamp2.svg` | `325.67, 427.75, 91.42 × 120.58` | `+17.05°` | `#3E2BC2` | `228, 470, 117.45 × 117.45`, `r: 12.15px` | `61, 508, 145` |
| **4** | `stamp4.svg` | `-3.38, 592.55, 90.97 × 119.98` | `+7.69°` | `#B2D214` | `74.21, 661, 117.45 × 117.45`, `r: 12.15px` | `244.42, 699.5, 140` |

Photo elevation shadow: `0 10px 26px rgba(8, 6, 20, 0.45)`.

---

## Animation Choreography & Implementation Spec

Total sequence duration: **`4.65s`** (reference implementation in [`app.js`](./app.js)).

### Phase 1 — Title Banners Slide In (`0.05s – 0.74s`)
Both banners animate **before** the route starts drawing, sliding along their own tilt vectors so they cut cleanly across the frame:
- **`TOP ARTISTS` (`0.05s – 0.63s`, `580ms`, `easeOutExpo`)**: Translates from off-screen left along `-5.85°` (`dx = -490px`, `dy = +490 * tan(5.85°) ≈ +50.2px`) to `(0, 0)`.
- **`BY PLACE` (`0.16s – 0.74s`, `580ms`, `easeOutExpo`)**: Translates from off-screen right along `-8.20°` (`dx = +490px`, `dy = -490 * tan(8.20°) ≈ -70.6px`) to `(0, 0)`.

### Phase 2 — Dashed Route Draws Top → Bottom (`0.80s – 4.15s`, `3350ms`)
- **Curve Easing:** Mostly steady velocity with soft ends: `0.72 * t + 0.28 * easeInOutQuad(t)`.
- **Critical SVG Gotcha:** Figma exports `Vector 2` (`assets/vector2.svg`) as **100 disconnected dash subpaths ordered bottom-to-top** (with segment #1 at the top out of order). Animating `stroke-dashoffset` directly on `vector2.svg` will draw backwards and jump.
- **Recommended Implementation (used in `index.html`):**
  - Keep the exact Figma `Vector 2` `<path>` (`viewBox="0 0 348.213 923.664"`, positioned at `left: 32px; top: -11px; width: 344.217px; height: 920.779px` with inset `-0.21% -0.58% -0.1% -0.58%`).
  - Apply an SVG `<mask>` (`maskUnits="userSpaceOnUse"`) containing the pre-ordered continuous top-to-bottom centerline polyline (`#mask-path` in `index.html`, `stroke="white"`, `stroke-width="18"`, `stroke-linecap="butt"`).
  - Animate `stroke-dashoffset` from `pathLength` → `0` on the mask path. Because the curve never self-intersects, an `18px` mask stroke smoothly reveals every dash pixel-for-pixel in order.
  - **Native Equivalents:**
    - **React Native (`react-native-svg` + Reanimated):** Same `<Mask>` + animated `strokeDashoffset` on `<Path>`, or animate `react-native-skia` `Path.trim(0, progress)` as a mask layer.
    - **SwiftUI:** Render the ordered centerline as a `Path`, animate `.trim(from: 0, to: progress)` with `.stroke(lineWidth: 18)`, and use it inside `.mask { ... }` over the Figma dashed `Shape`.
    - **Flutter:** Use `PathMetric.extractPath(0, length * progress)` inside a `CustomPainter` with `BlendMode.dstIn` or clip mask.

### Phase 3 — Synced Station Reveals (Stamp → Photo → Name & Place)
Each rank triggers at the exact timestamp where the drawing tip of the line reaches that station (`timeForLineProgress` in `app.js`):

| Rank | Line Progress | Stamp Start | Photo Start (`+150ms`) | Name & Place Start (`+210ms`) |
| --- | --- | --- | --- | --- |
| **1** (Olivia Rodrigo · B-FIT) | `14.5%` | `~1.34s` | `~1.49s` | `~1.55s` |
| **2** (Laufey · ACKERMAN UNION) | `37.5%` | `~2.08s` | `~2.23s` | `~2.29s` |
| **3** (Beabadoobee · SPROUL HALL) | `59.5%` | `~2.76s` | `~2.91s` | `~2.97s` |
| **4** (Laufey · MENLO PARK) | `81.5%` | `~3.47s` | `~3.62s` | `~3.68s` |

**Per-Station Motion Specs:**
1. **Stamp (`300ms`)**: Rubber-stamp slam down — `scale` drops from `1.42 → 0.966 → 1.00` (55% fast slam + 45% settle), `opacity` `0 → 1` over the first `25%`, and rotation settles from `baseRotate ± 7°` → `baseRotate` (`+7°` for right-side stamps 1 & 3, `-7°` for left-side stamps 2 & 4).
2. **Artist Photo (`360ms`, starts `+150ms` after stamp)**: Spring pop-in — `scale` `0.84 → 1.00` (`easeOutBack`, overshoot `s = 1.45`), `translateY` `12px → 0` (`easeOutCubic`), `opacity` `0 → 1` over first `35%`.
3. **Artist Name & Place (`320ms`, starts `+210ms` after stamp)**: Directional slide-in toward the photo — `translateX` from `+16px → 0` (Ranks 1 & 3) or `-16px → 0` (Ranks 2 & 4) with `easeOutCubic`, `opacity` `0 → 1` over first `40%`.

---

## Production App Integration Notes

### Suggested Data Contract

```ts
export interface TopArtistByPlaceEntry {
  rank: 1 | 2 | 3 | 4;
  artistName: string;      // e.g., "Olivia Rodrigo"
  placeName: string;       // e.g., "B-FIT" (rendered uppercase)
  artistImageUrl: string;  // Square crop recommended (object-fit: cover)
}

export interface TopArtistsByPlaceSlideProps {
  entries: TopArtistByPlaceEntry[]; // Ordered 1..4
  isActive: boolean;                // Trigger animation when story slide becomes visible
  onComplete?: () => void;          // Fires at 4.65s for Wrapped story auto-advance
}
```

### Edge Cases to Handle in Production
- **Long Artist / Place Names:** Clamp `artistName` and `placeName` to `2` lines max (`line-clamp` / `numberOfLines={2}`) so labels never collide with adjacent photos or the dashed route.
- **Image Preloading:** Preload all 4 artist images before setting `isActive = true` so photo pop-ins don't flash empty placeholders mid-animation. Provide a dark purple (`#1E1940`) fallback fill while loading.
- **Fewer Than 4 Places:** If a user has `< 4` qualifying places, render only the available stations and stop the mask draw progress shortly after the final populated station (or show a 2–3 station variant).
- **Reduced Motion (`prefers-reduced-motion` / OS Reduce Motion):** Skip the timed choreography and render the final settled state (`t = 4.65s`) immediately with a subtle crossfade.
- **Story Replay / Pause:** Because all transforms are pure functions of `t` (see `renderAt(t)` in `app.js`), press-and-hold-to-pause (standard Instagram/Spotify Wrapped UX) is trivial to wire up by pausing the timeline clock.
