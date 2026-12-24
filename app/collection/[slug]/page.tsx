import type { Metadata } from "next";
import StatueInfo from "@/components/StatueInfo";
import StatuePicture from "@/components/StatuePicture";
import { findStatue, statues } from "@/content/statues";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => statues.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const statue = findStatue((await params).slug)!;
  return {
    title: statue.name,
    description: statue.description,
    alternates: { canonical: statue.href },
    openGraph: {
      siteName: site.name,
      title: statue.name,
      description: statue.line,
      url: statue.href,
      images: [{ url: `/share/${statue.slug}.jpg`, width: 1200, height: 630, alt: statue.image.alt }],
    },
  };
}

const STOCK = { "In stock": "InStock", "Made to order": "MadeToOrder", Sold: "SoldOut" };

/** The statue's own page, for shared links and search engines. Inside the site a statue opens over the page instead. */
export default async function StatuePage({ params }: Props) {
  const statue = findStatue((await params).slug)!;
  const url = `${site.url}${statue.href}`;
  const product = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: statue.name,
    description: statue.description,
    image: [`${site.url}/share/${statue.slug}.jpg`],
    sku: statue.slug,
    url,
    ...(/^\d+$/.test(statue.price ?? "") && {
      offers: {
        "@type": "Offer",
        url,
        price: statue.price,
        priceCurrency: "NPR",
        ...(statue.availability && { availability: `https://schema.org/${STOCK[statue.availability]}` }),
        seller: { "@type": "Store", name: site.name },
      },
    }),
  };

  return (
    <section className="wrap page product" aria-labelledby="statue-title">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(product) }} />
      <a className="link" href="/collection/">All statues</a>
      <div className="sheet__inner">
        <div className="sheet__stage">
          <StatuePicture picture={statue.image} alt={statue.image.alt} sizes="(min-width: 900px) 36vw, 70vw" priority />
        </div>
        <StatueInfo statue={statue} heading="h1" id="statue-title" />
      </div>
    </section>
  );
}
