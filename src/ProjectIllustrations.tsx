import { useId } from "react";

export function CandidateInterface() {
  const id = useId();
  const paint = "url(#" + id + "-sea)";
  return (
    <svg
      className="candidate-interface"
      viewBox="0 0 520 218"
      role="img"
      aria-label="Conceptual diagram of a vesicle protein and a tumor-cell receptor separated by a gap. EXO-TARGET computationally prioritizes candidate pairs for follow-up."
    >
      <defs>
        <radialGradient id={id + "-sea"}>
          <stop stopColor="var(--accent-blue)" stopOpacity=".36" />
          <stop offset="1" stopColor="var(--accent-blue)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="260" cy="103" rx="244" ry="98" fill={paint} />
      <path
        d="M43 29C141 10 159 160 44 174M477 26c-83-15-121 148 0 152"
        fill="none"
        stroke="var(--accent-blue)"
        strokeWidth="20"
        opacity=".24"
      />
      <path
        d="M43 29C141 10 159 160 44 174M477 26c-83-15-121 148 0 152"
        fill="none"
        stroke="var(--accent-highlight)"
        strokeWidth="1.8"
        opacity=".7"
      />
      <path
        d="M47 36C131 24 145 152 47 167M474 34c-71-12-103 128 0 136"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2"
        strokeDasharray="2 5"
        opacity=".65"
      />
      <path
        d="M125 104c29 0 38 20 63 20 16 0 30-8 34-20-3-16-13-22-29-22-26 0-34 10-68 11M400 96c-18 0-36-17-57-15-16 1-22 10-24 22 3 12 10 21 28 21 22 0 38-13 53-13"
        fill="var(--surface-raised)"
        stroke="var(--accent-highlight)"
        strokeWidth="2.4"
      />
      <path
        d="M133 98c23 2 36 14 53 14 13 0 22-3 28-9m111 0c7 18 29 13 40 7s22-7 33-7"
        fill="none"
        stroke="var(--accent-blue)"
        strokeWidth="3"
      />
      <path
        d="M229 103h83"
        fill="none"
        stroke="var(--accent-highlight)"
        strokeWidth="1.7"
        strokeDasharray="3 6"
      />
      <path
        d="M270 75v-9m-6 38 6-6 6 6-6 6z"
        fill="var(--accent)"
        stroke="var(--accent)"
        strokeWidth="1.2"
      />
      <g className="candidate-labels" textAnchor="middle">
        <text x="269" y="55">
          Candidate pair
        </text>
        <text x="135" y="199">
          Vesicle protein
        </text>
        <text x="391" y="199">
          Cell-surface receptor
        </text>
      </g>
    </svg>
  );
}
