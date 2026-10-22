import { services, offers } from "@/components/homepage/renewal/content";

const art: Record<string, [string, string]> = {
  "carpet-cleaning": [
    "carpet",
    "A carpet extraction wand held flush against warm beige carpet",
  ],
  "upholstery-cleaning": [
    "upholstery-curtain",
    "Sculptural upholstered seating and softly draped curtains",
  ],
  "rugs-cleaning": [
    "rugs",
    "A textured rug anchoring a carefully composed room",
  ],
  "mattress-cleaning": ["mattress", "A calm bedroom with a neatly dressed bed"],
  "leather-cleaning": [
    "leather",
    "The rich grain and warm colour of leather furniture",
  ],
  "commercial-cleaning": [
    "commercial",
    "An open, considered commercial interior",
  ],
  "end-of-lease-cleaning": [
    "end-of-lease",
    "A light-filled interior ready for its next chapter",
  ],
  "stain-and-odour-removal": [
    "stain-odour",
    "A close view of a fabric surface",
  ],
  "tile-cleaning": ["tile-grout", "Architectural tile and grout detailing"],
  "pest-control": [
    "pest-control",
    "An architectural home opening onto a garden",
  ],
  "car-seats-cleaning": ["car-seats", "Tailored upholstery in a car interior"],
};
export const restorationServices = services.map((service) => ({
  ...service,
  image: `/media/restoration/services/${art[service.id][0]}-1280.webp`,
  imageMobile: `/media/restoration/services/${art[service.id][0]}-640.webp`,
  imageAlt: art[service.id][1],
}));
export const restorationPackages = offers.map((offer) => ({
  id: offer.id,
  title: offer.title,
  service: offer.service,
  description: offer.description,
  includes: offer.includes,
  canonicalId: (
    {
      "three-bedroom-carpet": "3-bedroom-carpet",
      "five-bedroom-carpet": "5-bedroom-carpet",
      "three-rugs": "3-rugs",
      "five-seat-fabric-lounge": "5-seat-fabric-lounge",
      "five-seat-leather-lounge": "5-seat-leather-lounge",
    } as Record<string, string>
  )[offer.id],
}));
export type QuoteSelection = { service: string; packageId?: string };
