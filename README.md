# Rimpoche Aruna Handicraft website

A static website with four pages: Home, Collection, Visit and Contact. The header and footer are the same on every page, and a statue opens over the page. Each statue also has its own address, for example `/collection/tara/`. That is the link customers send you on WhatsApp, with the statue's picture. Orders are sent through WhatsApp. No payment, login or database.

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
6. Type `npm run share`. It makes the picture shown when the link is shared.
7. Click the new statue in the collection and check the crown, fingers and base by eye.

## Add a price, size or metal

Open `content/statues.ts`, find the statue, and add any of these lines inside its block:

```ts
price: "50000", // Shown as NPR 50,000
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

The film is cropped for phones by the `phone` line in `scripts/film.mjs`.

The earlier film, with Tara, Buddha and Guru Rinpoche turning, can be made again with `npm run turn`. **It replaces the film that is used now.**

## Change the logo

1. Put the new file in `assets/logo/` and write its name after `SOURCE` in `scripts/logo.mjs`.
2. If the drawing sits in a different place, change the `box` numbers in the same file.
3. Type `npm run logo`, then `npm run build`

The script removes the pale background and turns the lines gold, so the logo is clear on the dark site.
It also makes the small browser tab icon from the figure in the logo (the `ICON` numbers in the same file).

## Add a video for one statue

Put it in `assets/videos/statues/` with the statue short name, for example `tara.mp4`. Film one slow, full turn on a plain background. The site has no turning viewer yet, because no such video has been supplied. Ask your developer to add it when you have one.

## Change the featured statues or the close-ups

- Featured statues on the home page: the `FEATURED` list in `app/page.tsx`. Phones show the first three.
- Close-up pictures: `scripts/details.mjs`, then type `npm run details`

## Change the address, hours, phone, email or map

Open `lib/site.ts`. Each detail is written there once and used on every page. The map searches Google for the shop name and address, so it follows your own Google Maps listing.

## Build and upload

1. Type `npm run build`
2. Upload everything **inside** the `out/` folder to the main folder of your web host.

## WhatsApp

The round button and all order buttons open WhatsApp with a message already written to +977 9840151586.
They use the free WhatsApp "click to chat" link. To change the number, open `lib/site.ts`.

## Waiting for the owner

These are hidden on the site until you add them:

- **Every statue** (`content/statues.ts`): metal, height, size, weight, price, availability. Please also check each name. The names come from looking at the photos.

Please also check:

- **Price of Buddha in brown:** it is NPR 150,000, much higher than the others (15,000 to 50,000). Is there one zero too many?
- **Delivery, payment and returns:** [OWNER TO CONFIRM]. The site says nothing about them yet. Customers will ask: where do you deliver, what does it cost, how can they pay, and can they return a statue?
- **Email:** the site now shows Rimpochebikram@gmail.com everywhere. Before, it showed rimpochearunahandicraft@gmail.com. Please confirm which one customers should use.
- **Bajrapani:** the picture on the site differs from the real photo (WhatsApp, 2.15.55 PM) in its flames and scarves. Please compare them.
- **Photos:** a new, clear photo is needed for Jambhala on a tall throne, Ganesh with the leaf frame, and Tara wrapped in plastic (WhatsApp, 2.15.34 PM).
- **Two short statue videos:** not used. They are small, and each one blends one statue into another.

## Change the speed of the hero film

1. Open `components/HeroVideo.tsx`.
2. Change the number after `const SPEED =`. `1` is slow, `1.6` is the speed now, `2` is fast.
3. Save, then run `npm run build`.
