import { Pause, Play } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

// Conceptual topology follows Metaforge's CarbonPathway engineered state.
type Position = readonly [number, number];
type RouteKind = "energy" | "upstream" | "native" | "engineered" | "proposed";

const routes = [
  {
    name: "sunlight",
    kind: "energy",
    wide: "M65 73 C97 73 107 133 152 133",
    narrow: "M103 38 C138 38 154 77 157 111",
  },
  {
    name: "carbon-dioxide",
    kind: "upstream",
    wide: "M75 211 C99 211 96 163 120 163 H152",
    narrow: "M226 38 C196 38 186 77 183 111",
  },
  {
    name: "fixation",
    kind: "upstream",
    wide: "M208 149 H284",
    narrow: "M170 182 V214",
  },
  {
    name: "glycogen",
    kind: "native",
    wide: "M363 132 C417 132 432 64 493 64",
    narrow: "M142 254 C106 254 77 282 77 314",
  },
  {
    name: "glycerolipids",
    kind: "engineered",
    wide: "M363 164 C417 164 429 219 493 219",
    narrow: "M198 254 C230 254 262 282 262 314",
  },
  {
    name: "tag",
    kind: "proposed",
    wide: "M561 219 H640",
    narrow: "M262 407 V436",
  },
] as const satisfies ReadonlyArray<{
  name: string;
  kind: RouteKind;
  wide: string;
  narrow: string;
}>;

const nodes = [
  {
    asset: "sunlight",
    label: "Sunlight",
    detail: "Energy",
    wide: [44, 73],
    narrow: [77, 35],
  },
  {
    asset: "carbon-dioxide",
    label: "CO₂",
    detail: "Carbon input",
    wide: [44, 211],
    narrow: [256, 35],
  },
  {
    asset: "fixation",
    label: "Carbon fixation",
    wide: [181, 149],
    narrow: [170, 136],
  },
  {
    asset: "carbon-pool",
    label: "Central carbon",
    line: "metabolism",
    wide: [326, 149],
    narrow: [170, 245],
  },
  {
    asset: "glycogen",
    label: "Glycogen",
    detail: "Native carbon storage",
    wide: [534, 64],
    narrow: [77, 343],
  },
  {
    asset: "glycerolipids",
    label: "Glycerolipids",
    detail: "Native metabolism",
    wide: [529, 219],
    narrow: [262, 343],
  },
  {
    asset: "tag",
    label: "TAG",
    detail: "Proposed engineered",
    wide: [678, 219],
    narrow: [262, 463],
  },
] as const satisfies ReadonlyArray<{
  asset: string;
  label: string;
  line?: string;
  detail?: string;
  wide: Position;
  narrow: Position;
}>;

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

