import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const home = read("dist/index.html").replace(/<!--[\s\S]*?-->/g, "");
const journey = read("dist/research.html").replace(/<!--[\s\S]*?-->/g, "");
const routes = ["exo-target", "fluxnova", "bioinformatics-agent-skills"];

test("the flagship follows the hero and the homepage invites visitors to the separate timeline", () => {
  assert.match(
    home,
    /<\/section><div id="projects"[^>]*><section class="flagship-section" id="agent-skills"/,
  );
  assert.ok(
    home.indexOf('id="agent-skills"') < home.indexOf('id="selected-research"'),
  );
  assert.match(home, /id="research"[^>]*aria-labelledby="invitation-title"/);
  const invitation = home.match(
    /<a class="journey-link"[^>]*>[\s\S]*?<\/a>/,
  )?.[0];
  assert.ok(invitation);
  assert.match(invitation, /href="\/research"/);
  assert.match(
    invitation,
    /aria-labelledby="invitation-title invitation-action"/,
  );
  assert.match(invitation, /Where science has taken me\./);
  assert.match(invitation, /Explore my journey/);
  assert.doesNotMatch(invitation, /<button|<a[^>]*>[\s\S]*<a\b/);
  assert.ok(!home.includes("invitation-trace"));
  assert.doesNotMatch(home, /class="timeline-item|<time[^>]+dateTime=/);
  assert.match(home, /<details id="toolkit" class="disclosure capabilities">/);
});

test("all seven academic milestones prerender on the indexable research route in event order", () => {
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
    1,
  );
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

test("both FLUXNOVA diagrams prerender their named routes, static arrows, and scoped SVG IDs", () => {
  const ids = new Set();
  for (const page of [home, read("dist/projects/fluxnova.html")]) {
    const [diagram] = page.match(
      /<svg [^>]*class="flux-diagram"[^>]*>[\s\S]*?<\/svg>/,
    );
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
    assert.ok(page.includes('aria-controls="' + diagramIds[0] + '"'));
    assert.match(diagram, /CO₂|CO&#x2082;/);
    assert.match(diagram, />Fixed carbon</);
    assert.match(diagram, />Glycogen</);
    assert.match(diagram, />TAG</);
    assert.match(diagram, />Proposed engineered route</);
    assert.match(diagram, /motion shows direction only/);
    assert.deepEqual(
      [...diagram.matchAll(/data-route="([^"]+)"/g)].map((match) => match[1]),
      ["fixation", "glycogen", "tag"],
    );
    assert.equal((diagram.match(/marker-end=/g) ?? []).length, 3);
    assert.equal((diagram.match(/class="flux-flow-core"/g) ?? []).length, 3);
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
  assert.match(home, /class="skill-in-use skill-teaser"/);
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

test("the toolkit renders a visual and the original evidence link for each category", () => {
  const rows = [
    ...home.matchAll(
      /<div class="toolkit-row">([\s\S]*?)(?=<div class="toolkit-row">|<div class="rosalind-practice">)/g,
    ),
  ].map((match) => match[1]);
  const expected = [
    [
      "Scientific Python",
      "/scoring/final_interpretation.py",
      "toolkit-schematic",
    ],
    ["Metabolic models", "/docs/DATA_PROVENANCE.md", "art-mitochondrion"],
    ["Structural Bioinformatics", "/scoring/build_bs.py", "art-protein"],
    [
      "Workflow validation",
      "/src/bioskills/validators.py",
      "toolkit-schematic",
    ],
    [
      "Research interfaces",
      "/src/components/EcoliLab.tsx",
      "toolkit-schematic",
    ],
  ];
  assert.equal(rows.length, expected.length);
  for (const [index, [category, evidencePath, visual]] of expected.entries()) {
    assert.ok(rows[index].includes(`<h3>${category}</h3>`));
    assert.ok(rows[index].includes(`${evidencePath}"`));
    assert.equal(
      (rows[index].match(/class="toolkit-visual"/g) ?? []).length,
      1,
    );
    assert.ok(rows[index].includes(visual));
  }
  assert.ok(
    rows[1].includes("Original solver runs remain incompletely reproducible."),
  );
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
    assert.ok((kind === "protein" ? exo : home).includes(`art-${kind}`));
  }
  assert.match(
    home,
    /alt="Illustrative mitochondrion with internal cristae; general cellular metabolism, not bacterial anatomy"/,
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
