import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, FileCode2, MessageSquare } from "lucide-react";
import { projects } from "./data";
import {
  externalProps,
  NextProject,
  ProjectHero,
  TechnicalRecord,
} from "./ProjectPresentation";

const project = projects["bioinformatics-agent-skills"];
const route = "/projects/" + project.id;
const current = project.sourceUrl + "/blob/main/";
const release = project.sourceUrl + "/releases/tag/v0.3.1";
const fixture =
  project.sourceUrl +
  "/blob/2974ffa23e2fc116d4fffd1cfe4c6cbfdc5c7e81/tests/test_science.py#L18-L57";
const skillPath = current + ".agents/skills/";
const skills = [
  {
    name: "Compare RNA-seq samples",
    folder: "bulk-rnaseq-differential-expression",
    purpose:
      "Check raw counts, sample IDs and the planned comparison before fitting a model.",
  },
  {
    name: "Work with metabolic models",
    folder: "genome-scale-metabolic-modeling",
    purpose: "Inspect the model, medium and objective before comparing fluxes.",
  },
  {
    name: "Combine omics datasets",
    folder: "multiomics-integration",
    purpose:
      "Match assays by subject and check overlap, missing data and measurement scales.",
  },
  {
    name: "Aggregate single-cell counts",
    folder: "single-cell-rnaseq-pseudobulk",
    purpose:
      "Group counts by biological specimen and cell population while keeping donor labels.",
  },
  {
    name: "Run pathway enrichment",
    folder: "pathway-enrichment-and-identifier-mapping",
    purpose:
      "Check identifier mapping, gene sets and the background used for the test.",
  },
  {
    name: "Inspect public datasets",
    folder: "public-bioinformatics-data-retrieval",
    purpose:
      "Look up accessions and record the metadata and provenance you need.",
  },
  {
    name: "Read bioinformatics files",
    folder: "bioinformatics-file-formats",
    purpose:
      "Check declared formats and references before passing files into an analysis.",
  },
] as const;

function SkillInUse({ teaser = false }: { teaser?: boolean }) {
  return (
    <figure className={"skill-in-use" + (teaser ? " skill-teaser" : "")}>
      <figcaption>Illustrative example</figcaption>
      <div className="skill-request">
        <span>
          <MessageSquare size={15} aria-hidden="true" /> Researcher
        </span>
        <p>
          {teaser
            ? "Can you help me compare treated and untreated samples?"
            : "I have RNA-seq counts and a sample sheet. Can you help me compare treated and untreated samples?"}
        </p>
      </div>
      <div className="skill-document">
        <div className="skill-document-heading">
          <FileCode2 size={21} aria-hidden="true" />
          <div>
            <span>{teaser ? "Relevant skill" : "Selected skill"}</span>
            <strong>Bulk RNA-seq</strong>
          </div>
          <code>SKILL.md</code>
        </div>
        {teaser ? (
          <p>Start by checking the counts and the sample sheet.</p>
        ) : (
          <>
            <p>What the instructions ask the agent to check</p>
            <ul>
              <li>Are the inputs raw gene counts?</li>
              <li>Do sample IDs match across files?</li>
              <li>Are the biological replicates independent?</li>
              <li>Can treatment and batch effects be separated?</li>
            </ul>
          </>
        )}
      </div>
    </figure>
  );
}

export function FlagshipShowcase() {
  return (
    <section
      className="flagship-section"
      id="agent-skills"
      tabIndex={-1}
      aria-labelledby="flagship-title"
    >
      <div className="wrap showcase-layout">
        <div className="showcase-copy">
          <p className="project-kind">Open-source research software</p>
          <h2 id="flagship-title">
            Bioinformatics
            <br className="flagship-break" /> Agent Skills
          </h2>
          <p>
            I built a library of bioinformatics instructions for AI coding
            agents. An optional toolkit can check your data.
          </p>
          <div className="project-actions">
            <Link className="button button-primary" to={route}>
              Discover how it works
            </Link>
            <a
              className="text-link"
              href={project.sourceUrl}
              {...externalProps}
            >
              View on GitHub
            </a>
          </div>
        </div>
        <SkillInUse teaser />
      </div>
    </section>
  );
}

