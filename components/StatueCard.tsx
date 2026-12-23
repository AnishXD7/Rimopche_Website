import Link from "next/link";
import { interestLink, priceOf, type Statue } from "@/content/statues";
import StatuePicture from "./StatuePicture";

export default function StatueCard({ statue, priority }: { statue: Statue; priority?: boolean }) {
  return (
    <article className="card">
    <Link href={statue.href} className="card__link">
      <span className="card__stage">
        <StatuePicture picture={statue.image} alt="" sizes="(min-width: 900px) 28vw, 44vw" priority={priority} />
      </span>
      <span className="card__name">{statue.name}</span>
      <span className="card__meta">{statue.finish}</span>
      <span className="card__price">{priceOf(statue)}</span>
    </Link>
    <a className="card__chat" href={interestLink(statue)} aria-label={`Ask about ${statue.name} on WhatsApp`}>Ask on WhatsApp</a>
    </article>
  );
}
