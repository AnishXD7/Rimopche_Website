import type { Metadata } from "next";
import { mapLink, site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Phone and WhatsApp ${site.phone.label}. Email ${site.email}. ${site.address}.`,
  alternates: { canonical: "/contact/" },
};

export default function Contact() {
  return (
    <section className="wrap page contact" aria-labelledby="contact-title">
      <div>
        <h1 id="contact-title" className="title">Contact</h1>
        <p className="lead">Send us a message on WhatsApp, or call the shop during opening hours.</p>
        <a className="button" href={whatsappLink(`Namaste, I have a question for ${site.name}.`)} target="_blank" rel="noopener">Message on WhatsApp</a>
      </div>
      <dl className="facts">
        <div>
          <dt>Phone</dt>
          <dd><a href={site.phone.href}>{site.phone.label}</a></dd>
          <dd><a href={site.phone2.href}>{site.phone2.label}</a></dd>
        </div>
        <div><dt>Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div>
        <div>
          <dt>Store</dt>
          <dd>{site.address}</dd>
          <dd>{site.days}</dd>
          <dd>{site.time}</dd>
          <dd><a className="facts__more" href={mapLink} target="_blank" rel="noopener">Open in Google Maps</a></dd>
        </div>
        <div>
          <dt>Social media</dt>
          <dd><a href={site.facebook} target="_blank" rel="noopener">Facebook</a></dd>
          <dd><a href={site.instagram} target="_blank" rel="noopener">Instagram</a></dd>
        </div>
      </dl>
    </section>
  );
}
