import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const home = read("dist/index.html").replace(/<!--[\s\S]*?-->/g, "");
const journey = read("dist/research.html").replace(/<!--[\s\S]*?-->/g, "");
const agentPage = read(
  "dist/projects/bioinformatics-agent-skills.html",
).replace(/<!--[\s\S]*?-->/g, "");
const routes = ["exo-target", "fluxnova", "bioinformatics-agent-skills"];

test("every prerendered route initializes the theme before loading the app", () => {
  const pages = [
    home,
    journey,
    read("dist/404.html"),
    ...routes.map((slug) => read(`dist/projects/${slug}.html`)),
  ];
  for (const page of pages) {
    assert.match(page, /<html\b[^>]*data-theme="dark"/);
    assert.match(page, /<meta name="color-scheme" content="dark"/);
    const initializer = page.indexOf('localStorage.getItem("portfolio-theme")');
    assert.ok(initializer > 0 && initializer < page.indexOf('type="module"'));
    assert.match(page, /class="theme-toggle"[^>]*type="button"/);
    assert.match(page, /Switch to light theme/);
    assert.match(page, /Switch to dark theme/);
  }
});

test("the homepage leads from the flagship to two investigations and two selected meetings", () => {
  const sections = [...home.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(
    (match) => match[1],
  );
  assert.deepEqual(sections, [
    "home",
    "agent-skills",
    "selected-research",
    "research",
    "about",
    "contact",
  ]);
  assert.match(home, /href="\/#agent-skills"/);
  const availability = home.match(
    /<div class="cover-availability">([\s\S]*?)<\/div>/,
  )?.[1];
  assert.ok(availability);
  assert.match(availability, /Open to research internships and collaborations/);
  assert.match(availability, /href="\/#contact"[^>]*>Contact me/);
  for (const slug of routes)
    assert.ok(home.includes('href="/projects/' + slug + '"'));
  const highlights = home.split('id="research"')[1].split("</section>")[0];
  assert.match(highlights, /<a class="journey-action"[^>]*href="\/research"/);
  assert.match(highlights, /Explore my research journey/);
  assert.deepEqual(
    [...highlights.matchAll(/<time dateTime="([^"]+)"/g)].map(
      (match) => match[1],
    ),
    ["2026-11-13", "2026-09-12"],
  );
  assert.match(
    highlights,
    /AIU ANVESHAN 2026 — South Zone Student Research Convention/,
  );
  assert.match(highlights, /National Level Ideathon 5.0 Life Sciences × AI/);
  assert.equal(
    (highlights.match(/<span>Participated<\/span>/g) ?? []).length,
    2,
  );
  assert.match(highlights, /research concept that later became EXO-TARGET/);
  assert.doesNotMatch(
    highlights,
    /href="\/projects\/exo-target|Future Forge|NLSEV|VESICON/,
  );
  assert.doesNotMatch(home, /class="timeline-item/);
  assert.match(home, /href="\/projects\/exo-target#structure"/);
  assert.match(
    home,
    /Direct binding and exposure on a vesicle still need experimental testing/,
  );
});

test("the synthetic assay preview aligns by specimen and keeps both unmatched samples separate", () => {
  assert.doesNotMatch(home, /class="assay-plate"/);
  assert.match(agentPage, /<details[^>]*id="multiomics-example"><summary>/);
  const plate = agentPage
    .split('<figure class="assay-plate">')[1]
    .split("</figure>")[0];
  assert.match(plate, /Synthetic example/);
  assert.match(plate, /Log₂ intensity/);
  const ids = [...plate.matchAll(/data-specimen="([^"]+)"/g)].map(
    (match) => match[1],
  );
  assert.deepEqual(ids, [
    "specimen_0",
    "specimen_1",
    "specimen_2",
    "specimen_3",
    "specimen_4",
    "specimen_5",
    "specimen_6",
    "specimen_7",
    "specimen_extra",
  ]);
  assert.equal((plate.match(/class="specimen-join"/g) ?? []).length, 7);
  assert.equal((plate.match(/class="assay-bands empty"/g) ?? []).length, 2);
  assert.equal((plate.match(/color-mix\(in srgb/g) ?? []).length, 64);
  assert.match(plate, /transcript_7 → specimen_7/);
  assert.match(plate, /protein_7 → specimen_extra/);
  assert.match(
    plate,
    /2974ffa23e2fc116d4fffd1cfe4c6cbfdc5c7e81\/examples\/multiomics/,
  );
});

test("homepage visuals ship locally and sharing metadata uses local assets", () => {
  // The hero DNA is a decorative frame loop: a still first frame per theme,
  // then a canvas that plays every frame of the theme's set.
  const helix = home.match(
    /<div class="hero-helix" aria-hidden="true">([\s\S]*?)<\/div>/,
  );
  assert.ok(helix, "hero helix markup");
  for (const theme of ["dark", "light"]) {
    assert.match(
      helix[1],
      new RegExp(
        `<img class="hero-helix-${theme}" src="/artwork/helix/${theme}-lg/000\\.webp" srcSet="/artwork/helix/${theme}-sm/000\\.webp 269w, /artwork/helix/${theme}-lg/000\\.webp 458w"`,
      ),
    );
    for (const size of ["lg", "sm"])
      for (const frame of ["000", "095"])
        assert.ok(
          existsSync(
            new URL(`dist/artwork/helix/${theme}-${size}/${frame}.webp`, root),
          ),
          `${theme}-${size}/${frame}.webp`,
        );
    assert.ok(
      !existsSync(new URL(`dist/artwork/helix/${theme}-lg/096.webp`, root)),
      "96 frames per set",
    );
  }
  const images = helix[1].match(/<img /g) ?? [];
  assert.equal(images.length, 2);
  assert.equal((helix[1].match(/alt=""/g) ?? []).length, images.length);
  assert.match(helix[1], /<canvas width="458" height="920"><\/canvas>/);
  assert.match(home, /<figure class="skills-visual">/);
  const diagrams = [
    ...home.matchAll(
      /<svg [^>]*class="skills-diagram skills-diagram-(?:wide|narrow)"[^>]*>[\s\S]*?<\/svg>/g,
    ),
  ].map(([diagram]) => diagram);
  assert.equal(diagrams.length, 2);
  const ids = new Set();
  for (const diagram of diagrams) {
    assert.match(diagram, /How Bioinformatics Agent Skills works/);
    const diagramIds = [...diagram.matchAll(/\sid="([^"]+)"/g)].map(
      (match) => match[1],
    );
    for (const id of diagramIds) {
      assert.ok(!ids.has(id), "duplicate SVG ID " + id);
      ids.add(id);
    }
    for (const [, reference] of diagram.matchAll(
      /url\(#([^)]+)\)|aria-(?:labelledby|describedby)="([^"]+)"/g,
    ))
      if (reference) assert.ok(diagramIds.includes(reference), reference);
    for (const skill of [
      "RNA-seq",
      "Metabolic models",
      "Multi-omics",
      "Single-cell",
      "Enrichment",
      "Public data",
      "File formats",
    ])
      assert.ok(diagram.includes(">" + skill + "</text>"), skill);
  }
  // Every toolkit check in the diagram passes; nothing reads as a failure.
  for (const check of [
    "Sample IDs matched",
    "Replicates independent",
    "File formats valid",
  ])
    assert.ok(home.includes(">" + check + "</text>"), check);
  assert.doesNotMatch(
    home,
    /Flagged|Batch confounding|outcomes are illustrative/,
  );
  assert.doesNotMatch(
    home,
    /hero-art|flagship-art|hero-dna-|agent-skills-refined|agent-skills-neural|helix-binary|agent-skills-960\.webp|art-dna|hero-bioinformatics-dna-|agent-skills-sci-fi-/,
  );
  assert.match(
    home,
    /<h2 class="studies-heading" id="studies-title">Selected research<\/h2>/,
  );
  const image = "https://abhignanvajjala.vercel.app/og-portfolio-v2.png";
  for (const [attribute, field, value] of [
    ["property", "og:image", image],
    ["property", "og:image:width", "1200"],
    ["property", "og:image:height", "630"],
    ["property", "og:image:type", "image/png"],
    ["name", "twitter:image", image],
    ["name", "twitter:card", "summary_large_image"],
  ]) {
    const tags = home.match(
      new RegExp("<meta " + attribute + '="' + field + '"[^>]+>', "g"),
    );
    assert.equal(tags?.length, 1, field);
    assert.ok(tags[0].includes('content="' + value + '"'), field);
  }
  const png = readFileSync(new URL("dist/og-portfolio-v2.png", root));
  assert.equal(png.toString("ascii", 1, 4), "PNG");
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
});

test("the hero nameplate prerenders as text and no page preloads hero artwork", () => {
  assert.match(
    home,
    /<h1 id="cover-name"><span class="name-line">Abhignan<\/span> <span class="name-line name-last">Vajjala<\/span><\/h1>/,
  );
  for (const page of [
    home,
    ...routes.map((slug) => read(`dist/projects/${slug}.html`)),
  ])
    assert.doesNotMatch(
      page,
      /data-preload="hero-artwork"|hero-artwork-preload/,
    );
});

test("the approved light artwork ships in each corresponding prerender", () => {
  const { approvedLightArtwork } = JSON.parse(
    read("dist/artwork/provenance.json"),
  );
  assert.deepEqual(
    approvedLightArtwork.map(({ attachment }) => attachment),
    [1, 2, 3, 5, 6],
  );
  for (const { attachment, derivatives } of approvedLightArtwork) {
    for (const name of derivatives) {
      // Attachments 1–3 (hero and flagship) were replaced by code-drawn visuals.
      assert.equal(home.includes(`/artwork/${name}`), attachment >= 5, name);
      assert.equal(
        readFileSync(new URL(`dist/artwork/${name}`, root)).toString(
          "ascii",
          8,
          12,
        ),
        "WEBP",
      );
    }
  }
  assert.match(
    read("dist/projects/exo-target.html"),
    /<img[^>]+srcSet="\/artwork\/light\/extracellular-vesicles-320\.webp[^>]+data-artwork-theme="light"/,
  );
  assert.doesNotMatch(
    read("dist/projects/fluxnova.html"),
    /\/artwork\/light\//,
  );
});

test("all eight academic milestones prerender on the indexable research route in event order", () => {
  const dates = [...journey.matchAll(/<time[^>]+dateTime="([^"]+)"/gi)].map(
    (match) => match[1],
  );
  assert.deepEqual(dates, [
    "2026-09-12",
    "2026-10-05",
    "2026-10-10",
    "2026-10-17",
    "2026-11-02",
    "2026-11-13",
    "2026-11-26",
    "2026-12-15",
  ]);
  assert.equal(
    (journey.match(/class="status-pill status-abstract-accepted"/g) ?? [])
      .length,
    3,
  );
  assert.equal(
    (journey.match(/class="status-pill status-participated"/g) ?? []).length,
    3,
  );
  assert.equal(
    (journey.match(/class="status-pill status-presented"/g) ?? []).length,
    2,
  );
  assert.match(journey, /iCBIT 2026/);
  assert.match(journey, /https:\/\/www\.cbit\.ac\.in\/icbit-conference-2026\//);
  assert.match(journey, /Poster abstract accepted/);
  assert.match(journey, /sole member of Team PHOENIX/);
  assert.match(journey, /<title>Research Journey \| Abhignan Vajjala<\/title>/);
  assert.match(
    journey,
    /rel="canonical" href="https:\/\/abhignanvajjala.vercel.app\/research"/,
  );
  assert.match(journey, /name="robots" content="index, follow"/);
  assert.match(
    read("dist/sitemap.xml"),
    /<loc>https:\/\/abhignanvajjala.vercel.app\/research<\/loc>/,
  );
});

test("every project has static content, a unique sharing image and a matching canonical", () => {
  for (const slug of routes) {
    const html = read(`dist/projects/${slug}.html`);
    assert.equal((html.match(/<title>/g) ?? []).length, 1);
    assert.match(
      html,
      /<details id="technical-details" class="disclosure technical-record">/,
    );
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    assert.ok(title.includes(" | Abhignan Vajjala"));
    assert.ok(!title.includes("—"));
    assert.ok(html.includes(`content="${title}"`));
    assert.ok(
      html.includes(
        `href="https://abhignanvajjala.vercel.app/projects/${slug}"`,
      ),
    );
    assert.ok(html.includes(`og-${slug}.png`));
    for (const section of [
      "question",
      "methods",
      "findings",
      "evidence",
      "limitations",
      "implementation",
      "contribution",
      "next-steps",
    ]) {
      assert.ok(html.includes(`id="${section}"`));
    }
    assert.ok(existsSync(new URL(`dist/og-${slug}.png`, root)));
  }
  assert.match(
    home,
    /<title>Abhignan Vajjala \| Computational Biology &amp; Research Software<\/title>/,
  );
});

test("generated findings and figure assets are present before client JavaScript runs", () => {
  const exo = read("dist/projects/exo-target.html");
  const flux = read("dist/projects/fluxnova.html");
  assert.match(exo, /Selected shortlist entries/);
  assert.match(exo, /0\.803/);
  assert.match(flux, /7\.96%/);
  assert.match(flux, /Original solver runs remain incompletely reproducible\./);
  for (const filename of [
    "exo-cd44-thbs1.png",
    "exo-rank-sensitivity.png",
    "fluxnova-tag-demand.png",
    "fluxnova-proinsulin-growth.png",
  ]) {
    const path = `dist/figures/${filename}`;
    const bytes = readFileSync(new URL(path, root));
    assert.equal(bytes.toString("ascii", 1, 4), "PNG");
    assert.equal(bytes.readUInt32BE(16), 1280);
  }
});

test("responsive FLUXNOVA diagrams prerender the engineered concept and scope animation to the TAG route", () => {
  const ids = new Set();
  for (const page of [home, read("dist/projects/fluxnova.html")]) {
    const diagrams = [
      ...page.matchAll(
        /<svg [^>]*class="flux-diagram flux-diagram-[^"]+"[^>]*>[\s\S]*?<\/svg>/g,
      ),
    ];
    assert.equal(diagrams.length, 2);
    assert.doesNotMatch(
      page,
      /flux-identifier|Carbon allocation · Schematic|Conceptual pathway · motion shows direction only|WT \/ reference/,
    );
    const controls = page.match(
      /<button class="flux-motion"[^>]*aria-controls="([^"]+)"/,
    );
    assert.ok(controls);
    assert.ok(page.includes('id="' + controls[1] + '"'));
    for (const [diagram] of diagrams) {
      const diagramIds = [...diagram.matchAll(/\sid="([^"]+)"/g)].map(
        (match) => match[1],
      );
      for (const id of diagramIds) {
        assert.ok(!ids.has(id), "duplicate SVG ID " + id);
        ids.add(id);
      }
      for (const [, paint, element] of diagram.matchAll(
        /url\(#([^)]+)\)|\s(?:aria-labelledby|aria-describedby|href)="#?([^"]+)"/g,
      )) {
        assert.ok(diagramIds.includes(paint ?? element));
      }
      for (const label of [
        "Sunlight",
        "CO₂",
        "Carbon fixation",
        "Central carbon",
        "metabolism",
        "Glycogen",
        "Native carbon storage",
        "Glycerolipids",
        "Native metabolism",
        "TAG",
        "Proposed engineered",
        "extension",
      ]) {
        assert.ok(diagram.includes(">" + label + "</text>"), label);
      }
      assert.match(diagram, /motion shows direction only/);
      const routes = [
        ...diagram.matchAll(
          /data-route="([^"]+)" data-kind="([^"]+)"[^>]*>([\s\S]*?)<\/g>/g,
        ),
      ];
      assert.deepEqual(
        routes.map(([, name, kind]) => [name, kind]),
        [
          ["sunlight", "energy"],
          ["carbon-dioxide", "upstream"],
          ["fixation", "upstream"],
          ["glycogen", "native"],
          ["glycerolipids", "engineered"],
          ["tag", "proposed"],
        ],
      );
      for (const [, name, kind, layers] of routes) {
        assert.match(layers, /marker-end=/, name);
        const animated = kind === "engineered" || kind === "proposed";
        for (const layer of [
          "flux-route-glow",
          "flux-flow-trail",
          "flux-flow-core",
        ]) {
          assert.equal(layers.includes(layer), animated, name + " " + layer);
        }
      }
    }
  }
});

