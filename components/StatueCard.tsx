import { interestLink, priceOf, type Statue } from "@/content/statues";
import StatueLink from "./StatueLink";
import StatuePicture from "./StatuePicture";

export default function StatueCard({ statue }: { statue: Statue }) {
  return (
    <article className="card" id={`statue-${statue.slug}`}>
      <StatueLink statue={statue} className="card__link">
      <span className="card__stage">
        <StatuePicture picture={statue.image} alt="" sizes="(min-width: 1000px) 21vw, (min-width: 640px) 29vw, 44vw" />
      </span>
      <span className="card__name">{statue.name}</span>
      <span className="card__meta">{statue.finish}</span>
      <span className="card__price">{priceOf(statue)}</span>
      </StatueLink>
      <a className="card__chat" href={interestLink(statue)} target="_blank" rel="noopener" aria-label={`WhatsApp about ${statue.name}`}>WhatsApp</a>
    </article>
  );
}
