# Animations

All of these except the hero video switch off when the visitor's device asks for reduced motion.

| Animation | File | Settings |
|---|---|---|
| Hero video | `components/HeroVideo.tsx`, `scripts/film.mjs` | starts by itself and loops without stopping (20 s), no sound, stops when off screen |
| Lotus loader | `components/HeroVideo.tsx` | 1.5 to 5 s, once per visit, fills as the video loads |
| Hero opening | `components/HeroVideo.tsx` | one GSAP timeline with labels: curtain 0 s, light 0.2 s, headline 0.7 s, details 1.15 s |
| Headline lines | `components/HeroVideo.tsx` | 1 s, `power3.out`, 0.12 s apart |
| Smooth scrolling | `components/SmoothScroll.tsx` | Lenis, driven by the GSAP ticker |
| Lotus drawing | `components/OpeningLine.tsx` | DrawSVG, 1.6 s, `sine.inOut` |
| Opening line | `components/OpeningLine.tsx` | SplitText lines, 1 s, `power3.out` |
| Statue light | `components/StatueSection.tsx` | dark to lit in 1.6 s, `sine.inOut` |
| Gold light band | `components/StatueSection.tsx`, `components/StatueCanvas.tsx` | once, 3.2 s, gold areas only |
| Depth turn | `components/StatueCanvas.tsx` | 3 degrees each way, follows the pointer |
| Card light | `app/globals.css`, `.card` | 1 s on hover |
| Header slide | `app/globals.css`, `.header` | 0.4 s |
| Shrine walk | `components/ShrineWalk.tsx`, `components/ShrineCanvas.tsx` | scrub 0.6; 130svh a statue on desktop (5), 110svh on phones (3) |
| Walk light and camera | `lib/shrine.ts` | each statue is fully dark before the next is lit; the camera walks on only in the dark |
| Haze, lamps, gold dust | `components/ShrineCanvas.tsx` | 520 specks on desktop, 160 on phones |
| Close-ups | `components/DetailStudy.tsx` | opens from the middle in 1.6 s; layers drift 50 px at different speeds |
| Petal opening | `components/CraftPreview.tsx` | clip-path, dark to cream, scrub 0.4 |

Pinned sections on the home page: one (shrine walk), with CSS `position: sticky`.