test("ANVESHAN retains its event information without linking the later project", () => {
  const entry = journey
    .split('<time class="timeline-date" dateTime="2026-11-13">')[1]
    .split('<time class="timeline-date" dateTime="2026-11-26">')[0];
  assert.match(entry, /AIU ANVESHAN/);
  assert.match(entry, /sole member of Team PHOENIX/);
  assert.match(entry, /https:\/\/projectset.com\/anveshan/);
  assert.doesNotMatch(entry, /href="[^"\s]*(?:exo-target|tnbc-project)/);
  assert.match(home, /href="\/projects\/exo-target"/);
  assert.match(read("dist/projects/exo-target.html"), /Interactive Demo/);
});

test("Agent Skills shows an illustrative request and keeps the synthetic fixture optional", () => {
  const agent = read("dist/projects/bioinformatics-agent-skills.html");
  assert.ok(home.includes('href="/projects/bioinformatics-agent-skills"'));
  assert.match(agent, /<figcaption>Illustrative example<\/figcaption>/);
  assert.match(agent, /What the instructions ask the agent to check/);
  assert.match(agent, /I built an open-source library of skills/);
  assert.match(
    agent,
    /<details class="disclosure batch-example" id="example">/,
  );
  assert.match(agent, /<details class="disclosure sample-details">/);
  assert.match(
    agent,
    /Synthetic samples with scripted outcomes drawn from the source test/,
  );
  assert.match(agent, /Blocked by confounding/);
  assert.match(agent, /type="radio" name="batch-design"/);
  assert.equal(
    (agent.match(/\.agents\/skills\/[^/"]+\/SKILL\.md"/g) ?? []).length,
    7,
  );
  assert.ok(!agent.includes("agent-workflow"));
  assert.match(agent, /\/releases\/tag\/v0\.3\.1/);
  assert.match(agent, /\/blob\/main\/INSTALL\.md/);
  assert.match(agent, /\/blob\/main\/docs\/compatibility\.md/);
  assert.match(agent, /98a9456132fb474996f4c5d566065925ed79551b\/evals\//);
});

test("five visible methods lead to their pinned evidence sources", () => {
  const methods = home.split('id="toolkit"')[1].split("</section>")[0];
  assert.doesNotMatch(methods, /<details/);
  const evidence = [
    ["Scientific Python", "/scoring/final_interpretation.py"],
    ["Metabolic models", "/docs/DATA_PROVENANCE.md"],
    ["Structural Bioinformatics", "/scoring/build_bs.py"],
    ["Workflow validation", "/src/bioskills/validators.py"],
    ["Research interfaces", "/src/components/EcoliLab.tsx"],
  ];
  const links = [
    ...methods.matchAll(
      /<li><a[^>]*href="([^"]+)"[^>]*><strong>([^<]+)<\/strong>/g,
    ),
  ];
  assert.equal(links.length, evidence.length);
  evidence.forEach(([name, path], index) => {
    assert.equal(links[index][2], name);
    assert.ok(links[index][1].endsWith(path));
    assert.match(links[index][1], /\/blob\/[a-f0-9]{40}\//);
  });
});

test("all six biological artwork categories ship locally with evidence boundaries", () => {
  const artwork = [
    "dna",
    "vesicles",
    "mitochondrion",
    "protein",
    "golgi-er",
    "nuclei",
  ];
  const exo = read("dist/projects/exo-target.html");
  for (const kind of artwork) {
    for (const width of kind === "dna" ? [480, 960] : [320, 640]) {
      const bytes = readFileSync(
        new URL(`dist/artwork/${kind}-${width}.webp`, root),
      );
      assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
    }
  }
  for (const kind of ["vesicles", "golgi-er"])
    assert.ok(home.includes("art-" + kind));
  assert.match(
    home,
    /alt="Illustrative extracellular vesicles with textured membranes; not observed research specimens"/,
  );
  assert.match(exo, /alt="Illustrative folded protein ribbon/);
  assert.doesNotMatch(
    home,
    /Extracellular vesicles · illustrative artwork|Golgi &amp; ER · illustrative cellular context|General cellular-metabolism illustration\./,
  );
  assert.doesNotMatch(
    exo,
    /Illustrative vesicles, not experimental observations|Illustrative protein fold\. The supplied/,
  );
  assert.match(exo, /<figcaption><p>The mapped T13_THBS1 model/);
  assert.ok(!read("dist/projects/fluxnova.html").includes("art-mitochondrion"));
});
