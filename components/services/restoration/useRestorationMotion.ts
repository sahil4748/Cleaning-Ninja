"use client";
import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function useRestorationMotion(root: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    if (!root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add(
      {
        desktop: "(min-width: 900px)",
        mobile: "(max-width: 899px)",
        reduce: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        if (context.conditions?.reduce) return;
        const scope = root.current!;
        const reveals = scope.querySelectorAll<HTMLElement>("[data-reveal]");
        reveals.forEach((element) => {
          gsap.from(element, {
            y: context.conditions?.desktop ? 32 : 18,
            opacity: 0,
            duration: 1,
            ease: "power2.out",
            scrollTrigger: { trigger: element, start: "top 94%", once: true },
          });
        });
        if (context.conditions?.desktop) {
          gsap.to(scope.querySelector(".ar-hero-image"), {
            yPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: scope.querySelector(".ar-hero"),
              start: "top top",
              end: "bottom top",
              scrub: 0.8,
            },
          });
        }
      },
      root,
    );
    // Accordions, package details and form feedback change downstream offsets.
    // Batch the resulting measurements so reveals follow the actual layout.
    let refreshFrame = 0;
    const resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    resizeObserver.observe(root.current);
    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(refreshFrame);
      mm.revert();
    };
  }, [root]);
}
