# Rimpoche Aruna Handicraft website

A static website. Orders are sent through WhatsApp. No payment, login or database.

## Start the website on this computer

1. Open this folder in a terminal.
2. The first time only, type `npm install`
3. Type `npm run dev`
4. Open http://localhost:3000

The hero film always plays. If the rest of the site does not move, turn on **Settings > Accessibility > Visual effects > Animation effects** in Windows.

## Add a statue

1. Put the photo in `assets/images/`. Show the whole statue, with no plastic and with space on every side.
2. Open `scripts/cutout.mjs`. Copy one line in the `STATUES` list, then change the short name and the photo name.
3. Open `scripts/photos.mjs` and do the same in the `PHOTOS` list. Use the same short name.
4. Type `npm run cutout your-short-name`, then `npm run photos`
5. Open `content/statues.ts`. Copy one statue block, use the same short name as `slug`, and change the words.
6. Look at the new page and check the crown, fingers and base by eye.

## Add a price, size or metal

Open `content/statues.ts`, find the statue, and add any of these lines inside its block:

```ts
price: "NPR 00,000",
material: "...",
height: "...",
size: "Medium", // Small, Medium or Large. Turns on the size filter
weight: "...",
availability: "In stock", // In stock, Made to order or Sold
```

## Change the hero video

1. Put the new film in `assets/videos/hero/`.
2. In `scripts/film.mjs`, change the file name after `SOURCE`. For `STILL`, choose a moment in seconds when a statue is fully lit, and write the same number after `OPEN` in `components/HeroVideo.tsx`.
3. Type `npm run film` (about 2 minutes), then `npm run build`

The film starts by itself and loops without stopping.

The film is cropped for phones by the `phone` line in `scripts/film.mjs`.

## Add a video for one statue

Put it in `assets/videos/statues/` with the statue short name, for example `tara.mp4`. Film one slow, full turn on a plain background. The site has no turning viewer yet, because no such video has been supplied. Ask your developer to add it when you have one.

## Change the shrine walk or the close-ups

- Statues in the walk: the `FEATURED` list in `app/page.tsx`. Phones show the first three.
- Close-up pictures: `scripts/details.mjs`, then type `npm run details`

## Build and upload

1. Type `npm run build`
2. Upload everything **inside** the `out/` folder to the main folder of your web host.

## Add the shop details (craft, story, delivery, returns, payment)

Open `content/shop.ts` and write between the quotes. Empty lines are hidden on the website.
After any change, type `npm run build` and upload `out/` again.

## WhatsApp

The round button on every page and all order buttons open WhatsApp with a message already written to +977 9840151586.
They use the free WhatsApp "click to chat" link. To change the number, open `lib/site.ts`.

## Waiting for the owner

These are hidden on the site until you add them:

- **Every statue** (`content/statues.ts`): metal, height, size, weight, price, availability. Please also check each name. The names come from looking at the photos.
- **Shop** (`content/shop.ts`): how the statues are made, metals, makers, shop story, delivery time and cost, returns, damage, payment, cancelling, registration, law, how long you keep messages, web host.

Please also check:

- **Privacy and Terms** say "Draft" at the top. Read them. When you agree, open `app/privacy/page.tsx` and `app/terms/page.tsx` and delete the word `draft` after the title.
- **Bajrapani:** the picture on the site differs from the real photo (WhatsApp, 2.15.55 PM) in its flames and scarves. Please compare them.
- **Photos:** a new, clear photo is needed for Jambhala on a tall throne, Ganesh with the leaf frame, and Tara wrapped in plastic (WhatsApp, 2.15.34 PM). A workshop video is also missing.
- **Two short statue videos:** not used. They are small, and each one blends one statue into another.
