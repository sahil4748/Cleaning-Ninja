import type { Metadata } from "next";
import Homepage from "@/components/homepage/restore/Restore";

const description =
  "Order, restored. Carpet, upholstery, rug, leather, tile and commercial cleaning, with selected packages and a free personalised quote.";
export const metadata: Metadata = {
  title: { absolute: "Gleamio Carpet Cleaning — Carpet & Upholstery Cleaning" },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Gleamio Carpet Cleaning — Carpet & Upholstery Cleaning",
    description,
    url: "/",
    images: [
      {
        url: "/og-image-1200x630.png",
        width: 1200,
        height: 630,
        alt: "Gleamio Carpet Cleaning",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Gleamio Carpet Cleaning — Carpet & Upholstery Cleaning",
    description,
    images: ["/og-image-1200x630.png"],
  },
};
export default function HomePage() {
  return (
    <>
      <Homepage />
    </>
  );
}
