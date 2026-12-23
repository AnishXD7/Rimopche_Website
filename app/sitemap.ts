import type { MetadataRoute } from "next";
import { statues } from "@/content/statues";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/collection/", "/craft/", "/story/", "/visit/", "/shipping/", "/privacy/", "/terms/", ...statues.map((s) => s.href)].map((path) => ({ url: site.url + path }));
}
