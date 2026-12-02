import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Binary,
  Braces,
  ChevronDown,
  Columns3,
  Database,
  FileCode2,
  GitBranch,
  Layers3,
  Network,
} from "lucide-react";
import { projects } from "./data";
import { AgentWorkflowVisual } from "./ProjectIllustrations";
import {
  externalProps,
  NextProject,
  ProjectHero,
  TechnicalRecord,
} from "./ProjectPresentation";

const project = projects["bioinformatics-agent-skills"];
const route = "/projects/" + project.id;
const current = project.sourceUrl + "/blob/main/";
const fixture =
  project.sourceUrl +
  "/blob/2974ffa23e2fc116d4fffd1cfe4c6cbfdc5c7e81/tests/test_science.py#L18-L57";
const skillPath = current + ".agents/skills/";
const skills = [
  {
    name: "Bulk RNA-seq",
    folder: "bulk-rnaseq-differential-expression",
    icon: Activity,
    purpose:
      "Check count inputs and study design before a differential-expression analysis.",
  },
  {
    name: "Metabolic modeling",
    folder: "genome-scale-metabolic-modeling",
    icon: Network,
    purpose:
      "Inspect model constraints, objectives and feasibility before interpreting flux comparisons.",
  },
  {
    name: "Multi-omics integration",
    folder: "multiomics-integration",
    icon: Layers3,
    purpose:
      "Align assays by subject and identify overlap or missingness before comparing them.",
  },
  {
    name: "Single-cell pseudobulk",
    folder: "single-cell-rnaseq-pseudobulk",
    icon: Columns3,
    purpose: "Plan aggregation and replication around independent donors.",
  },
  {
    name: "Enrichment and ID mapping",
    folder: "pathway-enrichment-and-identifier-mapping",
    icon: GitBranch,
    purpose:
      "Track identifier coverage and choose an appropriate background for enrichment.",
  },
  {
    name: "Public data metadata",
    folder: "public-bioinformatics-data-retrieval",
    icon: Database,
    purpose:
      "Record accessions, metadata and provenance when preparing public datasets.",
  },
  {
    name: "Bioinformatics file formats",
    folder: "bioinformatics-file-formats",
    icon: FileCode2,
    purpose:
      "Recognize file conventions and check metadata before handing inputs to an analysis.",
  },
] as const;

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
          <p className="showcase-subtitle">
            Scientific context for bioinformatics agents.
          </p>
          <p>{project.short}</p>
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
        <AgentWorkflowVisual />
      </div>
    </section>
  );
}

const sampleIds = ["C01", "C02", "C03", "T01", "T02", "T03"];
const mixedBatches = ["A", "B", "A", "B", "A", "B"];

