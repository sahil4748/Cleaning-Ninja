"use client";

import type { ReactNode } from "react";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { BUSINESS_CONFIG } from "@/content/business-config";

/**
 * Thumb-reach conversion bar for small screens (shown at <= 899px by globals.css).
 * - Primary: the page's existing quote CTA (button or anchor to the quote form).
 * - Email icon-button (mailto). A "Call" button appears automatically when
 *   BUSINESS_CONFIG.publicPhone is set; no number is shown until then.
 * Respects the home-bar safe area; pages add bottom padding to their footer
 * (var(--g-mbar-space)) so the bar never covers content.
 */
export default function MobileCtaBar({
  visible,
  label = "Get a free quote",
  onQuote,
  quoteHref = "#quote",
  disabled = false,
  secondary,
  quoteAriaLabel,
}: {
  visible: boolean;
  label?: string;
  onQuote?: () => void;
  quoteHref?: string;
  disabled?: boolean;
  secondary?: ReactNode;
  quoteAriaLabel?: string;
}) {
  const phone = BUSINESS_CONFIG.publicPhone;
  const tel = phone ? `tel:${String(phone).replace(/[^\d+]/g, "")}` : null;
  return (
    <div className={`g-mbar${visible ? " is-on" : ""}`} inert={!visible} aria-hidden={!visible}>
      {secondary}
      {tel && (
        <a className="g-mbar-icon" href={tel} aria-label={`Call ${phone}`}>
          <Phone size={19} strokeWidth={1.6} aria-hidden="true" />
          <span className="g-mbar-icon-text">Call</span>
        </a>
      )}
      {onQuote ? (
        <button type="button" className="g-mbar-quote" onClick={onQuote} disabled={disabled} aria-label={quoteAriaLabel}>
          {label}
          <ArrowUpRight size={18} aria-hidden="true" />
        </button>
      ) : (
        <a className="g-mbar-quote" href={quoteHref} aria-label={quoteAriaLabel}>
          {label}
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      )}
      <a className="g-mbar-icon" href={`mailto:${BUSINESS_CONFIG.primaryEmail}`} aria-label="Email us">
        <Mail size={20} strokeWidth={1.6} aria-hidden="true" />
      </a>
    </div>
  );
}