function FluxDiagram({ layout }: { layout: "wide" | "narrow" }) {
  const id = useId();
  const paint = (name: string) => "url(#" + id + "-" + name + ")";
  const narrow = layout === "narrow";

  return (
    <svg
      className={`flux-diagram flux-diagram-${layout}`}
      viewBox={narrow ? "0 0 340 542" : "0 0 756 299"}
      role="img"
      aria-labelledby={id + "-title"}
      aria-describedby={id + "-description"}
    >
      <title id={id + "-title"}>Carbon allocation in cyanobacteria</title>
      <desc id={id + "-description"}>
        Sunlight supplies energy for carbon fixation, and carbon dioxide
        supplies carbon. Central carbon metabolism feeds native glycogen storage
        and glycerolipids. The highlighted route leads from glycerolipids to TAG
        through a proposed engineered extension. The motion shows direction
        only.
      </desc>
      <defs>
        <radialGradient id={id + "-field"}>
          <stop
            stopColor="var(--flux-field, var(--accent-blue))"
            stopOpacity=".31"
          />
          <stop
            offset=".48"
            stopColor="var(--flux-field, var(--accent-blue))"
            stopOpacity=".14"
          />
          <stop
            offset="1"
            stopColor="var(--flux-field, var(--accent-blue))"
            stopOpacity="0"
          />
        </radialGradient>
        <radialGradient
          id={id + "-icy"}
          cx=".57"
          cy=".58"
          r=".75"
          fx=".29"
          fy=".22"
        >
          <stop stopColor="var(--flux-highlight, var(--neon-white-core))" />
          <stop offset=".17" stopColor="var(--flux-pale, var(--neon-core))" />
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
          <stop stopColor="var(--flux-pale, var(--neon-core))" />
          <stop offset=".19" stopColor="var(--flux-cyan, var(--accent))" />
          <stop offset=".45" stopColor="#1168ce" />
          <stop offset=".76" stopColor="#071c4a" />
          <stop offset="1" stopColor="#087cbb" />
        </radialGradient>
        <linearGradient id={id + "-rim"} x1="0" x2=".78" y1="0" y2="1">
          <stop
            stopColor="var(--flux-pale, var(--neon-core))"
            stopOpacity=".92"
          />
          <stop
            offset=".48"
            stopColor="var(--flux-cyan, var(--accent))"
            stopOpacity=".45"
          />
          <stop
            offset=".71"
            stopColor="var(--flux-blue, var(--accent-blue))"
            stopOpacity=".18"
          />
          <stop
            offset="1"
            stopColor="var(--flux-cyan, var(--accent))"
            stopOpacity=".7"
          />
        </linearGradient>
        <linearGradient id={id + "-bond"} x1="0" x2=".8" y1="0" y2="1">
          <stop stopColor="var(--flux-pale, var(--neon-core))" />
          <stop offset=".36" stopColor="var(--flux-cyan, var(--accent))" />
          <stop offset=".72" stopColor="#074372" />
          <stop offset="1" stopColor="#1d8fcc" />
        </linearGradient>
        <linearGradient id={id + "-lipid"} x1="0" x2=".92" y1="0" y2="1">
          <stop stopColor="var(--flux-pale, var(--neon-core))" />
          <stop offset=".35" stopColor="#47bbfb" />
          <stop offset=".7" stopColor="#1350a1" />
          <stop offset="1" stopColor="var(--flux-blue, var(--accent-blue))" />
        </linearGradient>
        <linearGradient id={id + "-sugar"} x1=".17" x2=".82" y1="0" y2="1">
          <stop stopColor="var(--flux-glycogen-light, #197ead)" />
          <stop offset=".43" stopColor="var(--flux-glycogen-rim, #0f3a61)" />
          <stop offset=".63" stopColor="var(--flux-glycogen-shadow, #0a2348)" />
          <stop offset="1" stopColor="var(--flux-glycogen-rim, #126b96)" />
        </linearGradient>
        {(["active", "native"] as const).map((kind) => (
          <marker
            key={kind}
            id={id + "-" + kind + "-arrow"}
            viewBox="0 0 9 10"
            markerWidth="9"
            markerHeight="10"
            refX="7.5"
            refY="5"
            markerUnits="userSpaceOnUse"
            orient="auto"
          >
            <path
              d="M1 1 7.5 5 1 9"
              fill="none"
              stroke={
                kind === "native"
                  ? "var(--flux-native-route, #7596ab)"
                  : "var(--flux-active-route, #bcf9ff)"
              }
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </marker>
        ))}
        <g id={id + "-sugar-unit"}>
          <path
            d="M-12 0 -6-8 7-10 13-2 7 8-6 10Z"
            transform="translate(0 3)"
            fill="var(--flux-glycogen-shadow, #062143)"
            stroke="var(--flux-glycogen-rim, #1973a5)"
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
        <g id={id + "-sunlight"}>
          <circle r="15" fill={paint("icy")} opacity=".88" />
          <path
            d="M0-20v-5m0 45v5M-20 0h-5m45 0h5M-14-14l-4-4m32 32 4 4m-4-32 4-4m-32 32-4 4"
            fill="none"
            stroke={paint("rim")}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
        <g id={id + "-fixation"}>
          <circle
            r="21"
            fill="var(--flux-fixation, #061c31)"
            stroke={paint("rim")}
          />
          <path
            d="M-10 0a10 10 0 0 1 17-7m3 7a10 10 0 0 1-17 7M5-12l3 6-7 1m-6 17-3-6 7-1"
            fill="none"
            stroke="#8feaff"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle r="3.5" fill={paint("icy")} />
        </g>
        <g id={id + "-glycerolipids"}>
          <path
            d="M-22-8-15 1-8-8-1 1 6-8l7 9m-29-8 7 14 8-8 7 8 8-7 8 7"
            fill="none"
            stroke={paint("lipid")}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="-21" cy="-10" r="5" fill={paint("icy")} />
          <circle cx="-15" cy="-6" r="4" fill={paint("blue")} />
        </g>
        <g
          id={id + "-carbon-dioxide"}
          transform="scale(.42) translate(-72 -149)"
        >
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
        <g id={id + "-carbon-pool"} transform="scale(.68) translate(-226 -145)">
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
        <g id={id + "-glycogen"} transform="scale(.58) translate(-418 -79)">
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
        <g id={id + "-tag"} transform="scale(.57) translate(-425 -216)">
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
      </defs>
      <g aria-hidden="true">
        <ellipse
          cx={narrow ? 198 : 425}
          cy={narrow ? 260 : 170}
          rx={narrow ? 150 : 318}
          ry={narrow ? 234 : 116}
          fill={paint("field")}
        />
        {routes.map(({ name, kind, ...paths }) => {
          const animated = kind === "engineered" || kind === "proposed";
          const path = paths[layout];
          return (
            <g
              className="flux-route"
              data-route={name}
              data-kind={kind}
              key={name}
              fill="none"
            >
              {animated && <path className="flux-route-glow" d={path} />}
              <path
                className="flux-route-base"
                d={path}
                markerEnd={paint(
                  kind === "native" ? "native-arrow" : "active-arrow",
                )}
              />
              {animated && (
                <>
                  <path className="flux-flow-trail" d={path} />
                  <path className="flux-flow-core" d={path} />
                </>
              )}
            </g>
          );
        })}
        <g className="flux-node-labels" textAnchor="middle">
          {nodes.map(({ asset, label, ...node }) => {
            const [x, y] = node[layout];
            const labelY = asset === "carbon-pool" ? 46 : 36;
            const labelOffset = !narrow && asset === "fixation" ? 17 : 0;
            return (
              <g
                key={asset}
                data-node={asset}
                transform={`translate(${x} ${y})`}
              >
                <use className="flux-molecule" href={"#" + id + "-" + asset} />
                <text y={labelY + labelOffset}>{label}</text>
                {"line" in node && <text y={labelY + 18}>{node.line}</text>}
                {"detail" in node && (
                  <text className="flux-route-note" y={labelY + 17}>
                    {node.detail}
                  </text>
                )}
                {asset === "tag" && (
                  <text className="flux-route-note" y={labelY + 33}>
                    extension
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </g>
    </svg>
  );
}

export function FluxVisual() {
  const id = useId();
  const graphic = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const diagram = graphic.current;
    if (!diagram) return;

    let inView = !("IntersectionObserver" in window);
    const updateVisibility = () => setVisible(inView && !document.hidden);
    const observer = inView
      ? undefined
      : new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          updateVisibility();
        });

    observer?.observe(diagram);
    document.addEventListener("visibilitychange", updateVisibility);
    updateVisibility();
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  return (
    <div className="flux-visual" data-running={visible && !paused}>
      <div ref={graphic} id={id}>
        <FluxDiagram layout="wide" />
        <FluxDiagram layout="narrow" />
      </div>
      <div className="flux-toolbar">
        <button
          className="flux-motion"
          type="button"
          aria-controls={id}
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
    </div>
  );
}
