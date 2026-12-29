import { useId, type CSSProperties } from "react";

// Concept diagram for Bioinformatics Agent Skills: seven core skills load into
// an AI coding agent, and the optional toolkit returns study-design checks.
// Drawn in SVG so both themes share one composition.

const skills = [
  "RNA-seq",
  "Metabolic models",
  "Multi-omics",
  "Single-cell",
  "Enrichment",
  "Public data",
  "File formats",
];

const checks = [
  { label: "Sample IDs matched", status: "Pass", tone: "pass" },
  { label: "Replicates independent", status: "Pass", tone: "pass" },
  { label: "Batch confounding", status: "Flagged", tone: "flag" },
] as const;

type Layout = "wide" | "narrow";

const geometry = {
  wide: {
    viewBox: "0 0 720 450",
    core: { x: 404, y: 222, scale: 1 },
    chip: (i: number) => ({ x: 14, y: 30 + i * 56, w: 182, h: 40 }),
    check: (i: number) => ({ x: 516, y: 128 + i * 66, w: 198, h: 52 }),
    captions: [
      { x: 14, y: 16, text: "Skill library", anchor: "start" },
      { x: 404, y: 108, text: "Agent", anchor: "middle" },
      { x: 516, y: 112, text: "Toolkit checks", anchor: "start" },
    ],
  },
  narrow: {
    viewBox: "0 0 340 560",
    core: { x: 170, y: 290, scale: 0.82 },
    chip: (i: number) => ({
      x: i % 2 ? 176 : 8,
      y: 26 + Math.floor(i / 2) * 46,
      w: i === 6 ? 324 : 156,
      h: 36,
    }),
    check: (i: number) => ({ x: 20, y: 396 + i * 54, w: 300, h: 44 }),
    captions: [
      { x: 8, y: 14, text: "Skill library", anchor: "start" },
      { x: 20, y: 386, text: "Toolkit checks", anchor: "start" },
    ],
  },
} as const;

function inputPath(layout: Layout, i: number) {
  const g = geometry[layout];
  const c = g.core;
  const chip = g.chip(i);
  if (layout === "wide") {
    const sx = chip.x + chip.w;
    const sy = chip.y + chip.h / 2;
    const ex = c.x - 50;
    const ey = c.y + (i - 3) * 11;
    return `M${sx} ${sy} C${sx + 70} ${sy} ${ex - 70} ${ey} ${ex} ${ey}`;
  }
  const sx = chip.x + chip.w / 2;
  const sy = chip.y + chip.h;
  const ey = c.y - 44;
  const ex = c.x + (sx - c.x) * 0.18;
  return `M${sx} ${sy} C${sx} ${sy + 50} ${ex} ${ey - 50} ${ex} ${ey}`;
}

function outputPath(layout: Layout, i: number) {
  const g = geometry[layout];
  const c = g.core;
  const card = g.check(i);
  if (layout === "wide") {
    const sx = c.x + 50;
    const sy = c.y + (i - 1) * 12;
    const ex = card.x;
    const ey = card.y + card.h / 2;
    return `M${sx} ${sy} C${sx + 40} ${sy} ${ex - 40} ${ey} ${ex} ${ey}`;
  }
  const sx = c.x + (i - 1) * 14;
  const sy = c.y + 44;
  const ex = card.x + 30 + i * 18;
  const ey = card.y;
  return `M${sx} ${sy} C${sx} ${sy + 30} ${ex} ${ey - 30} ${ex} ${ey}`;
}

