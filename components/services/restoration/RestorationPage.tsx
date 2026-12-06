"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import ServiceCollection from "./ServiceCollection";
import CarpetMoment from "./CarpetMoment";
import RestorationFilm from "./RestorationFilm";
import Packages from "./Packages";
import QuoteForm from "./QuoteForm";
import MobileCtaBar from "@/components/brand/MobileCtaBar";
import { useRestorationMotion } from "./useRestorationMotion";
import type { QuoteSelection } from "./content";
import "./restoration.css";

export default function RestorationPage() {
  const root = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<QuoteSelection>({ service: "" });
  const [resetKey, setResetKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [quoteInView, setQuoteInView] = useState(false);
  useRestorationMotion(root);
  useEffect(() => {
    const target = document.getElementById("quote");
    if (!target) return;
    const io = new IntersectionObserver(([entry]) => setQuoteInView(entry.isIntersecting), { threshold: 0.15 });
    io.observe(target);
    return () => io.disconnect();
  }, []);
  function quote(next?: QuoteSelection) {
    if (busy) return;
    setSelection(next || { service: "" });
    setResetKey((value) => value + 1);
    requestAnimationFrame(() => {
      const target = document.getElementById("ar-form-title");
      target?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "start",
      });
      target?.focus({ preventScroll: true });
    });
  }
  return (
    <div className="ar-page" ref={root}>
      <a className="ar-skip" href="#ar-main">
        Skip to content
      </a>
      <header className="ar-header">
        <Link href="/" className="ar-logo" aria-label="Gleamio Carpet Cleaning home">
          <Image
            src="/branding/logo-horizontal-gold-ivory.svg"
            alt="Gleamio Carpet Cleaning"
            width={1347}
            height={472}
          />
        </Link>
        <nav aria-label="Services navigation">
          <a href="#collection">The collection</a>
          <a href="#packages">Packages</a>
        </nav>
        <button
          className="ar-header-quote"
          disabled={busy}
          onClick={() => quote()}
        >
          Get a Free Quote
          <ArrowUpRight size={16} aria-hidden />
        </button>
      </header>
      <main id="ar-main">
        <section className="ar-hero" aria-labelledby="ar-title">
          <div className="ar-hero-top">
            <p className="ar-eyebrow">The art of restoration</p>
            <p className="ar-hero-edition">Gleamio Carpet Cleaning / Our services</p>
          </div>
          <h1 id="ar-title">
            <span>EVERY SPACE.</span>
            <span>
              A NEW <em>STANDARD.</em>
            </span>
          </h1>
          <div className="ar-hero-frame">
            <RestorationFilm
              className="ar-hero-image"
              desktop="/media/restoration/opening-desktop.mp4"
              mobile="/media/restoration/opening-mobile.mp4"
              poster="/media/restoration/opening-desktop.webp"
              mobilePoster="/media/restoration/opening-mobile.webp"
              alt="A light-filled architectural living room with sculptural furniture, warm stone and soft carpet"
              label="opening room film"
              priority
            />
            <div className="ar-hero-image-label">
              <span>
                A little care.
                <br />A different feeling.
              </span>
              <span>
                01—11
                <br />
                Cleaning services for your space
              </span>
            </div>
          </div>
          <div className="ar-hero-foot">
            <p>
              Carpet, upholstery & complete-space care.
              <br />
              For the rooms and things you love.
            </p>
            <a href="#collection" className="ar-explore">
              Explore the collection
              <span>
                <ArrowDown size={18} aria-hidden />
              </span>
            </a>
          </div>
        </section>
        <ServiceCollection onQuote={quote} />
        <CarpetMoment onQuote={() => quote({ service: "carpet-cleaning" })} />
        <section
          className="ar-approach ar-section"
          aria-labelledby="approach-title"
        >
          <div data-reveal>
            <p className="ar-eyebrow">The way we see it</p>
            <h2 id="approach-title">
              Good care begins
              <br />
              <em>with a closer look.</em>
            </h2>
          </div>
          <div className="ar-approach-steps">
            <div data-reveal>
              <span>01</span>
              <h3>Your space.</h3>
              <p>
                Tell us about the rooms, surfaces and pieces that need
                attention.
              </p>
            </div>
            <div data-reveal>
              <span>02</span>
              <h3>A considered plan.</h3>
              <p>
                Material, condition and scope guide the approach and your
                personalised quote.
              </p>
            </div>
            <div data-reveal>
              <span>03</span>
              <h3>The details, agreed.</h3>
              <p>
                Confirm the work, price and appointment with us before your
                clean.
              </p>
            </div>
          </div>
        </section>
        <Packages onQuote={quote} />
        <section
          className="ar-quote ar-section"
          id="quote"
          aria-labelledby="quote-title"
        >
          <div className="ar-quote-intro" data-reveal>
            <p className="ar-eyebrow">04 / Your next chapter</p>
            <h2 id="quote-title">
              Let’s make
              <br />
              <em>room for better.</em>
            </h2>
            <p>
              One room or a whole space.
              <br />
              Tell us what you have in mind.
            </p>
            <a href="mailto:contact@cleaningninja.co" className="ar-text-link">
              contact@cleaningninja.co
              <ArrowUpRight size={16} aria-hidden />
            </a>
            <span className="ar-quote-seal" aria-hidden>
              Care, considered.
            </span>
          </div>
          <QuoteForm
            selection={selection}
            onSelection={setSelection}
            resetKey={resetKey}
            onBusyChange={setBusy}
          />
        </section>
      </main>
      <footer className="ar-footer">
        <div className="ar-footer-top">
          <span className="ar-eyebrow">Gleamio Carpet Cleaning</span>
          <a href="#ar-main" className="ar-back">
            Back to top
            <ArrowUpRight size={16} aria-hidden />
          </a>
        </div>
        <p className="ar-footer-statement">
          Your mess
          <br />
          <em>our mission.</em>
        </p>
        <div className="ar-footer-bottom">
          <Link href="/" className="ar-footer-logo">
            <Image
              src="/branding/logo-horizontal-gold-ivory.svg"
              alt="Gleamio Carpet Cleaning home"
              width={1347}
              height={472}
            />
          </Link>
          <p>Spaces cared for. Life lived in.</p>
          <nav aria-label="Legal">
            <Link href="/legal/privacy">Privacy</Link>
            <Link href="/legal/terms">Terms</Link>
          </nav>
        </div>
      </footer>
      <MobileCtaBar
        visible={!quoteInView}
        label="Get a Free Quote"
        disabled={busy}
        onQuote={() => quote()}
        secondary={
          <a href="#collection" className="ar-mbar-link">
            11 services
            <ArrowDown size={14} aria-hidden />
          </a>
        }
      />
    </div>
  );
}
