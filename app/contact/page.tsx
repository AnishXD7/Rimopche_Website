import type { Metadata } from "next";
import { FacebookIcon, InstagramIcon, MailIcon, PhoneIcon } from "@/components/icons";
import { mapLink, site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Phone and WhatsApp ${site.phone.label}. Email ${site.email}. ${site.address}.`,
  alternates: { canonical: "/contact/" },
};

export default function Contact() {
  return (
    <section className="wrap page contact" aria-labelledby="contact-title">
      <div className="intro">
        <h1 id="contact-title" className="title">Contact</h1>
        <p className="lead">Send us a message on WhatsApp, or call the shop during opening hours.</p>
        <a className="button" href={whatsappLink(`Namaste, I have a question for ${site.name}.`)} target="_blank" rel="noopener">Message on WhatsApp</a>
      </div>
      <dl className="facts">
        <div data-glow>
          <dt>Phone</dt>
          <dd className="facts__icon"><a href={site.phone.href}><PhoneIcon />{site.phone.label}</a></dd>
          <dd className="facts__icon"><a href={site.phone2.href}><PhoneIcon />{site.phone2.label}</a></dd>
        </div>
        <div data-glow><dt>Email</dt><dd className="facts__icon"><a href={`mailto:${site.email}`}><MailIcon />{site.email}</a></dd></div>
        <div data-glow>
          <dt>Store</dt>
          <dd>{site.address}</dd>
          <dd>{site.days}</dd>
          <dd>{site.time}</dd>
          <dd><a className="facts__more" href={mapLink} target="_blank" rel="noopener">Open in Google Maps</a></dd>
        </div>
        <div data-glow>
          <dt>Social media</dt>
          <dd className="facts__icon"><a href={site.facebook} target="_blank" rel="noopener"><FacebookIcon />Facebook</a></dd>
          <dd className="facts__icon"><a href={site.instagram} target="_blank" rel="noopener"><InstagramIcon />Instagram</a></dd>
        </div>
      </dl>
    </section>
  );
}
