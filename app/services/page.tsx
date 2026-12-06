import type { Metadata } from "next";
import { Hanken_Grotesk, Instrument_Serif } from "next/font/google";
import RestorationPage from "@/components/services/restoration/RestorationPage";
import { SITE_CONFIG } from "@/lib/site-config";

const sans = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--restoration-sans",
  display: "swap",
});
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--restoration-serif",
  display: "swap",
});
const title = "The Art of Restoration — Our Services | Gleamio Carpet Cleaning";
const description =
  "Explore eleven cleaning services for the spaces and things you care about. Carpet, upholstery, rugs, leather, tile and more, with a free personalised quote.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/services" },
  robots: { index: SITE_CONFIG.indexable, follow: SITE_CONFIG.indexable },
  openGraph: {
    title,
    description,
    url: "/services",
    images: [
      {
        url: "/homepage/renewal/hero.webp",
        width: 1920,
        height: 1080,
        alt: "A calm architectural living space",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/homepage/renewal/hero.webp"],
  },
};
export default function ServicesPage() {
  return (
    <div className={`${sans.variable} ${serif.variable}`}>
      <RestorationPage />
    </div>
  );
}
