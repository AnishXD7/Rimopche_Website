import { priceOf, type Statue } from "@/content/statues";
import OrderButtons from "./OrderButtons";
import PhotoZoom from "./PhotoZoom";

/** Name, price, order button, details and photos. The same in the window over the page and on the statue's own page. */
export default function StatueInfo({ statue, heading: Heading, id }: { statue: Statue; heading: "h1" | "h2"; id: string }) {
  const details = [
    ["Deity", statue.deity],
    ["Finish", statue.finish],
    ["Metal", statue.material],
    ["Height", statue.height],
    ["Weight", statue.weight],
    ["Availability", statue.availability],
    ["Price", priceOf(statue)],
  ].filter(([, value]) => value); // Empty details stay hidden until the owner adds them.

  return (
    <div className="sheet__info">
      <Heading id={id} className="title title--page">{statue.name}</Heading>
      <p className="lead">{statue.line}</p>
      <OrderButtons statue={statue} />
      <p className="sheet__text">{statue.description}</p>
      <dl className="sheet__facts">
        {details.map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <PhotoZoom photos={statue.photos} name={statue.name} />
    </div>
  );
}
