import type { Metadata } from "next";
import CarpetPage from "@/components/services/carpet/CarpetPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/schema";
import { SITE_CONFIG, SITE_URL } from "@/lib/site-config";


const path = "/services/carpet-cleaning";
const title = "Carpet Cleaning | Gleamio Carpet Cleaning";
const description =
  "Explore professional carpet cleaning, our cleaning process and the benefits of fresh carpets. Request a free personalised quote from Gleamio Carpet Cleaning.";
const image = {
  url: "/media/carpet-cleaning/poster.webp",
  width: 1920,
  height: 1080,
  alt: "Professional carpet cleaning in progress",
};

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  robots: { index: SITE_CONFIG.indexable, follow: SITE_CONFIG.indexable },
  openGraph: {
    title,
    description,
    url: path,
    type: "website",
    images: [image],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [image.url],
  },
};

export default function CarpetCleaningPage() {
  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Carpet Cleaning",
            description,
            url: `${SITE_URL}${path}`,
            provider: { "@id": `${SITE_URL}#organization` },
          },
          breadcrumbSchema([
            { name: "Home", href: "/" },
            { name: "Carpet Cleaning", href: path },
          ]),
        ]}
      />
      <CarpetPage />
    </>
  );
}
