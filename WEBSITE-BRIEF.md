# Static 3D shop website: Rimpoche Aruna Handicraft

This is the only brief for this project. It is a new project: there is no existing code to keep.

## 1. What to build

A cinematic, 3D, fully **static** website that shows metal statues for sale. Visitors order through WhatsApp.

**Hard limits**

- No backend, API routes, server actions, database, admin panel, login, online payment or email sending.
- No Python and no virtual environment (venv). Everything runs with Node and npm in this folder.
- `npm run build` must produce a plain folder, `out/`, that can be uploaded to any web host.
- No secret keys anywhere. Everything in a static site is public.

## 2. Install the skills

Run in the project folder, one line at a time, if they are not already in `.claude/skills/`:

```bash
npx skills add greensock/gsap-skills --agent claude-code -y --skill '*'
npx skills add cloudai-x/threejs-skills --agent claude-code -y --skill threejs-fundamentals threejs-materials threejs-lighting threejs-textures threejs-loaders threejs-shaders threejs-performance threejs-react-three-fiber threejs-asset-pipeline
npx skills add johnpolacek/animaxxing-skills --agent claude-code -y --skill gsap-nextjs
npx skills add vercel-labs/agent-skills --agent claude-code -y --skill vercel-react-best-practices web-design-guidelines
npx skills add anthropics/skills --agent claude-code -y --skill frontend-design
```

Confirm the folders exist in `.claude/skills/`. Read each skill before using it and ignore anything unrelated to this project. This brief wins over any skill. If a skill suggests a server feature, skip it.

## 3. Where the files are

```
rimpoche-aruna-website/          the project root
├── CLAUDE.md                short rules, read in every session
├── WEBSITE-BRIEF.md         this file
├── reference/
│   ├── image-style.png      how statue images must look
│   └── old-site/            old website code, if supplied. Read only
└── assets/                  the owner's originals
    ├── logo/                Company-Logo.png
    ├── images/              statue photos
    └── videos/
        ├── hero/            main film for the top of the home page
        ├── statues/         one video per statue, named after it: tara.mp4, buddha.mp4
        └── workshop/        how the statues are made (if available)
```

- Never edit, rename, move or delete anything in `assets/`. Some files may sit directly in `assets/` instead of a subfolder. Use them from there.
- Copy prepared versions into `public/` with clean lower-case names.
- `create-next-app` refuses a folder that already has files. Scaffold in a temporary folder and move the result here, keeping `assets/`, `reference/`, `.claude/`, `CLAUDE.md` and `WEBSITE-BRIEF.md`. Keep `reference/` out of the build and type checking.
- Open every photo. Extract several frames from every video and look at them. Report pixel size, length and what each one shows.
- If a file is missing, show a dark placeholder with the expected filename. Never use stock or AI-generated statues.

## 4. How to use each video

Decide from what the video shows, and list your decision for approval:

| The video shows | Use it as |
|---|---|
| A statue turning one full circle | **Drag-to-turn 3D viewer.** Convert to 72 frames and draw them on a canvas, with drag, swipe, arrow keys and gentle inertia. Trim to exactly one turn so it loops without a jump. |
| A camera move or cinematic scene | **Scroll film.** Convert to an image sequence. Scrolling plays it forward and back. |
| Atmosphere, or a clean loop | **Background video.** Muted, looping, `playsInline`, with a poster and a pause button. |
| Hands at work | **Craft section**, as a scroll film. |

A video is not a 3D model. Do not call it one on the site. If the owner supplies a `.glb` file, show it with React Three Fiber.

Statues with only a photo get a **depth effect**: a cut-out and a depth map on a finely divided plane, with a warm light that follows the pointer and a camera move of about 6 degrees at most.

**Media scripts.** Write them in Node (`scripts/*.mjs`) using `ffmpeg-static` and `sharp`, so nothing else has to be installed and they work on Windows. They must be safe to run again.

- Scroll film: 15 frames a second at 1600 px wide for desktop, 10 frames a second at 960 px for phones, WebP
- Turning statue: 72 frames, 1200 px desktop and 720 px phone, WebP
- Background video: H.264, no sound, `+faststart`, under 5 MB
- Photos: AVIF and WebP at 640, 1080 and 1600 px, never larger than the original
- Cut-outs and depth maps: a Node tool run offline. Check crowns, flames and fingers by eye.

