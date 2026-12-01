import { useId, type CSSProperties } from "react";

export function FluxVisual() {
  const arrow = useId();
  const nodes = [
    { x: 44, y: 145, label: "CO₂" },
    { x: 149, y: 145, label: "FIXED CARBON" },
    { x: 278, y: 80, label: "GLYCOGEN" },
    { x: 278, y: 210, label: "TAG" },
  ];
  return (
    <div
      className="scientific-visual flux-visual"
      role="img"
      aria-label="Schematic of fixed carbon allocation to glycogen or triacylglycerol"
    >
      <div className="visual-label">
        CARBON ALLOCATION <span>SCHEMATIC</span>
      </div>
      <svg viewBox="0 0 350 290" fill="none">
        <defs>
          <marker
            id={arrow}
            markerWidth="7"
            markerHeight="7"
            refX="5"
            refY="3.5"
            orient="auto"
          >
            <path d="M0 0 7 3.5 0 7" fill="none" stroke="var(--accent)" />
          </marker>
        </defs>
        {["M62 145h61", "M169 134l87-44", "M169 156l87 44"].map((path) => (
          <path
            key={path}
            d={path}
            stroke="var(--accent)"
            strokeWidth="2"
            markerEnd={`url(#${arrow})`}
          />
        ))}
        {nodes.map((n, i) => (
          <g key={n.label}>
            <circle
              cx={n.x}
              cy={n.y}
              r={i === 1 ? 21 : 17}
              fill="var(--surface)"
              stroke={i === 3 ? "var(--accent-blue)" : "var(--accent)"}
              strokeWidth="1.6"
            />
            <circle
              cx={n.x}
              cy={n.y}
              r="4"
              fill={i === 3 ? "var(--accent-blue)" : "var(--accent)"}
            />
            <text
              x={n.x}
              y={n.y - 26}
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontSize="16"
              letterSpacing="0.5"
            >
              {n.label}
            </text>
          </g>
        ))}
      </svg>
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