function DesignWalkthrough() {
  const [mixed, setMixed] = useState(false);
  return (
    <section
      className="wrap story-section walkthrough"
      id="example"
      tabIndex={-1}
      aria-labelledby="example-title"
    >
      <div className="story-intro">
        <h2 id="example-title">The code can run. The design can still fail.</h2>
        <p>
          Suppose you want to compare RNA expression between treatment and
          control. If each condition was processed in its own batch, a
          difference could come from either source.
        </p>
        <p className="fine-print">
          Synthetic walkthrough with scripted results.
        </p>
        <a className="text-link" href={fixture} {...externalProps}>
          Read the source test
        </a>
      </div>
      <div className="walkthrough-panel">
        <fieldset className="design-options">
          <legend>Try a batch assignment</legend>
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
            {sampleIds.map((sample, index) => (
              <tr key={sample}>
                <th scope="row">{sample}</th>
                <td>{index < 3 ? "Control" : "Treatment"}</td>
                <td>{mixed ? mixedBatches[index] : index < 3 ? "A" : "B"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="design-outcome" role="status">
          <strong>
            {mixed ? "Passes this design check" : "Blocked by confounding"}
          </strong>
          <p>
            {mixed
              ? "The illustrated design can estimate batch and treatment separately. Verify sample identity and the remaining assumptions before fitting."
              : "Batch and treatment cannot be separated. Check the study design and obtain samples with both conditions represented across batches before fitting."}
          </p>
        </div>
      </div>
    </section>
  );
}

function SkillExplorer() {
  const [index, select] = useState(0);
  const skill = skills[index];
  const Icon = skill.icon;
  return (
    <section
      className="wrap story-section skill-explorer"
      id="skills"
      tabIndex={-1}
      aria-labelledby="skill-heading"
    >
      <h2 id="skill-heading">Explore the core skills</h2>
      <div className="skill-browser">
        <ul aria-label="Core skills">
          {skills.map((entry, i) => (
            <li key={entry.folder}>
              <button
                type="button"
                aria-pressed={i === index}
                aria-controls="skill-detail"
                onClick={() => select(i)}
              >
                <entry.icon size={17} aria-hidden="true" />
                {entry.name}
              </button>
            </li>
          ))}
        </ul>
        <div id="skill-detail" className="skill-detail" aria-live="polite">
          <Icon size={48} strokeWidth={1.2} aria-hidden="true" />
          <h3>{skill.name}</h3>
          <p>{skill.purpose}</p>
          <a
            className="text-link"
            href={skillPath + skill.folder + "/SKILL.md"}
            {...externalProps}
          >
            Read the skill instructions
          </a>
        </div>
      </div>
      <details className="disclosure optional-skills">
        <summary>
          Optional research and maintainer skills{" "}
          <ChevronDown size={19} aria-hidden="true" />
        </summary>
        <p>
          Find opt-in instructions for study specification, debugging, evidence
          review, reproducibility and authoring skills.
        </p>
        <a
          className="text-link"
          href={current + "docs/architecture.md#optional-skills"}
          {...externalProps}
        >
          Browse the optional catalog
        </a>
      </details>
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
      <ProjectHero project={project} visual={<AgentWorkflowVisual />}>
        <p className="detail-lede">{project.short}</p>
        <div className="project-actions">
          <Link className="button button-primary" to="#getting-started">
            Get started
          </Link>
          <Link className="button button-outline" to="#example">
            Try a study design
          </Link>
        </div>
      </ProjectHero>
      <DesignWalkthrough />
      <section
        className="wrap story-section agent-architecture"
        id="how-it-works"
        tabIndex={-1}
      >
        <h2>What the library gives your agent</h2>
        <div className="architecture-rows">
          <div>
            <Braces aria-hidden="true" />
            <h3>Instructions in your agent host</h3>
            <p>
              Each skill describes a workflow, the assumptions to inspect, and
              when to pause for clarification.
            </p>
          </div>
          <div>
            <Binary aria-hidden="true" />
            <h3>Executable checks when needed</h3>
            <p>
              The separately installed Python toolkit checks declared inputs
              such as count scales, sample identifiers and design rank.
            </p>
          </div>
          <div>
            <FileCode2 aria-hidden="true" />
            <h3>Examples you can inspect</h3>
            <p>
              Synthetic fixtures and reports show what the checks cover and
              where the evidence ends.
            </p>
          </div>
        </div>
      </section>
      <SkillExplorer />
      <section
        className="wrap story-section quick-start"
        id="getting-started"
        tabIndex={-1}
      >
        <div className="story-intro">
          <h2>Get started</h2>
          <p>
            Choose the instructions alone or add the tools you need. Check the
            current host support before relying on automatic skill discovery.
          </p>
          <a
            className="button button-primary"
            href={current + "INSTALL.md"}
            {...externalProps}
          >
            Installation guide
          </a>
        </div>
        <div className="quick-options">
          <div>
            <h3>Load the skills</h3>
            <p>
              Open the extracted core release in Codex or copy complete skill
              folders into your project’s <code>.agents/skills/</code>. Loading
              instructions requires no computational runtime.
            </p>
          </div>
          <div>
            <h3>Add the optional toolkit</h3>
            <p>
              Extract the toolkit release and install it from its root in a
              Python 3.12 environment.
            </p>
            <pre>
              <code>
                python -m pip install .{"\n"}python -m bioskills --help
              </code>
            </pre>
          </div>
        </div>
      </section>
      <section
        className="wrap story-section evidence-intro"
        aria-labelledby="agent-evidence-title"
      >
        <h2 id="agent-evidence-title">What has been tested</h2>
        <p>
          Selected workflows have been tested with synthetic inputs. Independent
          scientific review, current host discovery and invocation, and broader
          effects on agent performance are still open.
        </p>
        <div className="inline-actions">
          <Link className="text-link" to="#findings">
            Historical evaluations
          </Link>
          <a
            className="text-link"
            href={current + "docs/evidence-and-limitations.md"}
            {...externalProps}
          >
            Current evidence
          </a>
          <a
            className="text-link"
            href={current + "docs/compatibility.md"}
            {...externalProps}
          >
            Host compatibility
          </a>
        </div>
      </section>
      <TechnicalRecord project={project}>
        <section aria-label="Current documentation">
          <h2>Current repository documentation</h2>
          <ul className="technical-list">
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
      <div className="wrap agent-close">
        <a
          className="button button-outline"
          href={project.sourceUrl}
          {...externalProps}
        >
          Explore the repository
        </a>
      </div>
      <NextProject project={project} />
    </main>
  );
}
