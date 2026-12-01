import { Pause, Play } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

const routes = [
  { id: "fixation", path: "M116 149 C139 149 153 144 177 149" },
  { id: "glycogen", path: "M273 135 C319 128 308 81 355 79" },
  { id: "tag", path: "M274 166 C320 172 314 221 366 221" },
] as const;

const carbonPool = [
  [218, 129, 7, "blue"],
  [245, 153, 8, "blue"],
  [211, 115, 9, "blue"],
  [249, 116, 8, "icy"],
  [256, 146, 13, "blue"],
  [189, 143, 10, "icy"],
  [213, 169, 12, "blue"],
  [252, 174, 9, "icy"],
  [229, 140, 16, "icy"],
  [237, 164, 11, "icy"],
] as const;

const carbonBonds =
  "m211 115 38 1 7 30-4 28-39-5-24-26 22-28m-22 28 40-3 20-24m-20 24-16 29m43-23-19 18 15 10m-23-34 8 24";

const glycogenUnits = [
  [392, 59, -15, 0.85],
  [417, 58, 8, 1],
  [444, 47, 15, 0.8],
  [450, 69, -24, 0.78],
  [378, 80, 0, 0.85],
  [405, 84, -13, 1.13],
  [433, 90, 17, 1.03],
  [459, 94, -12, 0.79],
  [391, 104, 13, 0.84],
  [412, 111, -6, 0.82],
] as const;

const lipidTails = [
  "M395 204 L408 197 422 201 436 191 449 195 465 187",
  "M400 222 L413 216 427 222 441 214 454 219 471 210",
  "M394 239 L407 235 421 243 434 236 448 244 464 238",
];

