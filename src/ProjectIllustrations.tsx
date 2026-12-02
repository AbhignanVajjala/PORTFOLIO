import { useId } from "react";

const trace =
  "M148 187C175 187 183 181 208 181M405 181C439 181 447 187 468 187M308 99V144";
const checkTrace = "M307 223V268M394 291C450 290 444 225 475 218";

export function AgentWorkflowVisual() {
  const id = useId();
  const paint = (name: string) => "url(#" + id + "-" + name + ")";
  return (
    <svg
      className="agent-workflow"
      viewBox="0 0 620 356"
      role="img"
      aria-labelledby={id + "-title"}
      aria-describedby={id + "-description"}
    >
      <title id={id + "-title"}>
        How an agent uses Bioinformatics Agent Skills
      </title>
      <desc id={id + "-description"}>
        A researcher supplies a question and data to an agent host. The host
        reads skill instructions and can use separately installed checks to
        produce a documented workflow or validation report.
      </desc>
      <defs>
        <radialGradient id={id + "-field"}>
          <stop stopColor="var(--accent-blue)" stopOpacity=".36" />
          <stop offset=".49" stopColor="var(--accent-blue)" stopOpacity=".16" />
          <stop offset="1" stopColor="var(--accent-blue)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "-plane"} x2="1" y2="1">
          <stop stopColor="#0c314c" />
          <stop offset=".52" stopColor="#071a30" />
          <stop offset="1" stopColor="#04101d" />
        </linearGradient>
        <linearGradient id={id + "-edge"} x2="1" y2=".8">
          <stop stopColor="var(--neon-core)" />
          <stop offset=".52" stopColor="var(--accent-blue)" />
          <stop offset="1" stopColor="#123b61" />
        </linearGradient>
        <radialGradient id={id + "-signal"} cx=".36" cy=".32" r=".7">
          <stop stopColor="var(--neon-white-core)" />
          <stop offset=".3" stopColor="var(--neon-core)" />
          <stop offset=".65" stopColor="var(--accent-blue)" />
          <stop offset="1" stopColor="#0d3d72" />
        </radialGradient>
      </defs>
      <ellipse cx="306" cy="175" rx="275" ry="157" fill={paint("field")} />
      <ellipse cx="321" cy="181" rx="135" ry="93" fill={paint("field")} />
      <g fill="none" strokeLinecap="round">
        <path
          d={trace}
          stroke="var(--accent-blue)"
          strokeWidth="12"
          opacity=".16"
        />
        <path d={trace} stroke={paint("edge")} strokeWidth="2.4" />
        <path
          d={checkTrace}
          stroke="var(--neon-blue-core)"
          strokeWidth="1.8"
          strokeDasharray="3 7"
        />
        <path
          d="M198 175l10 6-10 6m-44-5 7 5-7 5m303-11 10 6-10 6m-155-61 6 10 6-10m-13 127 6 10 6-10"
          stroke="var(--neon-core)"
          strokeWidth="1.7"
        />
      </g>

      <g transform="translate(29 147)" className="workflow-object">
        <path
          d="M2 12 112 0 122 13 118 88 14 99 2 86Z"
          fill="#061120"
          stroke="#174a75"
        />
        <path
          d="M2 12 112 0 112 74 2 86Z"
          fill={paint("plane")}
          stroke={paint("edge")}
          strokeWidth="1.5"
        />
        <path
          d="M14 26 93 17v47L14 73zm0 15 79-9M14 56l79-9M39 23v47m27-50v47"
          fill="none"
          stroke="#21698c"
        />
        <path
          d="m18 31 12-1m16 11 12-1m16 12 12-1m-67 15 10-1m16-31 12-1"
          stroke="var(--accent-highlight)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M2 12 112 0"
          stroke="var(--neon-core)"
          strokeOpacity=".85"
          strokeWidth="2"
        />
      </g>

      <g transform="translate(244 44)" className="workflow-object">
        <path
          d="M0 17 91 0 131 17 41 36Z"
          fill="#0a233b"
          stroke={paint("edge")}
        />
        <path
          d="M0 25 41 44 131 25M0 32 41 51 131 32M0 39 41 58 131 39"
          fill="none"
          stroke="var(--accent-blue)"
          strokeOpacity=".65"
        />
        <path
          d="m24 18 19 8 51-10m-59-1 19 8 31-6"
          fill="none"
          stroke="var(--accent-highlight)"
          strokeWidth="1.6"
        />
        <circle cx="42" cy="36" r="3.6" fill={paint("signal")} />
      </g>

      <g className="workflow-object">
        <path
          d="M207 151 244 136H373l37 15v56l-37 20H244l-37-20Z"
          fill="#041426"
          stroke="#126587"
        />
        <path
          d="M207 151 244 132H373l37 19v44l-37 18H244l-37-18Z"
          fill={paint("plane")}
          stroke={paint("edge")}
          strokeWidth="1.8"
        />
        <path
          d="M225 151 250 140h116l25 11M218 199l26 14h128l28-14M219 207l25 13h128l27-13"
          fill="none"
          stroke="#28a7d9"
          opacity=".62"
        />
        <path
          d="M215 182h44l10-14h23m-36 14 12 12h21m30-26h21l13 14h49m-66 15 16-15m-74-20 7-7h9m45 1h12l7 9"
          fill="none"
          stroke={paint("edge")}
          strokeWidth="2"
        />
        <ellipse
          cx="307"
          cy="175"
          rx="22"
          ry="17"
          fill="none"
          stroke="var(--accent)"
          opacity=".52"
        />
        <ellipse
          cx="307"
          cy="175"
          rx="29"
          ry="23"
          fill="none"
          stroke="var(--accent-blue)"
          opacity=".47"
          strokeDasharray="2 4"
        />
        <circle cx="307" cy="175" r="9" fill={paint("signal")} />
        <circle cx="269" cy="168" r="3" fill={paint("signal")} />
        <circle cx="352" cy="182" r="3.2" fill={paint("signal")} />
      </g>

      <g transform="translate(238 269)" className="workflow-object">
        <path
          d="M0 22 22 4h103l25 16-20 20H22Z"
          fill={paint("plane")}
          stroke={paint("edge")}
        />
        <path
          d="M22 4v36m35-36v36m34-36v36m34-36v36M9 14h131M10 30h129"
          fill="none"
          stroke="#21698c"
        />
        <path
          d="m29 20 5 5 10-11m17 6 5 5 10-11m20 6 5 5 10-11"
          fill="none"
          stroke="var(--neon-core)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      <g transform="translate(479 131)" className="workflow-object">
        <path
          d="M7 16 87 4l17 14v84l-91 15-6-7Z"
          fill="#061120"
          stroke="#1c5179"
        />
        <path
          d="M0 12 83 0l13 13v79L0 105Z"
          fill={paint("plane")}
          stroke={paint("edge")}
          strokeWidth="1.5"
        />
        <path
          d="M83 0v16l13-3M12 30l56-8M12 64l54-8M12 83l44-6"
          fill="none"
          stroke="#44b5d7"
          strokeWidth="1.4"
        />
        <path
          d="m12 47 5 5 10-12m9 6 27-4m-52 31 7 5 9-12"
          fill="none"
          stroke="var(--neon-core)"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.2"
        />
        <path d="m63 65 18-3v16l-18 3Z" fill="#0a3655" stroke="#287ea5" />
      </g>

      <g className="workflow-labels" textAnchor="middle">
        <text x="91" y="132">
          Question + data
        </text>
        <text x="307" y="32">
          Skill instructions
        </text>
        <text x="307" y="250">
          Agent host
        </text>
        <text x="312" y="339">
          Optional checks
        </text>
        <text x="527" y="269">
          Workflow
        </text>
        <text x="527" y="293">
          or report
        </text>
      </g>
    </svg>
  );
}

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
      <g className="workflow-labels" textAnchor="middle">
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
