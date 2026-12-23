import cutouts from "./cutouts.json";
import photos from "./photos.json";
import { site, whatsappLink } from "@/lib/site";

export type Picture = {
  /** Path without size or extension, as written by the media scripts. */
  base: string;
  width: number;
  height: number;
  widths: number[];
};
export type StatueImage = Picture & { alt: string };

type Entry = {
  slug: string;
  name: string;
  deity: string;
  /** What the photo shows, not a claim about the metal. */
  finish: "Gold and brown" | "Gold" | "Brown" | "Painted";
  line: string;
  description: string;
  /** Read aloud by screen readers. */
  alt: string;
  // Leave these out until the owner confirms them.
  material?: string;
  height?: string;
  size?: "Small" | "Medium" | "Large";
  weight?: string;
  price?: string;
  availability?: "In stock" | "Made to order" | "Sold";
};

// The order here is the order in the collection.
const entries: Entry[] = [
  {
    slug: "tara",
    name: "Tara",
    deity: "Tara",
    finish: "Gold and brown",
    line: "One foot rests on a lotus, ready to rise and help.",
    description:
      "Tara sits on a lotus base with her right hand open and lotus flowers rising at each shoulder. The face and jewellery are gold, the robe is a warm copper-brown, and small turquoise and red details run through the crown and necklaces.",
    alt: "Gold and copper-brown statue of Tara, seated on a lotus base with one foot resting on a small lotus.",
  },
  {
    slug: "buddha",
    name: "Buddha",
    deity: "Buddha",
    finish: "Gold and brown",
    line: "One hand reaches down to touch the earth.",
    description:
      "The Buddha sits in stillness, his right hand reaching to the earth and a bowl resting in his left. A gold face and body stand out against a deep brown robe with a finely patterned gold edge.",
    alt: "Buddha statue with a gold face and brown robe, right hand touching the earth and a bowl in the left hand.",
  },
  {
    slug: "manjushree",
    name: "Manjushree",
    deity: "Manjushree",
    finish: "Gold and brown",
    line: "The raised sword cuts through confusion.",
    description:
      "Manjushree lifts a sword in his right hand, while a lotus rises beside his left shoulder. The crown, scrolls and jewellery are gold, set against copper-brown legs and base.",
    alt: "Statue of Manjushree seated on a lotus base, raising a sword, with a lotus at the left shoulder.",
  },
  {
    slug: "guru-rinpoche",
    name: "Guru Rinpoche",
    deity: "Guru Rinpoche",
    finish: "Gold and brown",
    line: "Seated high on a double lotus, vajra in hand.",
    description:
      "Guru Rinpoche holds a vajra in his right hand and a skull cup with a vase in his left. He sits on a tall double lotus with broad gold-edged petals.",
    alt: "Statue of Guru Rinpoche holding a vajra, seated on a tall double lotus base with gold-edged petals.",
  },
  {
    slug: "bajrapani",
    name: "Bajrapani",
    deity: "Bajrapani",
    finish: "Painted",
    line: "A fierce protector, standing in a ring of flame.",
    description:
      "Bajrapani steps forward with a vajra raised in his right hand. Behind him stands a ring of flames, painted in red and orange with gold tips.",
    alt: "Statue of Bajrapani stepping forward with a raised vajra, in front of a painted ring of flames.",
  },
  {
    slug: "tara-gold",
    name: "Green Tara",
    deity: "Tara",
    finish: "Gold",
    line: "Lotus flowers open at each shoulder.",
    description:
      "Tara in a gold finish from crown to base, with fine patterns cut into the robe. Her right foot rests on a small lotus and flowers open at both shoulders.",
    alt: "Gold statue of Green Tara seated on a lotus base, with flowers at both shoulders.",
  },
  {
    slug: "chenrezig",
    name: "Chenrezig",
    deity: "Chenrezig",
    finish: "Gold and brown",
    line: "Two hands meet in prayer, two hold beads and a lotus.",
    description:
      "Four-armed Chenrezig joins two hands at the heart. The other two hold prayer beads and a lotus. He sits on a gold double lotus above a patterned base.",
    alt: "Four-armed statue of Chenrezig with two hands joined at the heart, seated on a double lotus base.",
  },
  {
    slug: "namgyalma",
    name: "Namgyalma",
    deity: "Namgyalma",
    finish: "Gold and brown",
    line: "Three faces, eight arms, one calm gaze.",
    description:
      "Namgyalma has three faces and eight arms, each hand holding its own object. A small Buddha sits in one raised palm. Gold arms and scrolls frame a brown robe.",
    alt: "Statue of Namgyalma with three faces and eight arms, holding a small Buddha in one raised hand.",
  },
  {
    slug: "guru-rinpoche-staff",
    name: "Guru Rinpoche with staff",
    deity: "Guru Rinpoche",
    finish: "Gold and brown",
    line: "A tall staff rests at his shoulder.",
    description:
      "Guru Rinpoche with his staff at his left shoulder, a vajra in his right hand and a skull cup with a vase in his left. The brown robe is edged with fine gold patterns.",
    alt: "Statue of Guru Rinpoche in a brown robe with gold patterns, holding a vajra, with a tall staff at his shoulder.",
  },
  {
    slug: "guru-rinpoche-double-lotus",
    name: "Guru Rinpoche on double lotus",
    deity: "Guru Rinpoche",
    finish: "Gold and brown",
    line: "Staff at his shoulder, two rows of lotus below.",
    description:
      "Guru Rinpoche with a gold face, brown robe and a long staff with a flowing scarf. The base has two rows of lotus petals above a patterned rim.",
    alt: "Statue of Guru Rinpoche with a gold face and a long staff, seated on a double lotus base.",
  },
  {
    slug: "guru-rinpoche-gold",
    name: "Golden Guru Rinpoche",
    deity: "Guru Rinpoche",
    finish: "Gold",
    line: "Gold from crown to lotus, patterned throughout.",
    description:
      "Guru Rinpoche in a gold finish, with close patterns across the robe and base. His staff rests at his left shoulder.",
    alt: "Gold-finished statue of Guru Rinpoche with a staff, seated on a patterned lotus base.",
  },
  {
    slug: "buddha-brown",
    name: "Buddha in brown",
    deity: "Buddha",
    finish: "Brown",
    line: "A quiet face above a robe full of carving.",
    description:
      "The Buddha in one deep brown finish, touching the earth with his right hand. The robe and double lotus base are covered in raised patterns.",
    alt: "Brown Buddha statue with a carved robe, right hand touching the earth, on a patterned double lotus base.",
  },
  {
    slug: "namgyalma-gold",
    name: "Golden Namgyalma",
    deity: "Namgyalma",
    finish: "Gold and brown",
    line: "Eight arms open like a flower.",
    description:
      "Namgyalma with three faces and eight arms, brightly finished in gold with brown legs. Blue and red details mark the hair and crown.",
    alt: "Bright gold statue of Namgyalma with three faces and eight arms, seated on a lotus base.",
  },
  {
    slug: "jambhala-gold",
    name: "Golden Jambhala",
    deity: "Jambhala",
    finish: "Gold",
    line: "A generous figure in a frame of gold leaves.",
    description:
      "Jambhala sits at ease on a double lotus, framed by a halo of leaves. The gold finish has small coloured details, and one foot rests on a lotus.",
    alt: "Gold statue of Jambhala seated in front of a leaf-shaped halo, on a double lotus base.",
  },
  {
    slug: "jambhala-painted",
    name: "Painted Jambhala",
    deity: "Jambhala",
    finish: "Painted",
    line: "Every petal and leaf in full colour.",
    description:
      "Jambhala painted in blue, green, yellow and red, from the leaf halo down to the petals of the base. Small gold details catch the light.",
    alt: "Brightly painted statue of Jambhala in front of a blue and green leaf halo, on a colourful lotus base.",
  },
  {
    slug: "ganesh",
    name: "Ganesh",
    deity: "Ganesh",
    finish: "Gold and brown",
    line: "Trunk curled, scarf flowing, wide lotus below.",
    description:
      "Four-armed Ganesh sits on a wide lotus base with his trunk curled over a bowl. The polished gold scarf flows out on both sides.",
    alt: "Statue of four-armed Ganesh with a tall crown and flowing scarf, seated on a wide lotus base.",
  },
];

