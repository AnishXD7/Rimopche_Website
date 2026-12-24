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
    price: "18000",
    deity: "Tara",
    finish: "Gold and brown",
    line: "The goddess of compassion and protection, symbolizing hope, healing, and the power to overcome obstacles.",
    description:
      "Tara sits on a lotus base with her right hand open and lotus flowers rising at each shoulder. The face and jewellery are gold, the robe is a warm copper-brown, and small turquoise and red details run through the crown and necklaces.",
    alt: "Gold and copper-brown statue of Tara, seated on a lotus base with one foot resting on a small lotus.",
  },
  {
    slug: "buddha",
    name: "Buddha",
    price: "15000",
    deity: "Buddha",
    finish: "Gold and brown",
    line: "A timeless symbol of peace, wisdom, enlightenment, and inner harmony.",
    description:
      "The Buddha sits in stillness, his right hand reaching to the earth and a bowl resting in his left. A gold face and body stand out against a deep brown robe with a finely patterned gold edge.",
    alt: "Buddha statue with a gold face and brown robe, right hand touching the earth and a bowl in the left hand.",
  },
  {
    slug: "manjushree",
    name: "Manjushree",
    price: "15000",
    deity: "Manjushree",
    finish: "Gold and brown",
    line: "The embodiment of wisdom, knowledge, and enlightenment, symbolizing the power to overcome ignorance.",
    description:
      "Manjushree lifts a sword in his right hand, while a lotus rises beside his left shoulder. The crown, scrolls and jewellery are gold, set against copper-brown legs and base.",
    alt: "Statue of Manjushree seated on a lotus base, raising a sword, with a lotus at the left shoulder.",
  },
  {
    slug: "guru-rinpoche",
    name: "Guru Rinpoche",
    price: "30000",
    deity: "Guru Rinpoche",
    finish: "Gold and brown",
    line: "Symbolizing spiritual wisdom, protection, and transformation.",
    description:
      "Guru Rinpoche holds a vajra in his right hand and a skull cup with a vase in his left. He sits on a tall double lotus with broad gold-edged petals.",
    alt: "Statue of Guru Rinpoche holding a vajra, seated on a tall double lotus base with gold-edged petals.",
  },
  {
    slug: "bajrapani",
    name: "Bajrapani",
    price: "15000",
    deity: "Bajrapani",
    finish: "Painted",
    line: "The powerful protector of Buddhist teachings, symbolizing strength, courage, and the energy to overcome negativity.",
    description:
      "Bajrapani steps forward with a vajra raised in his right hand. Behind him stands a ring of flames, painted in red and orange with gold tips.",
    alt: "Statue of Bajrapani stepping forward with a raised vajra, in front of a painted ring of flames.",
  },
  {
    slug: "tara-gold",
    name: "Green Tara",
    price: "50000",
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
    price: "35000",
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
    price: "50000",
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
    price: "15000", 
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
    price: "35000",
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
    price: "35000",     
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
    price: "150000",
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
    price: "50000", 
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
    price: "50000",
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
    price: "50000", 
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
    price: "40000",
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
  href: `/collection/${entry.slug}/`,
  image: { ...(cutouts as Record<string, Picture>)[entry.slug], alt },
  photos: (photos as Record<string, Picture[]>)[entry.slug],
}));

export const findStatue = (slug: string) => statues.find((s) => s.slug === slug);

/** A plain number such as "50000" is shown as "NPR 50,000". Any other wording is shown as it is written. */
export const priceOf = (s: Statue) =>
  s.price && /^\d+$/.test(s.price) ? `NPR ${Number(s.price).toLocaleString("en-US")}` : (s.price ?? "Price on request");

/** The WhatsApp link on every statue. The price and page address show which one is meant, and WhatsApp shows its picture. */
export const interestLink = (s: Statue) =>
  whatsappLink(`Hello, I am interested in ${s.name}${s.price ? ` (${priceOf(s)})` : ""}\n${site.url}${s.href}`);
