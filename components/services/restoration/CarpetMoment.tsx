"use client";
import { ArrowUpRight } from "lucide-react";
import RestorationFilm from "./RestorationFilm";

export default function CarpetMoment({ onQuote }: { onQuote: () => void }) {
  return (
    <section
      className="ar-carpet"
      id="carpet-film"
      aria-labelledby="carpet-title"
    >
      <RestorationFilm
        desktop="/media/restoration/extraction-desktop.mp4"
        mobile="/media/restoration/extraction-mobile.mp4"
        poster="/media/restoration/extraction-desktop.webp"
        mobilePoster="/media/restoration/extraction-mobile.webp"
        alt="Illustrative carpet-cleaning scene with an extraction wand moving across a textured floor"
        label="carpet cleaning film"
      />
      <div className="ar-film-top">
        <p className="ar-eyebrow">02 / A closer look</p>
        <span>Carpet cleaning</span>
      </div>
      <div className="ar-film-copy" data-reveal>
        <h2 id="carpet-title">
          A fresh perspective.
          <br />
          <em>From the ground up.</em>
        </h2>
        <p>
          There is a quiet difference in a cared-for carpet. It changes how the
          whole room feels.
        </p>
        <button className="ar-button ar-button-light" onClick={onQuote}>
          A fresh start underfoot
          <ArrowUpRight size={17} aria-hidden />
        </button>
      </div>
      <div className="ar-film-bottom">
        <span>Texture. Light. A little more life.</span>
      </div>
    </section>
  );
}
