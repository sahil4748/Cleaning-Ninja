"use client";
import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Plus, Minus } from "lucide-react";
import { restorationServices, type QuoteSelection } from "./content";

type Props = { onQuote: (selection: QuoteSelection) => void };
export default function ServiceCollection({ onQuote }: Props) {
  const [open, setOpen] = useState<string | null>("carpet-cleaning");
  return (
    <section
      className="ar-collection ar-section"
      id="collection"
      aria-labelledby="collection-title"
    >
      <div className="ar-section-heading" data-reveal>
        <p className="ar-eyebrow">01 / The collection</p>
        <h2 id="collection-title">
          A place for everything.
          <br />
          <em>Care for every detail.</em>
        </h2>
        <p className="ar-intro">
          From the texture beneath your feet to the room around you. Explore
          eleven ways to bring your space back into focus.
        </p>
      </div>
      <div className="ar-service-list">
        {restorationServices.map((service, index) => {
          const expanded = open === service.id;
          return (
            <article
              className={`ar-service${expanded ? " is-open" : ""}`}
              key={service.id}
              id={`service-${service.id}`}
            >
              <h3>
                <button
                  className="ar-service-trigger"
                  id={`trigger-${service.id}`}
                  aria-expanded={expanded}
                  aria-controls={`detail-${service.id}`}
                  onClick={() => setOpen(expanded ? null : service.id)}
                >
                  <span className="ar-service-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="ar-service-name">{service.name}</span>
                  <span className="ar-service-group">
                    {service.group === "fabrics"
                      ? "The tactile"
                      : service.group === "surfaces"
                        ? "The surfaces"
                        : "The spaces"}
                  </span>
                  <span className="ar-service-toggle">
                    {expanded ? (
                      <Minus size={20} aria-hidden />
                    ) : (
                      <Plus size={20} aria-hidden />
                    )}
                  </span>
                </button>
              </h3>
              <div
                id={`detail-${service.id}`}
                role="region"
                aria-labelledby={`trigger-${service.id}`}
                hidden={!expanded}
              >
                <div className="ar-service-detail">
                  <div className="ar-service-image">
                    <picture>
                      <source
                        media="(max-width: 700px)"
                        srcSet={service.imageMobile}
                      />
                      <Image
                        unoptimized
                        src={service.image}
                        loading={expanded ? "eager" : "lazy"}
                        alt={service.imageAlt}
                        fill
                        sizes="(max-width: 700px) 90vw, 48vw"
                      />
                    </picture>
                  </div>
                  <div className="ar-service-copy">
                    <p className="ar-service-description">
                      {service.description}
                    </p>
                    <p className="ar-eyebrow">Care to discuss in your quote</p>
                    <ul>
                      {service.includes.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <p className="ar-small">
                      Your final scope and treatment are agreed after assessing
                      the material, condition and requirements.
                    </p>
                    <button
                      type="button"
                      className="ar-text-link"
                      onClick={() => onQuote({ service: service.id })}
                    >
                      Enquire about {service.shortName.toLowerCase()}
                      <ArrowUpRight size={18} aria-hidden />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