`buddha_tara_website_loop.mp4` is a scroll film. Its scenes are: 0 to 1.7 s Buddha's face (space for text on the left), 2.5 to 4.2 s Tara (space on the right), 5.0 to 6.7 s Buddha with bowl (space on the right), 7.5 to 9.2 s both together (no text). It is dark between scenes. Stop at 9.6 s.

## 5. Statue image style (most important for the look)

`reference/image-style.png` shows exactly how statue images must appear. Match it. If anything else in this brief disagrees, this section wins.

**Layout on desktop**

- One statue per full-screen section.
- The statue is a clean cut-out: no photo background, box, border or card.
- It stands on the right, centred at about 68% of the screen width, filling about 88% of the screen height.
- Show the whole statue, from the tip of the crown to the bottom of the base. In the reference the lotus under the foot touches the bottom edge; leave a small gap there.
- Text sits at the bottom left, starting about 7.5% from the left edge: the name in a large cream serif, one short line in a clean sans, then a small gold "See this statue" link with a short thin underline.
- Keep the space between text and statue empty.

**Background and colour**

- Near-black `#120708` with a soft, wide maroon glow `#3A0E14` behind and below the statue. No pattern or texture.
- Keep the statue's true gold, blue and turquoise. No filter or tint.

**Cut-out quality**

- Smooth edges, no red fringe from the velvet.
- Clear the small gaps too: between arms and body, inside the scrolls, around the lotus stems.
- Work from the original at full resolution. Never show it larger than its real size.
- If `reference/old-site` already has clean cut-outs, reuse them and make only the missing ones.
- Best photos for this: `Buddha.png`, `Tara.png`, `Tara2.png`, `Manjushree.png`, `Guru.png`, `Guru2.png`, `Bajrapani.png`. Photos that cut off the crown or base are for close-up details only. List any statue that needs a new photo.

**Motion**

- The statue comes from darkness into light, then stays almost still.
- One slow band of light crosses the gold once.
- It shifts very slightly with the pointer, for depth.
- Name, line and link rise in one after another.
- Between statues, dim one fully before lighting the next.

**Phones:** statue on top, centred and fully visible, with the text below.

**Where:** the featured statues on the home page and the top of every statue page. The collection page uses the same cut-outs on the same dark background in a grid, 2 columns on phones and 3 on desktop, with the name underneath.

## 6. Tools

- Next.js (App Router) with `output: "export"`, `trailingSlash: true` and `images: { unoptimized: true }`; TypeScript; Tailwind CSS
- GSAP with ScrollTrigger, SplitText and DrawSVG, plus `@gsap/react`
- Lenis for smooth scrolling, driven by the GSAP ticker
- three.js, React Three Fiber and drei, loaded only when a 3D section is near
- No other animation library. Read the official docs for the installed versions and do not invent APIs.

## 7. Shop features without a backend

- All statues live in one file, `content/statues.ts`: name, slug, photos, video, material, size, weight, price, availability, description. Adding a statue means adding files and one entry.
- **Collection page** with filters by deity, size and finish, working in the browser.
- **One page per statue**, built with `generateStaticParams`: 3D viewer or film, photos with zoom, details, related statues, order button.
- **Order list.** Visitors can add several statues. Keep it in `localStorage`, guarded with try/catch. The site must still work if storage is blocked.
- **Order on WhatsApp** opens `https://wa.me/9779840151586?text=...` with the statue names, prices if set, and page links, properly URL-encoded.
- If a price is missing, show "Price on request". Say clearly that the order is confirmed in WhatsApp, not on the site.
- No contact form, because a static site cannot receive one. Use WhatsApp, phone, and an email link once the owner gives the address.

## 8. Pages

1. **Home:** scroll film with headline → one opening line → shrine walk → large detail study → how it is made → collection preview → visit the shop → WhatsApp → footer
2. **Collection**
3. **Statue page** for each statue
4. **Craft**
5. **Our story**
6. **Visit and contact**
7. **Order list**
8. **Shipping and returns**, **Privacy**, **Terms**: drafts marked for the owner to approve
9. **404**, exported as a static page

