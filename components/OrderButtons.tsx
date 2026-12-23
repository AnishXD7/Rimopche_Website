import { interestLink, priceOf, type Statue } from "@/content/statues";

export default function OrderButtons({ statue }: { statue: Statue }) {
  return (
    <div className="buy">
      <p className="buy__price">{priceOf(statue)}</p>
      <a className="button" href={interestLink(statue)}>Order on WhatsApp</a>
    </div>
  );
}
