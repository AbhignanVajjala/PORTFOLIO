import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const home = read("dist/index.html").replace(/<!--[\s\S]*?-->/g, "");
const journey = read("dist/research.html").replace(/<!--[\s\S]*?-->/g, "");
const routes = ["exo-target", "fluxnova", "bioinformatics-agent-skills"];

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
  for (const slug of routes)
    assert.ok(home.includes('href="/projects/' + slug + '"'));
  const highlights = home.split('id="research"')[1].split("</section>")[0];
  assert.match(highlights, /href="\/research"/);
  assert.deepEqual(
    [...highlights.matchAll(/<time dateTime="([^"]+)"/g)].map(
      (match) => match[1],
    ),
    ["2026-10-17", "2026-11-26"],
  );
  assert.match(
    highlights,
    /Future Forge Innovation Ideathon 5.0<\/h3><p[^>]*>Presented</,
  );
  assert.match(highlights, /NLSEV 2026<\/h3><p[^>]*>Poster abstract accepted</);
  assert.doesNotMatch(home, /class="timeline-item/);
  assert.match(home, /href="\/projects\/exo-target#structure"/);
  assert.match(
    home,
    /Direct binding and exposure on a vesicle still need experimental testing/,
  );
});

test("the synthetic assay preview aligns by specimen and keeps both unmatched samples separate", () => {
  const plate = home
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
  for (const kind of ["dna", "vesicles", "golgi-er"])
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
