import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Elements that rise into place as they scroll into view. Anything already on
// screen is left alone, so the prerendered page is always readable.
const revealTargets = [
  ".home-flagship .folio-label",
  "#flagship-title",
  ".flagship-story",
  ".skills-visual",
  ".studies-heading",
  ".exo-specimen",
  ".study-text",
  ".flux-spread .flux-visual",
  ".meeting-intro",
  ".meeting-events li",
  ".journey-action",
  ".about-note",
  ".practice",
  ".home-contact h2",
  ".home-contact p",
  ".contact-address",
  ".profile-links",
  ".story-section",
  ".study-navigation",
  ".evidence-note",
  ".technical-shell",
  ".next-project",
  ".timeline-item",
].join(", ");

export function ScrollReveal() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const elements = [
      ...document.querySelectorAll<HTMLElement>(revealTargets),
    ].filter(
      (element) =>
        !element.dataset.reveal &&
        element.getBoundingClientRect().top > window.innerHeight * 0.94,
    );
    const siblings = new Map<Element | null, number>();
    for (const element of elements) {
      const order = siblings.get(element.parentElement) ?? 0;
      siblings.set(element.parentElement, order + 1);
      element.style.setProperty(
        "--reveal-delay",
        Math.min(order, 5) * 90 + "ms",
      );
      element.dataset.reveal = "pending";
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.reveal = "in";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    elements.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      // Never leave content hidden if the page changes mid-transition.
      elements.forEach((element) => delete element.dataset.reveal);
    };
  }, [pathname]);
  return null;
}
