# Animations

When the visitor's device asks for reduced motion, the hero video, the sliding row, and the picture zoom still work. Headings, cards, statues and close-ups then light up while scrolling (0.35 to 0.55 s), without moving; cards and close-ups are uncovered from the top. Everything else switches off.

| Animation | File | Settings |
|---|---|---|
| Hero video | `components/HeroVideo.tsx`, `scripts/film.mjs` | starts by itself and loops without stopping. `SPEED` 1.6 sets how fast the statues turn and change over (about 13 s a loop), no sound, stops when off screen |
| Lotus loader | `components/HeroVideo.tsx` | 1.5 to 5 s, once per visit, fills as the video loads, while the shop name is uncovered in gold |
| Hero opening | `components/HeroVideo.tsx` | one GSAP timeline with labels: curtain 0 s, headline 0.25 s, statue light 0.7 s, button 1.1 s; all played 1.35 times faster (`OPENING`) |
| Headline lines | `components/HeroVideo.tsx` | 1 s, `power3.out`, 0.12 s apart |
| Smooth scrolling | `components/SmoothScroll.tsx` | Lenis, driven by the GSAP ticker. `lerp` 0.16 (higher stops sooner), `wheelMultiplier` 1.25 (higher travels further) |
| Words beside headings | `components/Reveal.tsx`, `data-up` | rise 60 px in 0.45 s |
| Page changes | `app/globals.css`, `@view-transition` | old page goes dark in 0.2 s, then the new one is lit in 0.4 s. The header stays still. Browsers without this feature change pages normally |
| Page openings | `app/globals.css`, `.intro` | title, then filters, then products, about 0.6 s each; the Visit panel opens from the middle in 1.6 s |
| Hero leaving | `components/HeroVideo.tsx` | light goes down with the scroll; the words move 160 px faster |
| Headings | `components/Reveal.tsx`, `data-lines` | rise line by line, 0.5 s, `power3.out` |
| Names strip | `components/NameStrip.tsx`, `components/Reveal.tsx` | moves 32% of its length while scrolling, scrub 0.15 |
| Lotus line above the footer | `components/Footer.tsx`, `components/Reveal.tsx` | draws itself in 0.7 s with DrawSVG |
| Product cards | `components/StatueGrid.tsx` | each card waits for its photo (1.5 s at most), then is lit in 0.2 s while it rises 120 px and grows from 0.8 in 0.6 s, 0.06 s apart; one band of light crosses the gold in 0.75 s (`[data-lit]` in `app/globals.css`); also after a filter changes |
| First cards on Collection | `app/globals.css`, `.grid--first` | rise 5rem one after another, 0.6 s each, 0.05 s apart |
| Section colour | `components/Reveal.tsx`, `data-tone` | background warms to maroon and cools again with the scroll, scrub 0.15 |
| Sliding row on the home page | `components/StatueSlider.tsx` | all statues, 55 px a second, no end. Drag with the mouse, or swipe with a finger or on a touchpad; it glides on for 0.8 s and stops at a card. Rests while the mouse moves over it (`IDLE` 1.5 s) and with keyboard focus. Slides for everyone. The first cards come in 240 px from the right in 0.65 s |
| Card tilt | `components/Interactions.tsx` | pops up 44 px in depth in 0.5 s and 6 px higher, turns up to 6 degrees and moves 4 px towards the mouse, 0.7 s; back to rest in 1.1 s, `power3.out` |
| Picture zoom | `app/globals.css`, `.card__figure` | statue pops up to 1.25 in 0.5 s, out of the top of its card. Works for everyone with a mouse |
| Card statue | `components/Interactions.tsx` | moves up to 4 px more than its card. Never cropped |
| Card light | `app/globals.css`, `.card` | a lamp glow, a gold reflection and the shine of the frame follow the mouse; the shadow slides away from it (14 px); one band of gold light in 1.6 s |
| Gold cursor | `components/Interactions.tsx`, `.cursor` | dot follows at once, ring trails 0.45 s and grows 1.5 times over links. Normal text cursor over words. Mouse only |
| Leaning links and buttons | `components/Interactions.tsx`, `MAGNETS` | buttons and links 8 px, contact links and close buttons 5 px at most. The menu and the WhatsApp buttons stay still |
| Button press | `components/Interactions.tsx` | 0.96 in 0.15 s, back in 0.5 s |
| Contact cards | `app/globals.css`, `.contact .facts` | rise in 0.1 s apart; on hover grow to 1.012 with a lamp glow and one soft band of gold |
| Address and opening hours | `app/globals.css`, `.visit .facts` | gold line grows beside the row in 0.4 s |
| Maps | `app/globals.css` | gold frame and soft glow in 0.4 s, grows to 1.012 in 0.6 s |
| Card words | `app/globals.css`, `.card__name` | name, finish and price rise 3 px, 0.07 s apart; a gold line is drawn under the name in 0.7 s |
| Close-ups and product photos | `app/globals.css`, `.study__picture`, `.photos` | pop up to 1.1 in 0.5 s (1.05 on narrow screens) with a soft shadow |
| Photo viewer | `app/globals.css`, `.zoom` | fades in 0.4 s, photo settles in 1 s |
| Product view | `components/StatueStage.tsx`, `components/ShrineCanvas.tsx` | 3D relief: dark to light in 1.6 s, one band of light across the gold in 2.4 s, turns slightly with the mouse |
| Product view words | `components/StatueDialog.tsx` | rise one after another, 0.1 s apart |
| Product view closing | `app/globals.css`, `.sheet` | the statue goes dark in 0.2 s before the page shows again |
| Gold buttons | `app/globals.css` | one band of light in 1 s, a second thin frame and a glow |
| Featured statues | `components/ShrineWalk.tsx`, `.walk__stand` in `app/globals.css` | a short dark moment, then scrolling lights the statue while it rises 90 px. It stays in place for 50svh of scrolling, in which name, line and link rise 70 px one after another within 10% of a screen. All tied to the scroll, scrub 0.15 (words 0.1). With device animations off: same order, light only, no waiting |
| Gold dust behind them | `components/DustCanvas.tsx` | 280 pale gold specks on desktop, 90 on phones. Size `0.026`, colour and brightness in `dustVertex` and `dustFragment` |
| Close-ups | `components/DetailStudy.tsx` | opens from the middle and rises 110 px in 0.6 s |

Pinned on the home page: each featured statue for half a screen, with CSS `position: sticky`.