function Diagram({ layout }: { layout: Layout }) {
  const id = useId();
  const g = geometry[layout];
  const { x, y, scale } = g.core;
  return (
    <svg
      className={`skills-diagram skills-diagram-${layout}`}
      viewBox={g.viewBox}
      role="img"
      aria-labelledby={id + "-title"}
      aria-describedby={id + "-description"}
    >
      <title id={id + "-title"}>How Bioinformatics Agent Skills works</title>
      <desc id={id + "-description"}>
        Concept diagram. Seven core skills, from RNA-seq to file formats, load
        into an AI coding agent. The optional toolkit then runs checks such as
        matching sample IDs, confirming independent replicates and flagging
        batch confounding. The outcomes shown are illustrative.
      </desc>
      <defs>
        <radialGradient id={id + "-core"} cx=".42" cy=".38" r=".7">
          <stop offset="0" stopColor="var(--sk-core-hi)" />
          <stop offset=".45" stopColor="var(--sk-core-mid)" />
          <stop offset="1" stopColor="var(--sk-core-lo)" />
        </radialGradient>
        <radialGradient id={id + "-field"}>
          <stop offset="0" stopColor="var(--sk-field)" stopOpacity=".42" />
          <stop offset="1" stopColor="var(--sk-field)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g aria-hidden="true">
        <ellipse
          cx={x}
          cy={y}
          rx={layout === "wide" ? 240 : 170}
          ry={layout === "wide" ? 190 : 150}
          fill={`url(#${id}-field)`}
        />

        {g.captions.map((caption) => (
          <text
            key={caption.text}
            className="sk-caption"
            x={caption.x}
            y={caption.y}
            textAnchor={caption.anchor}
          >
            {caption.text}
          </text>
        ))}

        <g className="sk-wires">
          {skills.map((skill, i) => (
            <g key={skill} style={{ "--i": i } as CSSProperties}>
              <path className="sk-wire" d={inputPath(layout, i)} />
              <path
                className="sk-pulse"
                d={inputPath(layout, i)}
                pathLength={100}
              />
            </g>
          ))}
          {checks.map((check, i) => (
            <g key={check.label} style={{ "--i": i } as CSSProperties}>
              <path className="sk-wire" d={outputPath(layout, i)} />
              <path
                className="sk-pulse sk-pulse-out"
                d={outputPath(layout, i)}
                pathLength={100}
              />
            </g>
          ))}
        </g>

        {skills.map((skill, i) => {
          const chip = g.chip(i);
          return (
            <g
              key={skill}
              className="sk-chip"
              style={{ "--i": i } as CSSProperties}
            >
              <rect
                className="sk-chip-box"
                x={chip.x}
                y={chip.y}
                width={chip.w}
                height={chip.h}
                rx="7"
              />
              <rect
                className="sk-chip-glow"
                x={chip.x}
                y={chip.y}
                width={chip.w}
                height={chip.h}
                rx="7"
              />
              <text
                className="sk-index"
                x={chip.x + 13}
                y={chip.y + chip.h / 2 + 4}
              >
                {String(i + 1).padStart(2, "0")}
              </text>
              <text
                className="sk-label"
                x={chip.x + 40}
                y={chip.y + chip.h / 2 + 5}
              >
                {skill}
              </text>
              <circle
                className="sk-dot"
                cx={chip.x + chip.w - 15}
                cy={chip.y + chip.h / 2}
                r="3"
              />
            </g>
          );
        })}

        <g transform={`translate(${x} ${y}) scale(${scale})`}>
          <circle className="sk-halo" r="86" />
          <g className="sk-orbit">
            <circle className="sk-ring-dash" r="72" />
            <circle className="sk-satellite" cx="72" r="3.4" />
            <circle className="sk-satellite" cx="-72" r="2.4" />
          </g>
          <g className="sk-orbit sk-orbit-reverse">
            <circle className="sk-ring" r="58" />
            <circle className="sk-satellite" cy="58" r="2.6" />
          </g>
          <circle r="44" fill={`url(#${id}-core)`} className="sk-core" />
          <text className="sk-core-title" y="-1" textAnchor="middle">
            AI agent
          </text>
          <text className="sk-core-file" y="16" textAnchor="middle">
            SKILL.md
          </text>
        </g>
        <circle className="sk-core-pulse" cx={x} cy={y} r={44 * scale} />

        {checks.map((check, i) => {
          const card = g.check(i);
          const cy = card.y + card.h / 2;
          return (
            <g
              key={check.label}
              className={`sk-check sk-check-${check.tone}`}
              style={{ "--i": i } as CSSProperties}
            >
              <rect
                className="sk-check-box"
                x={card.x}
                y={card.y}
                width={card.w}
                height={card.h}
                rx="8"
              />
              <circle
                className="sk-check-mark-bg"
                cx={card.x + 22}
                cy={cy}
                r="10"
              />
              <path
                className="sk-check-mark"
                d={
                  check.tone === "pass"
                    ? `M${card.x + 17} ${cy} l3.6 3.8 7-7.6`
                    : `M${card.x + 22} ${cy - 5} v6 M${card.x + 22} ${cy + 5} v.4`
                }
              />
              <text className="sk-check-label" x={card.x + 42} y={cy - 2}>
                {check.label}
              </text>
              <text className="sk-check-status" x={card.x + 42} y={cy + 13}>
                {check.status}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export function SkillsDiagram() {
  return (
    <figure className="skills-visual">
      <Diagram layout="wide" />
      <Diagram layout="narrow" />
      <figcaption>Concept diagram · outcomes are illustrative</figcaption>
    </figure>
  );
}
