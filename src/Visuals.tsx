import type { CSSProperties } from "react";
import { BiologicalArtwork } from "./BiologicalArtwork";

const toolkitSchematics = {
  matrix: (
    <>
      <path
        className="schematic-guide"
        d="M18 24h42v40H18zM32 24v40M46 24v40M18 37h42M18 51h42M87 23v42h41"
      />
      <path d="M60 44h10l8-11M76 34l3-1v4M89 57l11-9 9 3 14-18" />
      <path
        className="schematic-core"
        d="M25 31h.1M39 44h.1M53 57h.1M100 48h.1M109 51h.1M123 33h.1"
      />
    </>
  ),
  validation: (
    <>
      <path
        className="schematic-guide"
        d="M22 26h23l11 18H78M22 62h23l11-18M88 44h15l15-15M103 44l15 15"
      />
      <path d="M72 21l22 23-22 23-22-23zM63 44l6 6 13-14" />
      <circle cx="22" cy="26" r="4" />
      <circle cx="22" cy="62" r="4" />
      <path className="schematic-core" d="M118 29h.1M118 59h.1" />
    </>
  ),
  interface: (
    <>
      <path
        className="schematic-guide"
        d="M21 18h102v54H21zM21 30h102M53 30v42M31 42h13M31 49h10M31 56h12M66 60h43M66 39v21"
      />
      <path d="M70 54l12-10 10 4 13-10" />
      <path
        className="schematic-core"
        d="M30 24h.1M38 24h.1M46 24h.1M82 44h.1M105 38h.1"
      />
    </>
  ),
};

export function ToolkitVisual({
  kind,
}: {
  kind: keyof typeof toolkitSchematics | "mitochondrion" | "protein";
}) {
  return (
    <div className="toolkit-visual">
      {kind === "mitochondrion" || kind === "protein" ? (
        <BiologicalArtwork
          kind={kind}
          displaySizes="(max-width: 600px) 60px, 108px"
        />
      ) : (
        <svg
          className="toolkit-schematic"
          viewBox="0 0 144 88"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          {toolkitSchematics[kind]}
        </svg>
      )}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <div className="section-heading">
      <div className="section-heading-line">
        <span className="eyebrow">
          <i className="eyebrow-dot" /> {eyebrow}
        </span>
      </div>
      <h2>{title}</h2>
      {intro && <p>{intro}</p>}
    </div>
  );
}

export function Reveal({
  children,
  className = "",
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={className} style={style}>
      {children}
    </div>
  );
}
