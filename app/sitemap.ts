import type { MetadataRoute } from "next";
import { statues } from "@/content/statues";
import { pages, site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [...pages, ...statues].map((page) => ({ url: `${site.url}${page.href}` }));
}
