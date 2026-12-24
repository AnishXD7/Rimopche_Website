# Animations

When the visitor's device asks for reduced motion, the hero video, the sliding row, the picture zoom and the gold progress line still work. Headings, cards, statues and close-ups then light up softly while scrolling (0.6 to 1 s), without moving. Everything else switches off.

| Animation | File | Settings |
|---|---|---|
| Hero video | `components/HeroVideo.tsx`, `scripts/film.mjs` | starts by itself and loops without stopping. `SPEED` 1.6 sets how fast the statues turn and change over (about 13 s a loop), no sound, stops when off screen |
| Lotus loader | `components/HeroVideo.tsx` | 1.5 to 5 s, once per visit, fills as the video loads, while the shop name is uncovered in gold |
| Hero opening | `components/HeroVideo.tsx` | one GSAP timeline with labels: curtain 0 s, headline 0.25 s, statue light 0.7 s, button 1.1 s; all played 1.35 times faster (`OPENING`) |
| Headline lines | `components/HeroVideo.tsx` | 1 s, `power3.out`, 0.12 s apart |
| Smooth scrolling | `components/SmoothScroll.tsx` | Lenis, driven by the GSAP ticker. `lerp` 0.16 (higher stops sooner), `wheelMultiplier` 1.25 (higher travels further) |
| Gold progress line | `components/Reveal.tsx`, `app/globals.css`, `.progress` | 3 px along the top of the window, follows the scroll exactly |
| Words beside headings | `components/Reveal.tsx`, `data-up` | rise 50 px in 0.6 s |
| Page changes | `app/globals.css`, `@view-transition` | old page goes dark in 0.2 s, then the new one is lit in 0.4 s. The header stays still. Browsers without this feature change pages normally |
| Page openings | `app/globals.css`, `.intro` | title, then filters, then products, 1 s each; the Visit panel opens from the middle in 1.6 s |
| Hero leaving | `components/HeroVideo.tsx` | light goes down with the scroll; the words move 160 px faster |
| Headings | `components/Reveal.tsx`, `data-lines` | rise line by line, 0.65 s, `power3.out` |
| Names strip | `components/NameStrip.tsx`, `components/Reveal.tsx` | moves 32% of its length while scrolling, scrub 0.15 |
| Lotus line above the footer | `components/Footer.tsx`, `components/Reveal.tsx` | draws itself in 1 s with DrawSVG |
| Product cards | `components/StatueGrid.tsx` | each card rises 90 px and grows from 0.88 in 0.8 s, 0.1 s apart, then one band of light crosses the gold in 1 s (`[data-lit]` in `app/globals.css`); also after a filter changes |
| First cards on Collection | `app/globals.css`, `.grid--first` | rise one after another, 1.2 s each, 0.1 s apart |
| Section colour | `components/Reveal.tsx`, `data-tone` | background warms to maroon and cools again with the scroll, scrub 0.15 |
| Sliding row on the home page | `components/StatueSlider.tsx` | all statues, 55 px a second, no end. Drag with the mouse, or swipe with a finger or on a touchpad; it glides on for 0.8 s and stops at a card. Rests while the mouse moves over it (`IDLE` 1.5 s) and with keyboard focus. Slides for everyone. The first cards come in 180 px from the right in 0.9 s |
| Card tilt | `components/Interactions.tsx` | pops up 44 px in depth in 0.5 s and 6 px higher, turns up to 6 degrees and moves 4 px towards the mouse, 0.7 s; back to rest in 1.1 s, `power3.out` |
| Picture zoom | `app/globals.css`, `.card__figure` | statue pops up to 1.25 in 0.5 s, out of the top of its card. Works for everyone with a mouse |
| Card statue | `components/Interactions.tsx` | moves up to 4 px more than its card. Never cropped |
| Card light | `app/globals.css`, `.card` | a lamp glow, a gold reflection and the shine of the frame follow the mouse; the shadow slides away from it (14 px); one band of gold light in 1.6 s |
| Gold cursor | `components/Interactions.tsx`, `.cursor` | dot follows at once, ring trails 0.45 s and grows 1.5 times over links. Normal text cursor over words. Mouse only |
| Leaning links and buttons | `components/Interactions.tsx`, `MAGNETS` | menu 5 px, buttons and links 8 px, contact links and close buttons 5 px, card buttons 4 px at most |
| Button press | `components/Interactions.tsx` | 0.96 in 0.15 s, back in 0.5 s |
| Contact cards | `app/globals.css`, `.contact .facts` | rise in 0.1 s apart; on hover grow to 1.012 with a lamp glow and one soft band of gold |
| Address and opening hours | `app/globals.css`, `.visit .facts` | gold line grows beside the row in 0.4 s |
| Maps | `app/globals.css` | gold frame and soft glow in 0.4 s, grows to 1.012 in 0.6 s |
| Menu line | `components/Header.tsx`, `.header__line` | one gold line slides to the link under the mouse in 0.5 s, then back to the current page |
| Card words | `app/globals.css`, `.card__name` | name, finish and price rise 3 px, 0.07 s apart; a gold line is drawn under the name in 0.7 s |
| Close-ups and product photos | `app/globals.css`, `.study__picture`, `.photos` | pop up to 1.1 in 0.5 s (1.05 on narrow screens) with a soft shadow |
| Photo viewer | `app/globals.css`, `.zoom` | fades in 0.4 s, photo settles in 1 s |
| Product view | `components/StatueStage.tsx`, `components/ShrineCanvas.tsx` | 3D relief: dark to light in 1.6 s, one band of light across the gold in 2.4 s, turns slightly with the mouse |
| Product view words | `components/StatueDialog.tsx` | rise one after another, 0.1 s apart |
| Product view closing | `app/globals.css`, `.sheet` | the statue goes dark in 0.2 s before the page shows again |
| Gold buttons and menu lines | `app/globals.css` | one band of light in 1 s, a second thin frame and a glow; the menu line grows in 0.4 s and its word rises 2 px |
| Header slide | `app/globals.css`, `.header` | 0.4 s |
| Shrine walk | `components/ShrineWalk.tsx`, `components/ShrineCanvas.tsx` | scrub 0.15; 68svh a statue on desktop (5), 62svh on phones (3); words rise 64 px |
| Walk progress line | `components/ShrineWalk.tsx`, `.walk__bar` | follows the walk |
| Walk light and camera | `lib/shrine.ts` | each statue is fully dark before the next is lit; the camera walks up to each statue as its light rises (`APPROACH` 0.3) and on to the next only in the dark |
| Haze, lamps, gold dust | `components/ShrineCanvas.tsx` | 520 pale gold specks on desktop, 160 on phones. Size `0.026`, colour and brightness in `dustVertex` and `dustFragment` |
| Close-ups | `components/DetailStudy.tsx` | opens from the middle and rises 80 px in 0.8 s; on wide screens the two upper pictures move at different speeds |

Pinned sections on the home page: one (shrine walk), with CSS `position: sticky`.
