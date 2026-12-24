import type { Metadata, Viewport } from "next";
import { Marcellus, Mukta } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Interactions from "@/components/Interactions";
import Reveal from "@/components/Reveal";
import SmoothScroll from "@/components/SmoothScroll";
import WhatsAppButton from "@/components/WhatsAppButton";
import { site } from "@/lib/site";
import "./globals.css";

const marcellus = Marcellus({ weight: "400", subsets: ["latin"], variable: "--font-marcellus" });
const mukta = Mukta({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-mukta" });

const description = `${site.tagline} Metal statues from our shop in ${site.address}. Order on WhatsApp.`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Metal statues from Lalitpur, Nepal`, template: `%s | ${site.name}` },
  description,
  openGraph: { siteName: site.name, type: "website", description, images: [{ url: "/share.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#120708" };

// Shows the lotus loader once per visit, on the home page only. Runs before the first paint.
const loaderScript = `try{if(location.pathname==="/"&&!location.hash&&!sessionStorage.getItem("lotus-seen")&&matchMedia("(prefers-reduced-motion: no-preference)").matches)document.documentElement.dataset.loader="1"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${marcellus.variable} ${mukta.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: loaderScript }} />
      </head>
      <body id="top">
        <a className="skip" href="#content">Skip to content</a>
        <SmoothScroll />
        <Header />
        <main id="content" tabIndex={-1}>{children}</main>
        <Footer />
        <Reveal />
        <Interactions />
        <aside aria-label="Chat">
          <WhatsAppButton />
        </aside>
      </body>
    </html>
  );
}