const samples = [
  { id: "C01", condition: "Control", batch: "A", mixedBatch: "A" },
  { id: "C02", condition: "Control", batch: "A", mixedBatch: "B" },
  { id: "C03", condition: "Control", batch: "A", mixedBatch: "A" },
  { id: "T01", condition: "Treated", batch: "B", mixedBatch: "B" },
  { id: "T02", condition: "Treated", batch: "B", mixedBatch: "A" },
  { id: "T03", condition: "Treated", batch: "B", mixedBatch: "B" },
] as const;

function BatchExample() {
  const [mixed, setMixed] = useState(false);
  const assignment = mixed ? "mixedBatch" : "batch";

  return (
    <details className="disclosure batch-example" id="example">
      <summary>
        Try an example with two batches{" "}
        <ChevronDown size={19} aria-hidden="true" />
      </summary>
      <div className="batch-example-content">
        <p>
          Imagine your treated samples were all processed separately from the
          controls. What happens if you mix the two groups across batches
          instead?
        </p>
        <p className="example-note">
          Synthetic samples with scripted outcomes drawn from the source test.
        </p>
        <fieldset className="design-options">
          <legend>Arrange the samples</legend>
          <label>
            <input
              type="radio"
              name="batch-design"
              checked={!mixed}
              onChange={() => setMixed(false)}
            />{" "}
            One condition per batch
          </label>
          <label>
            <input
              type="radio"
              name="batch-design"
              checked={mixed}
              onChange={() => setMixed(true)}
            />{" "}
            Both conditions in each batch
          </label>
        </fieldset>
        <p className="sample-key">C = control · T = treated</p>
        <div className="sample-batches">
          {["A", "B"].map((batch) => (
            <div key={batch} className="sample-batch">
              <strong>Batch {batch}</strong>
              <ul>
                {samples
                  .filter((sample) => sample[assignment] === batch)
                  .map((sample) => (
                    <li
                      key={sample.id}
                      data-condition={sample.condition.toLowerCase()}
                    >
                      {sample.id}
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="design-outcome" role="status">
          <strong>
            {mixed
              ? "This confounding problem is resolved"
              : "Blocked by confounding"}
          </strong>
          <p>
            {mixed
              ? "Both conditions are represented in each batch, so the two effects can be estimated separately here. You still need to check the rest of the design."
              : "Treatment and processing batch always occur together. You can’t tell which one caused the difference."}
          </p>
        </div>
        <details className="disclosure sample-details">
          <summary>
            See the full sample sheet{" "}
            <ChevronDown size={17} aria-hidden="true" />
          </summary>
          <table className="sample-sheet">
            <caption className="sr-only">
              Synthetic sample sheet with six independent samples
            </caption>
            <thead>
              <tr>
                <th scope="col">Sample</th>
                <th scope="col">Condition</th>
                <th scope="col">Batch</th>
              </tr>
            </thead>
            <tbody>
              {samples.map((sample) => (
                <tr key={sample.id}>
                  <th scope="row">{sample.id}</th>
                  <td>{sample.condition}</td>
                  <td>{sample[assignment]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        <a className="text-link" href={fixture} {...externalProps}>
          Read the test behind the example
        </a>
      </div>
    </details>
  );
}

function SkillCatalog() {
  return (
    <section
      className="wrap story-section agent-section"
      id="skills"
      tabIndex={-1}
      aria-labelledby="skill-heading"
    >
      <h2 id="skill-heading">What you can use it for</h2>
      <ul className="skill-catalog" aria-label="Seven core skills">
        {skills.map((skill) => (
          <li key={skill.folder}>
            <a
              className="text-link"
              href={skillPath + skill.folder + "/SKILL.md"}
              {...externalProps}
            >
              {skill.name}
            </a>
            <p>{skill.purpose}</p>
          </li>
        ))}
      </ul>
      <a
        className="text-link"
        href={current + "docs/architecture.md#optional-skills"}
        {...externalProps}
      >
        Browse opt-in research and maintainer skills
      </a>
    </section>
  );
}

export function AgentSkillsPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="detail-page detail-teal agent-page"
    >
      <ProjectHero project={project} visual={<SkillInUse />}>
        <p className="agent-lede-title">
          Using an AI coding agent for bioinformatics?
        </p>
        <p className="detail-lede">
          I built an open-source library of skills so you can reuse the same
          scientific instructions across projects. You can also install a
          toolkit to run checks on your data.
        </p>
        <div className="project-actions">
          <a
            className="button button-primary"
            href={project.sourceUrl}
            {...externalProps}
          >
            View on GitHub
          </a>
          <Link className="button button-outline" to="#getting-started">
            Getting started
          </Link>
        </div>
        <p className="agent-status">
          Bundled workflows have been tested on synthetic data. Current host
          support and broader effects on agent performance remain under review.
        </p>
      </ProjectHero>
      <section
        className="wrap story-section agent-section"
        id="how-it-works"
        tabIndex={-1}
      >
        <h2>Start with your question</h2>
        <p>
          If you want to compare treated and untreated samples, load the Bulk
          RNA-seq skill and give your agent the counts and sample sheet. The
          skill guides what to look for. The optional toolkit can run checks
          such as matching sample IDs and identifying problems in the study
          design.
        </p>
        <BatchExample />
      </section>
      <SkillCatalog />
      <section
        className="wrap story-section agent-section"
        id="getting-started"
        tabIndex={-1}
      >
        <h2>Start using it</h2>
        <dl className="install-options">
          <div>
            <dt>Load the skills</dt>
            <dd>
              Open the extracted core release in Codex or copy the complete
              skill folders into your project’s <code>.agents/skills/</code>.
              Reading the instructions requires no Python or R.
            </dd>
          </div>
          <div>
            <dt>Add the toolkit if needed</dt>
            <dd>
              Extract the toolkit release and install it from its root in a
              Python 3.12 environment. See the guide for the commands and
              workflow-specific dependencies.
            </dd>
          </div>
        </dl>
        <div className="inline-actions">
          <a className="text-link" href={release} {...externalProps}>
            Download the release
          </a>
          <a
            className="text-link"
            href={current + "INSTALL.md"}
            {...externalProps}
          >
            Installation guide
          </a>
          <a
            className="text-link"
            href={current + "docs/compatibility.md"}
            {...externalProps}
          >
            Check host compatibility
          </a>
        </div>
      </section>
      <TechnicalRecord project={project}>
        <section aria-label="Current documentation">
          <h2>Current repository documentation</h2>
          <p>
            Independent scientific review remains pending. The repository
            documents the scope of its synthetic tests and the limits of current
            host evidence.
          </p>
          <ul className="technical-list">
            <li>
              <a
                className="text-link"
                href={current + "docs/evidence-and-limitations.md"}
                {...externalProps}
              >
                Current evidence and limitations
              </a>
            </li>
            <li>
              <a
                className="text-link"
                href={current + "docs/validators.md"}
                {...externalProps}
              >
                Toolkit and validation checks
              </a>
            </li>
            <li>
              <a
                className="text-link"
                href={project.sourceUrl + "/tree/main/examples/bulk-rnaseq"}
                {...externalProps}
              >
                Bulk RNA-seq examples and fixtures
              </a>
            </li>
            <li>
              <a
                className="text-link"
                href={project.sourceUrl + "/tree/main/evals"}
                {...externalProps}
              >
                Evaluation records and protocols
              </a>
            </li>
            <li>
              <a
                className="text-link"
                href={current + "docs/roadmap.md"}
                {...externalProps}
              >
                Roadmap and open work
              </a>
            </li>
          </ul>
        </section>
      </TechnicalRecord>
      <NextProject project={project} />
    </main>
  );
}
