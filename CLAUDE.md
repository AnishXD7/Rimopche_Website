# Rimpoche Aruna Handicraft website

Read `WEBSITE-BRIEF.md` in full before planning or changing anything. These rules always apply:

- **Static only.** Next.js with `output: "export"`. No backend, API routes, server actions, database, login or online payment. Orders go through WhatsApp: +977 9840151586.
- **Node and npm only.** No Python, no venv.
- **Never edit, rename, move or delete** anything in `assets/` or `reference/`. Prepared copies go in `public/`.
- **Statue images must match** `reference/image-style.png` and section 5 of the brief.
- **Sacred statues:** never crop off a head, cover a face, mirror a photo, blend two faces, shake or melt a statue, or create or alter a statue with AI.
- **Do not invent facts, prices, sizes, metals or claims.** Write `[OWNER TO CONFIRM]` and list it in the README.
- **Animation:** GSAP, Lenis and React Three Fiber only. GSAP code goes in `useGSAP`. Support `prefers-reduced-motion`.
- **Stop for approval** at every point marked in section 13 of the brief.
- **Before saying a step is done:** run `npm run build`, check 390, 768 and 1440 px with screenshots, and check the console.
- The owner is not a programmer. Explain in simple language and give exact steps.
