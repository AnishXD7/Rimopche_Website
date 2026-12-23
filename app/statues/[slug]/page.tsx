import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OrderButtons from "@/components/OrderButtons";
import PhotoZoom from "@/components/PhotoZoom";
import StatueCard from "@/components/StatueCard";
import StatueSection from "@/components/StatueSection";
import { findStatue, priceOf, relatedTo, statues } from "@/content/statues";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => statues.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const statue = findStatue((await params).slug);
  if (!statue) return {};
  const [photo] = statue.photos;
  return {
    title: statue.name,
    description: statue.description,
    alternates: { canonical: statue.href },
    openGraph: { title: statue.name, description: statue.line, images: [{ url: `${photo.base}-${photo.width}.webp`, width: photo.width, height: photo.height }] },
  };
}

export default async function StatuePage({ params }: Props) {
  const statue = findStatue((await params).slug);
  if (!statue) notFound();

  const details = [
    ["Deity", statue.deity],
    ["Finish", statue.finish],
    ["Metal", statue.material],
    ["Height", statue.height],
    ["Weight", statue.weight],
    ["Availability", statue.availability],
    ["Price", priceOf(statue)],
  ].filter(([, value]) => value); // Empty details stay hidden until the owner adds them.
  const product = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: statue.name,
    description: statue.description,
    url: `${site.url}${statue.href}`,
    image: statue.photos.map((p) => `${site.url}${p.base}-${p.width}.webp`),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(product) }} />
      <StatueSection statue={statue} main>
        <OrderButtons statue={statue} />
      </StatueSection>
      <div className="wrap about">
        <section aria-labelledby="photos-title">
          <h2 id="photos-title" className="title">{statue.photos.length > 1 ? "Photos" : "Photo"}</h2>
          <PhotoZoom photos={statue.photos} name={statue.name} />
        </section>
        <section aria-labelledby="details-title" className="about__details">
          <h2 id="details-title" className="title">Details</h2>
          <p>{statue.description}</p>
          <dl>
            {details.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </section>
      </div>
      <section className="wrap preview" aria-labelledby="related-title">
        <h2 id="related-title" className="title">You may also like</h2>
        <div className="grid grid--related">{relatedTo(statue).map((s) => <StatueCard key={s.slug} statue={s} />)}</div>
      </section>
    </>
  );
}
