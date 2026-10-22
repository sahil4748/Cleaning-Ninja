"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { LeadSchema } from "@/lib/lead-contract";
import { submitLead } from "@/lib/platform/lead-client";
import { getService } from "@/content/service-catalogue";
import { getPackage } from "@/content/packages";
import {
  restorationServices,
  restorationPackages,
  type QuoteSelection,
} from "./content";

type Props = {
  selection: QuoteSelection;
  onSelection: (selection: QuoteSelection) => void;
  resetKey: number;
  onBusyChange: (busy: boolean) => void;
};
const fieldIds: Record<string, string> = {
  service: "ar-service",
  name: "ar-name",
  phone: "ar-phone",
  suburbOrAddress: "ar-suburb",
  email: "ar-email",
  date: "ar-date",
  description: "ar-details",
};
export default function QuoteForm({
  selection,
  onSelection,
  resetKey,
  onBusyChange,
}: Props) {
  const form = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const attempt = useRef<{ payload: string; key: string } | null>(null);
  const inFlight = useRef(false);
  const previousReset = useRef(resetKey);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [status, setStatus] = useState("");
  const [ready, setReady] = useState(false);
  const chosen = restorationServices.find(
    (item) => item.id === selection.service,
  );
  const selectedPackage = restorationPackages.find(
    (item) => item.id === selection.packageId,
  );
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (previousReset.current === resetKey) return;
    previousReset.current = resetKey;
    if (!accepted) return;
    const frame = requestAnimationFrame(() => {
      form.current?.reset();
      attempt.current = null;
      setErrors({});
      setStatus("");
      setAccepted(false);
    });
    return () => cancelAnimationFrame(frame);
  }, [resetKey, accepted]);
  function clearError(name: string) {
    setErrors((previous) => {
      const next = { ...previous };
      delete next[name];
      return next;
    });
  }
  function startAnother() {
    form.current?.reset();
    attempt.current = null;
    setErrors({});
    setStatus("");
    setAccepted(false);
    requestAnimationFrame(() => document.getElementById("ar-name")?.focus());
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || inFlight.current || accepted) return;
    const data = new FormData(event.currentTarget);
    const date = String(data.get("date") || "");
    const canonicalPackage = selectedPackage
      ? getPackage(selectedPackage.canonicalId)
      : undefined;
    const mappedService =
      selection.service === "tile-cleaning"
        ? "tile-grout-cleaning"
        : selection.service;
    const canonicalService =
      canonicalPackage?.service ||
      (getService(mappedService)?.quoteEnabled ? mappedService : undefined);
    // Preserve presentation-only service identities in the human-readable enquiry.
    // The existing API catalogue remains authoritative for structured service IDs.
    const description = [
      `Service: ${chosen?.name || ""} (${selection.service})`,
      selectedPackage ? `Selected package: ${selectedPackage.title}` : "",
      String(data.get("description") || "").trim(),
    ]
      .filter(Boolean)
      .join("\n");
    const parsed = LeadSchema.safeParse({
      schemaVersion: 1,
      leadSource: "service-page",
      sourcePage: "/services",
      channel: "website",
      intent: date ? "booking" : "quote",
      ...(canonicalService ? { service: canonicalService } : {}),
      ...(canonicalPackage ? { package: canonicalPackage.id } : {}),
      name: String(data.get("name") || ""),
      phone: String(data.get("phone") || ""),
      suburbOrAddress: String(data.get("suburbOrAddress") || ""),
      email: String(data.get("email") || "").trim(),
      description,
      consent: {
        purpose: "enquiry-contact",
        granted: true,
        noticeVersion: "enquiry-2026-09-27",
      },
      ...(date
        ? { preferredDateTime: { date, timeZone: "Australia/Brisbane" } }
        : {}),
    });
    const nextErrors: Record<string, string> = {};
    if (!parsed.success)
      for (const issue of parsed.error.issues) {
        const field =
          issue.path[0] === "preferredDateTime"
            ? "date"
            : String(issue.path[0]);
        if (!nextErrors[field])
          nextErrors[field] =
            field === "email" ? "Enter a valid email address." : issue.message;
      }
    if (!chosen)
      nextErrors.service = "Choose a service before requesting a quote.";
    setErrors(nextErrors);
    setStatus("");
    if (Object.keys(nextErrors).length) {
      const first = Object.keys(fieldIds).find((field) => nextErrors[field]);
      requestAnimationFrame(() =>
        document.getElementById(fieldIds[first || "service"])?.focus(),
      );
      return;
    }
    if (!parsed.success) return;
    inFlight.current = true;
    setBusy(true);
    onBusyChange(true);
    try {
      const payload = JSON.stringify(parsed.data);
      if (attempt.current?.payload !== payload)
        attempt.current = { payload, key: crypto.randomUUID() };
      const result = await submitLead(
        parsed.data,
        attempt.current.key,
        String(data.get("website") || ""),
      );
      if (result.status === "accepted") {
        setAccepted(true);
        setStatus(
          "We've received your quote request. Cleaning Ninja will contact you about your enquiry. This is not a confirmed booking.",
        );
      } else
        setStatus(
          "Your request has not been sent. Your details remain in the form. Try again or email contact@cleaningninja.co.",
        );
    } catch {
      setStatus(
        "We could not confirm receipt. Your details remain in the form. Retry safely with the same details, or email contact@cleaningninja.co.",
      );
    } finally {
      inFlight.current = false;
      setBusy(false);
      onBusyChange(false);
      requestAnimationFrame(() => statusRef.current?.focus());
    }
  }
  function fieldProps(name: string, hint?: string) {
    return {
      disabled: busy || accepted,
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby":
        [hint, errors[name] ? `${fieldIds[name]}-error` : ""]
          .filter(Boolean)
          .join(" ") || undefined,
      onChange: () => clearError(name),
    };
  }
  function error(name: string) {
    return errors[name] ? (
      <span className="ar-field-error" id={`${fieldIds[name]}-error`}>
        {errors[name]}
      </span>
    ) : null;
  }
  return (
    <form
      ref={form}
      className="ar-form"
      method="post"
      action="/api/quote"
      noValidate
      onSubmit={submit}
      aria-labelledby="ar-form-title"
      aria-busy={busy}
    >
      <h3 id="ar-form-title" tabIndex={-1}>
        Tell us about your clean.
      </h3>
      <label className="ar-field ar-form-service" htmlFor="ar-service">
        Service <span>(required)</span>
        <select
          id="ar-service"
          value={selection.service}
          disabled={busy || accepted}
          aria-invalid={Boolean(errors.service)}
          aria-describedby={errors.service ? "ar-service-error" : undefined}
          onChange={(event) => {
            onSelection({ service: event.target.value });
            clearError("service");
          }}
        >
          <option value="">Choose a service</option>
          {restorationServices.map((item) => (
            <option value={item.id} key={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        {error("service")}
      </label>
      {selectedPackage && (
        <div className="ar-selected-package">
          <span>
            Selected package: <strong>{selectedPackage.title}</strong>
          </span>
          <button
            type="button"
            disabled={busy || accepted}
            onClick={() => onSelection({ service: selection.service })}
          >
            Remove package
          </button>
        </div>
      )}
      <div hidden aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="ar-form-grid">
        <label className="ar-field" htmlFor="ar-name">
          Name <span>(required)</span>
          <input
            id="ar-name"
            name="name"
            autoComplete="name"
            maxLength={120}
            required
            {...fieldProps("name")}
          />
          {error("name")}
        </label>
        <label className="ar-field" htmlFor="ar-phone">
          Phone <span>(required)</span>
          <input
            id="ar-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={30}
            required
            {...fieldProps("phone")}
          />
          {error("phone")}
        </label>
        <label className="ar-field ar-field-wide" htmlFor="ar-suburb">
          Suburb or address <span>(required)</span>
          <input
            id="ar-suburb"
            name="suburbOrAddress"
            autoComplete="street-address"
            maxLength={300}
            required
            {...fieldProps("suburbOrAddress")}
          />
          {error("suburbOrAddress")}
        </label>
        <label className="ar-field" htmlFor="ar-email">
          Email <span>(optional)</span>
          <input
            id="ar-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            {...fieldProps("email")}
          />
          {error("email")}
        </label>
        <label className="ar-field" htmlFor="ar-date">
          Preferred date <span>(optional)</span>
          <input
            id="ar-date"
            name="date"
            type="date"
            {...fieldProps("date", "ar-date-help")}
          />
          {error("date")}
        </label>
        <label className="ar-field ar-field-wide" htmlFor="ar-details">
          Tell us what you need <span>(optional)</span>
          <textarea
            id="ar-details"
            name="description"
            rows={3}
            maxLength={2600}
            placeholder="Rooms, surfaces, condition, approximate sizes or anything you would like us to know."
            {...fieldProps("description")}
          />
          {error("description")}
        </label>
      </div>
      <p className="ar-form-note" id="ar-date-help">
        Your preferred date is a request in Brisbane time. Availability and
        booking are confirmed separately.
      </p>
      <div className="ar-form-actions">
        <button
          className="ar-button ar-submit"
          type="submit"
          disabled={!ready || busy || accepted}
        >
          {busy
            ? "Sending request…"
            : accepted
              ? "Request received"
              : "Get a Free Quote"}
          <ArrowUpRight size={18} aria-hidden />
        </button>
        {accepted && (
          <button
            className="ar-send-another"
            type="button"
            onClick={startAnother}
          >
            Send another request
          </button>
        )}
      </div>
      <p className="ar-form-note">
        By submitting, you agree to be contacted about your enquiry.{" "}
        <a href="/legal/privacy">Privacy policy</a>. You can also{" "}
        <a href="mailto:contact@cleaningninja.co">email us</a>.
      </p>
      <noscript>
        <p className="ar-form-note">
          To request a quote without JavaScript,{" "}
          <a href="mailto:contact@cleaningninja.co">email Cleaning Ninja</a>{" "}
          with your name, phone number, suburb and cleaning requirements.
        </p>
      </noscript>
      {status && (
        <div
          ref={statusRef}
          className="ar-form-status"
          tabIndex={-1}
          role={accepted ? "status" : "alert"}
        >
          {status}
        </div>
      )}
    </form>
  );
}