export function FluxVisual() {
  const id = useId();
  const graphic = useRef<SVGSVGElement>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const svg = graphic.current;
    if (!svg) return;

    let inView = !("IntersectionObserver" in window);
    const updateVisibility = () => setVisible(inView && !document.hidden);
    const observer = inView
      ? undefined
      : new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          updateVisibility();
        });

    observer?.observe(svg);
    document.addEventListener("visibilitychange", updateVisibility);
    updateVisibility();
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  const paint = (name: string) => "url(#" + id + "-" + name + ")";

  return (
    <div className="flux-visual" data-running={visible && !paused}>
      <div className="flux-toolbar">
        <div className="flux-identifier" aria-hidden="true">
          Carbon allocation <span>·</span> Schematic
        </div>
        <button
          className="flux-motion"
          type="button"
          aria-controls={id + "-diagram"}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? (
            <Play size={13} aria-hidden="true" />
          ) : (
            <Pause size={13} aria-hidden="true" />
          )}
          {paused ? "Resume flow" : "Pause flow"}
        </button>
      </div>
      <svg
        ref={graphic}
        id={id + "-diagram"}
        className="flux-diagram"
        viewBox="0 0 490 310"
        role="img"
        aria-labelledby={id + "-title"}
        aria-describedby={id + "-description"}
      >
        <title id={id + "-title"}>Carbon allocation in cyanobacteria</title>
        <desc id={id + "-description"}>
          Conceptual schematic. Carbon dioxide flows to a fixed-carbon pool,
          then branches to glycogen storage and a proposed engineered route for
          triacylglycerol (TAG) synthesis. The motion shows direction only.
        </desc>
        <defs>
          <radialGradient id={id + "-field"}>
            <stop stopColor="var(--accent-blue)" stopOpacity=".31" />
            <stop
              offset=".48"
              stopColor="var(--accent-blue)"
              stopOpacity=".14"
            />
            <stop offset="1" stopColor="var(--accent-blue)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={id + "-near"}>
            <stop stopColor="var(--accent)" stopOpacity=".24" />
            <stop
              offset=".58"
              stopColor="var(--accent-blue)"
              stopOpacity=".12"
            />
            <stop offset="1" stopColor="var(--accent-blue)" stopOpacity="0" />
          </radialGradient>
          <radialGradient
            id={id + "-icy"}
            cx=".57"
            cy=".58"
            r=".75"
            fx=".29"
            fy=".22"
          >
            <stop stopColor="var(--neon-white-core)" />
            <stop offset=".17" stopColor="var(--neon-core)" />
            <stop offset=".38" stopColor="#45dffa" />
            <stop offset=".65" stopColor="#0879b2" />
            <stop offset=".86" stopColor="#052443" />
            <stop offset="1" stopColor="#1593cf" />
          </radialGradient>
          <radialGradient
            id={id + "-blue"}
            cx=".53"
            cy=".55"
            r=".72"
            fx=".3"
            fy=".23"
          >
            <stop stopColor="var(--neon-core)" />
            <stop offset=".19" stopColor="var(--accent)" />
            <stop offset=".45" stopColor="#1168ce" />
            <stop offset=".76" stopColor="#071c4a" />
            <stop offset="1" stopColor="#087cbb" />
          </radialGradient>
          <linearGradient id={id + "-rim"} x1="0" x2=".78" y1="0" y2="1">
            <stop stopColor="var(--neon-core)" stopOpacity=".92" />
            <stop offset=".48" stopColor="var(--accent)" stopOpacity=".45" />
            <stop
              offset=".71"
              stopColor="var(--accent-blue)"
              stopOpacity=".18"
            />
            <stop offset="1" stopColor="var(--accent)" stopOpacity=".7" />
          </linearGradient>
          <linearGradient id={id + "-bond"} x1="0" x2=".8" y1="0" y2="1">
            <stop stopColor="var(--neon-core)" />
            <stop offset=".36" stopColor="var(--accent)" />
            <stop offset=".72" stopColor="#074372" />
            <stop offset="1" stopColor="#1d8fcc" />
          </linearGradient>
          <linearGradient id={id + "-lipid"} x1="0" x2=".92" y1="0" y2="1">
            <stop stopColor="var(--neon-core)" />
            <stop offset=".35" stopColor="#47bbfb" />
            <stop offset=".7" stopColor="#1350a1" />
            <stop offset="1" stopColor="var(--accent-blue)" />
          </linearGradient>
          <linearGradient id={id + "-sugar"} x1=".17" x2=".82" y1="0" y2="1">
            <stop stopColor="#197ead" />
            <stop offset=".43" stopColor="#0f3a61" />
            <stop offset=".63" stopColor="#0a2348" />
            <stop offset="1" stopColor="#126b96" />
          </linearGradient>
          <filter
            id={id + "-blur"}
            filterUnits="userSpaceOnUse"
            x="92"
            y="55"
            width="300"
            height="190"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <marker
            id={id + "-arrow"}
            viewBox="0 0 11 12"
            markerWidth="11"
            markerHeight="12"
            refX="9.5"
            refY="6"
            markerUnits="userSpaceOnUse"
            orient="auto"
          >
            <path
              d="M1 1.5 9.5 6 1 10.5"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="3.6"
              opacity=".32"
            />
            <path
              d="M1 1.5 9.5 6 1 10.5"
              fill="none"
              stroke="var(--neon-core)"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </marker>
          <g id={id + "-sugar-unit"}>
            <path
              d="M-12 0 -6-8 7-10 13-2 7 8-6 10Z"
              transform="translate(0 3)"
              fill="#062143"
              stroke="#1973a5"
              strokeWidth="1.4"
            />
            <path
              d="M-12 0 -6-8 7-10 13-2 7 8-6 10Z"
              fill={paint("sugar")}
              stroke={paint("rim")}
              strokeWidth="1.4"
            />
            <path
              d="M-12 0 -6-8 7-10 3-3-6 3Z"
              fill={paint("bond")}
              opacity=".32"
            />
            <path
              d="M-8-1 -4-5 5-7M9-2 5 5-3 7"
              fill="none"
              stroke="var(--accent-highlight)"
              strokeWidth=".7"
              opacity=".6"
            />
            <circle cx="7" cy="-10" r="2.5" fill={paint("icy")} />
            <circle cx="-6" cy="10" r="2" fill={paint("blue")} />
          </g>
        </defs>

        <g aria-hidden="true">
          <ellipse cx="252" cy="147" rx="234" ry="119" fill={paint("field")} />
          <ellipse cx="74" cy="149" rx="72" ry="48" fill={paint("near")} />
          <ellipse cx="228" cy="146" rx="84" ry="67" fill={paint("near")} />
          <ellipse cx="418" cy="79" rx="77" ry="66" fill={paint("near")} />
          <ellipse cx="422" cy="222" rx="80" ry="55" fill={paint("field")} />

          <g filter={paint("blur")} fill="none">
            {routes.map(({ id: route, path }) => (
              <path className="flux-route-glow" d={path} key={route} />
            ))}
          </g>
          {routes.map(({ id: route, path }) => (
            <g
              className="flux-route"
              data-route={route}
              key={route}
              fill="none"
            >
              <path
                className="flux-route-base"
                d={path}
                markerEnd={paint("arrow")}
              />
              <path className="flux-flow-trail" d={path} />
              <path className="flux-flow-core" d={path} />
            </g>
          ))}

          <g className="flux-molecule" data-node="carbon-dioxide">
            <path
              d="M47 146H97M47 152H97"
              stroke={paint("bond")}
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <circle
              cx="40"
              cy="149"
              r="15.5"
              fill={paint("icy")}
              stroke={paint("rim")}
            />
            <circle
              cx="104"
              cy="149"
              r="15.5"
              fill={paint("icy")}
              stroke={paint("rim")}
            />
            <circle
              cx="72"
              cy="149"
              r="12.5"
              fill={paint("blue")}
              stroke={paint("rim")}
            />
            <path
              d="M29 156q5 8 13 7m51-7q5 8 13 7"
              fill="none"
              stroke="var(--accent-highlight)"
              strokeLinecap="round"
              opacity=".38"
            />
          </g>

          <g className="flux-molecule" data-node="fixed-carbon">
            <path
              d="m189 143 29-14 31-13m-31 13 27 24 7 21"
              fill="none"
              stroke={paint("bond")}
              strokeWidth="2.6"
              opacity=".55"
            />
            <path
              d={carbonBonds}
              fill="none"
              stroke="#092749"
              strokeWidth="7"
              strokeLinejoin="round"
            />
            <path
              d={carbonBonds}
              fill="none"
              stroke={paint("bond")}
              strokeWidth="3.3"
              strokeLinejoin="round"
            />
            {carbonPool.map(([x, y, radius, material]) => (
              <circle
                key={x}
                cx={x}
                cy={y}
                r={radius}
                fill={paint(material)}
                stroke={paint("rim")}
                strokeWidth=".8"
              />
            ))}
          </g>

          <g className="flux-molecule" data-node="glycogen">
            <path
              d="m378 80 14-21 25-1 27-11m-66 33 27 4 28 6 26 4m-42-36-12 26-14 20 21 7m21-21 17-21"
              fill="none"
              stroke={paint("bond")}
              strokeWidth="4.4"
              strokeLinecap="round"
            />
            {glycogenUnits.map(([x, y, angle, scale]) => (
              <use
                key={x}
                href={"#" + id + "-sugar-unit"}
                transform={
                  "translate(" +
                  x +
                  " " +
                  y +
                  ") rotate(" +
                  angle +
                  ") scale(" +
                  scale +
                  ")"
                }
              />
            ))}
          </g>

          <g className="flux-molecule" data-node="tag">
            <path
              d="M378 203 383 222 377 242M378 203l17 1m-12 18h17m-23 20 17-3"
              fill="none"
              stroke={paint("bond")}
              strokeWidth="4"
              strokeLinecap="round"
            />
            {lipidTails.map((path) => (
              <g
                key={path}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path
                  d={path}
                  stroke="#0c2854"
                  strokeWidth="8"
                  transform="translate(0 1.8)"
                />
                <path d={path} stroke={paint("lipid")} strokeWidth="5.4" />
                <path
                  d={path}
                  stroke="var(--neon-blue-core)"
                  strokeWidth="1"
                  transform="translate(0 -1.3)"
                  opacity=".8"
                />
              </g>
            ))}
            {[
              [378, 203],
              [383, 222],
              [377, 242],
              [395, 204],
              [400, 222],
              [394, 239],
            ].map(([x, y]) => (
              <circle
                key={x}
                cx={x}
                cy={y}
                r="3.5"
                fill={paint("icy")}
                stroke={paint("rim")}
                strokeWidth=".55"
              />
            ))}
          </g>

          <g className="flux-node-labels" textAnchor="middle">
            <text x="72" y="195">
              CO₂
            </text>
            <text x="226" y="210">
              Fixed carbon
            </text>
            <text x="416" y="24">
              Glycogen
            </text>
            <text x="419" y="273">
              TAG
            </text>
            <text className="flux-route-note" textAnchor="end" x="478" y="298">
              Proposed engineered route
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}
