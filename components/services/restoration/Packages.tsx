"use client";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { restorationPackages, type QuoteSelection } from "./content";
export default function Packages({
  onQuote,
}: {
  onQuote: (selection: QuoteSelection) => void;
}) {
  return (
    <section
      className="ar-packages ar-section"
      id="packages"
      aria-labelledby="packages-title"
    >
      <div className="ar-package-aside" data-reveal>
        <p className="ar-eyebrow">03 / Better, together</p>
        <h2 id="packages-title">
          A considered
          <br />
          <em>combination.</em>
        </h2>
        <p>
          A few rooms. A favourite lounge. The pieces that belong together,
          brought into one simple enquiry.
        </p>
        <div className="ar-package-image">
          <Image
            src="/homepage/renewal/detail.webp"
            alt="Woven upholstery and textured carpet in soft daylight"
            fill
            sizes="(max-width: 700px) 90vw, 36vw"
          />
        </div>
      </div>
      <div className="ar-package-list">
        {restorationPackages.map((item, index) => (
          <article key={item.id} className="ar-package" data-reveal>
            <span className="ar-package-index">0{index + 1}</span>
            <div>
              <h3>
                {item.title}
                {index < 2 && <span>Carpet cleaning</span>}
              </h3>
              <p>{item.description}</p>
              <details>
                <summary>Explore package care</summary>
                <ul>
                  {item.includes.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <p>
                  Suitability, inclusions and final price are confirmed for your
                  space and materials.
                </p>
              </details>
            </div>
            <button
              onClick={() =>
                onQuote({ service: item.service, packageId: item.id })
              }
              aria-label={`Enquire about ${item.title}${index < 2 ? " carpet cleaning" : ""}`}
            >
              <ArrowUpRight size={23} aria-hidden />
            </button>
          </article>
        ))}
        <p className="ar-small ar-package-note">
          Each package is individually quoted. Tell us the sizes and condition
          so we can discuss the right scope for you.
        </p>
      </div>
    </section>
  );
}
