/** Confirmed facts from WEBSITE-BRIEF.md, section 12. The tagline is the owner's newer wording. */
export const site = {
  name: "Rimpoche Aruna Handicraft",
  tagline: "Crafted by hand, inspired by heritage, made to last forever.",
  url: "https://www.rimpochearunahandicraft.com.np",
  address: "Nagbahal, Lalitpur, Nepal",
  hours: "Sunday to Friday, 10:00 AM to 6:00 PM",
  phone: { label: "+977 9840151586", href: "tel:+9779840151586" },
  phone2: { label: "+977 9841298757", href: "tel:+9779841298757" },
  whatsapp: "9779840151586",
  email: "rimpochearunahandicraft@gmail.com",
  facebook: "https://www.facebook.com/RimpocheArunaHandicraft",
  instagram: "https://www.instagram.com/rimpoche_aruna_handicraft/",
};

export function whatsappLink(text: string) {
  return `https://api.whatsapp.com/send/?phone=${site.whatsapp}&text=${encodeURIComponent(text)}&type=phone_number&app_absent=0`;
}
