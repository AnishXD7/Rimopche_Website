import { interestLink, priceOf, type Statue } from "@/content/statues";
import StatueLink from "./StatueLink";
import StatuePicture from "./StatuePicture";

export default function StatueCard({ statue }: { statue: Statue }) {
  return (
    <article className="card" id={`statue-${statue.slug}`}>
      <StatueLink statue={statue} className="card__link">
      <span className="card__stage">
        <span className="card__lamp" />
        <span className="card__figure">
          <StatuePicture picture={statue.image} alt="" sizes="(min-width: 1000px) 27vw, (min-width: 640px) 37vw, 44vw" />
          <span className="card__shine" style={{ "--shape": `url(${statue.image.base}-640.avif)` } as React.CSSProperties} />
        </span>
      </span>
      <span className="card__name">{statue.name}</span>
      <span className="card__meta">{statue.finish}</span>
      <span className="card__price">{statue.availability === "Sold" ? "Sold" : priceOf(statue)}</span>
      </StatueLink>
      <a className="card__chat" href={interestLink(statue)} target="_blank" rel="noopener" aria-label={`WhatsApp about ${statue.name}`}>WhatsApp</a>
    </article>
  );
}