**Shrine walk:** the featured statues, one after another, each in the style of section 5. Scrolling moves the camera slowly through a dark 3D space with haze, dust and soft lamp glows. As it arrives at a statue the light rises, and as it leaves the light dims. Five statues on desktop: Buddha, Tara, Manjushree, Guru Rinpoche, Bajrapani. Three on phones. Names and links are real HTML.

## 9. Motion and look

- **Idea:** statues come out of darkness into warm lamplight. Light is the main animation.
- **Colours:** near-black `#120708`, maroon `#3A0E14`, gold `#D9A544`, bronze `#9A6A35`, cream `#FDF8F3`
- **Fonts:** a classical serif for headings and a quiet sans for body, loaded with `next/font`
- **Signature moves:** light reveal, light sweep across the gold only, headings rising line by line, layers moving at different speeds
- **Motion graphics:** the lotus from the logo draws itself in gold; dark sections open to cream through a petal shape; fine gold dust
- **Timing:** 0.4, 1.0 and 1.6 s. `power3.out` for entrances, `sine.inOut` for light. No bounce.
- **Loader:** a lotus fills with gold as real files load. Between 1.5 and 5 s, once per session.
- At most three pinned sections on the home page, with a visible skip link on the shrine walk.
- Put GSAP code in `useGSAP` with a scope. Animate only `transform`, `opacity`, `clip-path`, SVG strokes and shader values.

## 10. Respect for sacred statues

- Never crop off a deity's head, and never put text or buttons over a face.
- Never fade one deity's face into another. Dim one, then light the next.
- Never mirror a statue photo or video.
- No shaking, bouncing, glitching or melting.
- Never use a deity as a loader, icon or pattern. Use the lotus.
- Never create or alter a statue with AI.

## 11. Phones, access and speed

- Design for a 390 px wide phone first. Give phones their own lighter frames, fewer particles and shorter pinned sections.
- Wide films: on phones, draw them in the upper part of the screen, centred on the statue, with the text below.
- With `prefers-reduced-motion`, or without WebGL: still photos, no pinning, and a page that still looks finished.
- Keyboard use, visible focus, alt text, readable contrast.
- Load frames in passes (every 8th first). Never load both desktop and phone sets. Release them when far away.
- Lighthouse mobile performance 85 or higher, and no layout shift.
- Title, description, share image, `Store` and `Product` structured data, `sitemap.xml` and `robots.txt`. No fake reviews.

## 12. Confirmed facts

- Rimpoche Aruna Handicraft. "Handcrafted Heritage For Modern Living"
- Nagbahal, Lalitpur, Nepal. Sunday to Friday, 10:00 AM to 6:00 PM
- WhatsApp and phone +977 9840151586, second phone +977 9841298757
- `https://www.facebook.com/RimpocheArunaHandicraft`
- `https://www.instagram.com/rimpoche_aruna_handicraft/`
- Site address: `https://www.rimpochearunahandicraft.com.np/`

Ask the owner for everything else: email, statue names, metals, sizes, prices, making method, shipping, returns, registration details. Mark gaps as `[OWNER TO CONFIRM]`. Never invent claims about age, blessing, gold purity or awards.

## 13. How to work

1. Install and read the skills. Look at every asset.
2. Show me: how each video will be used, the folder structure, the motion plan for desktop and phone, missing files, and your questions. **Stop and wait for approval.**
3. Set up the project and media scripts.
4. Build Tara in the section 5 style, with its depth effect, on a test page. Compare a screenshot with `reference/image-style.png`. **Stop and show me.**
5. Build the scroll film and loader. **Stop and show me.**
6. Build the shrine walk. **Stop and show me.**
7. Build the remaining home sections, then the other pages.
8. After each step, run the build and check 390, 768 and 1440 px with screenshots at several scroll positions. Fix console errors and duplicated ScrollTriggers.
9. At the end, serve the `out/` folder locally and test every page and WhatsApp link from there, not only from the dev server.

**Deliver:** the project, a working `out/` folder, a README in simple language (start, add a statue, add a video, build, upload), and `MOTION.md` listing each animation with its file and settings.
