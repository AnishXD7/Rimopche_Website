import type { Metadata } from "next";
import StoreMap from "@/components/StoreMap";
import { mapLink, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Visit our store",
  description: `${site.address}. Open ${site.days}, ${site.time}. Phone and WhatsApp ${site.phone.label}.`,
  alternates: { canonical: "/visit/" },
};

export default function Visit() {
  return (
    <section className="wrap page" aria-labelledby="visit-title">
      <div className="visit intro intro--open" data-glow>
        <div className="visit__info">
          <h1 id="visit-title" className="title">Visit Our Store</h1>
          <dl className="facts">
            <div><dt>Address</dt><dd>{site.address}</dd></div>
            <div><dt>Opening days</dt><dd>{site.days}</dd></div>
            <div><dt>Opening hours</dt><dd>{site.time}</dd></div>
          </dl>
          <a className="button" href={mapLink} target="_blank" rel="noopener">Open in Google Maps</a>
        </div>
        <StoreMap className="visit__map" />
      </div>
    </section>
  );
}
