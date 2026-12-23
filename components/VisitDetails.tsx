import { site, whatsappLink } from "@/lib/site";

export default function VisitDetails({ main = false }: { main?: boolean }) {
  const Title = main ? "h1" : "h2";
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.name}, ${site.address}`)}`;
  return (
    <section className="visit" data-main={main || undefined} aria-labelledby="visit-title">
      <div className="wrap visit__inner">
        <div>
          <Title id="visit-title" className="title">Visit the shop</Title>
          <p className="visit__lead">See the statues in person, or send us a message and ask for more photos.</p>
          <div className="visit__actions">
            <a className="button button--dark" href={whatsappLink(`Namaste, I would like to know more about your statues.`)}>Message on WhatsApp</a>
            <a className="link link--dark" href={map}>Find us on the map</a>
          </div>
        </div>
        <dl className="visit__facts">
          <div><dt>Address</dt><dd>{site.address}</dd></div>
          <div><dt>Open</dt><dd>{site.hours}</dd></div>
          <div>
            <dt>Phone and WhatsApp</dt>
            <dd><a href={site.phone.href}>{site.phone.label}</a></dd>
          </div>
          <div><dt>Second phone</dt><dd><a href={site.phone2.href}>{site.phone2.label}</a></dd></div>
          <div><dt>Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div>
        </dl>
      </div>
    </section>
  );
}
