import { mapEmbed, site } from "@/lib/site";

/** The shop on Google Maps, in Google's own colours. */
export default function StoreMap({ className, lazy = false }: { className: string; lazy?: boolean }) {
  return (
    <div className={`map ${className}`}>
      <iframe src={mapEmbed} title={`Google map showing ${site.name}`} loading={lazy ? "lazy" : undefined} referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
    </div>
  );
}
