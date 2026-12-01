import { useId, type CSSProperties } from "react";

export function ProteinVisual() {
  const gradient = useId();
  const nodes = [
    [45, 56, 13],
    [81, 38, 10],
    [115, 68, 12],
    [150, 44, 16],
    [186, 77, 12],
    [221, 55, 18],
    [260, 80, 12],
    [300, 53, 10],
    [67, 122, 17],
    [111, 113, 12],
    [158, 123, 21],
    [208, 129, 13],
    [251, 132, 19],
    [294, 117, 13],
    [48, 185, 11],
    [92, 174, 19],
    [139, 192, 11],
    [184, 179, 17],
    [230, 196, 15],
    [282, 178, 18],
    [72, 241, 12],
    [118, 228, 17],
    [171, 245, 13],
    [215, 235, 20],
    [260, 248, 12],
  ];
  return (
    <div
      className="scientific-visual protein-visual"
      role="img"
      aria-label="Illustrative protein interaction network, not experimental data"
    >
      <div className="visual-label">
        PROTEIN INTERACTIONS <span>ILLUSTRATIVE</span>
      </div>
      <svg viewBox="0 0 350 290" fill="none">
        <defs>
          <radialGradient id={gradient}>
            <stop stopColor="var(--accent-soft)" />
            <stop offset="1" stopColor="var(--accent)" />
          </radialGradient>
        </defs>
        {nodes.map(([x, y], i) =>
          nodes
            .slice(i + 1)
            .filter(([x2, y2]) => Math.hypot(x - x2, y - y2) < 64)
            .map(([x2, y2], j) => (
              <line
                key={`${i}-${j}`}
                x1={x}
                y1={y}
                x2={x2}
                y2={y2}
                stroke="var(--accent)"
                opacity=".21"
              />
            )),
        )}
        <ellipse
          cx="169"
          cy="148"
          rx="121"
          ry="82"
          stroke="var(--accent)"
          opacity=".23"
          strokeDasharray="3 6"
        />
        {nodes.map(([x, y, r], i) => (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r={r}
              fill={`url(#${gradient})`}
              opacity={i % 3 === 0 ? 0.83 : 0.55}
            />
            <circle
              cx={x - 3}
              cy={y - 4}
              r="2"
              fill="var(--surface)"
              opacity=".85"
            />
          </g>
        ))}
        <path
          d="M115 46 159 119 226 75"
          stroke="var(--copper)"
          opacity=".8"
          strokeDasharray="4 5"
        />
        <circle cx="159" cy="119" r="28" stroke="var(--copper)" opacity=".55" />
      </svg>
    </div>
  );
}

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
              stroke={i === 3 ? "var(--copper)" : "var(--accent)"}
              strokeWidth="1.6"
            />
            <circle
              cx={n.x}
              cy={n.y}
              r="4"
              fill={i === 3 ? "var(--copper)" : "var(--accent)"}
            />
            <text
              x={n.x}
              y={n.y - 26}
              textAnchor="middle"
              fill="var(--muted)"
              fontSize="12"
              letterSpacing="1"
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