export type Statue = Omit<Entry, "alt"> & { href: string; image: StatueImage; photos: Picture[] };

export const statues: Statue[] = entries.map(({ alt, ...entry }) => ({
  ...entry,
  href: `/statues/${entry.slug}/`,
  image: { ...(cutouts as Record<string, Picture>)[entry.slug], alt },
  photos: (photos as Record<string, Picture[]>)[entry.slug],
}));

export const findStatue = (slug: string) => statues.find((s) => s.slug === slug);

export const priceOf = (s: Statue) => s.price ?? "Price on request";

/** Same deity first, then the next ones in the collection. */
export function relatedTo(statue: Statue, count = 3) {
  const at = statues.indexOf(statue);
  const others = [...statues.slice(at + 1), ...statues.slice(0, at)];
  return [...others.filter((s) => s.deity === statue.deity), ...others.filter((s) => s.deity !== statue.deity)].slice(0, count);
}

/** The WhatsApp link on every statue. The page address shows which one is meant. */
export const interestLink = (s: Statue) => whatsappLink(`Hello, I am interested in ${s.name}\n${site.url}${s.href}`);

export function orderLink(items: { statue: Statue; count: number }[]) {
  const lines = items.map(({ statue, count }, i) =>
    [`${i + 1}. ${statue.name} (${statue.finish}) x ${count}`, `   ${priceOf(statue)}`, `   ${site.url}${statue.href}`].join("\n"),
  );
  return whatsappLink(
    `Namaste, I would like to order from ${site.name}:\n\n${lines.join("\n\n")}\n\nPlease confirm the price, size and delivery.`,
  );
}
