import { Link } from "react-router-dom";
import {
  Binoculars,
  Combine,
  Filter,
  Layers3,
  Network,
  Zap,
} from "lucide-react";
import { BiologicalArtwork } from "./BiologicalArtwork";
import { FluxVisual } from "./FluxVisual";
import { CandidateInterface } from "./ProjectIllustrations";
import {
  NextProject,
  ProjectHero,
  ProjectLinks,
  TechnicalRecord,
} from "./ProjectPresentation";
import { ResearchFigure } from "./ResearchEvidence";
import { projects } from "./data";
import results from "./research-results.json";

const exo = projects["exo-target"];
const flux = projects.fluxnova;

const exoSteps = [
  {
    icon: Binoculars,
    title: "Choose candidates",
    text: "Select vesicle-associated and background candidates for TNBC-associated receptors.",
  },
  {
    icon: Layers3,
    title: "Model the complex",
    text: "Use AlphaFold predictions to estimate structural and interface confidence.",
  },
  {
    icon: Zap,
    title: "Estimate energetics",
    text: "Use PRODIGY to estimate binding free energy from the modeled structure.",
  },
  {
    icon: Network,
    title: "Check associations",
    text: "Use STRING to check prior associations, largely from literature in this dataset.",
  },
  {
    icon: Combine,
    title: "Combine evidence",
    text: "Rank using available scores and keep evidence coverage visible.",
  },
  {
    icon: Filter,
    title: "Filter for surface feasibility",
    text: "Use UniProt annotations to assess possible exposure on the vesicle surface.",
  },
];

const exoStages = [
  { label: "Candidate pairs evaluated", count: results.exo.pairs },
  {
    label: "Pairs with at least two evidence scores",
    count: results.exo.coverage["2/3"] + results.exo.coverage["3/3"],
  },
  { label: "Pairs on the feasibility shortlist", count: results.exo.shortlist },
];

export function ExoTargetPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="detail-page detail-teal exo-story"
    >
      <ProjectHero
        project={exo}
        visual={<BiologicalArtwork kind="vesicles" priority />}
      >
        <p className="detail-lede">
          Which exosomal proteins could interact with receptors associated with
          triple-negative breast cancer? EXO-TARGET prioritizes pairs for
          experimental follow-up.
        </p>
        <ProjectLinks project={exo} detail />
      </ProjectHero>
      <section
        className="wrap story-section question-layout"
        id="candidate-pairs"
        tabIndex={-1}
      >
        <div className="story-intro">
          <h2>Could the two proteins meet?</h2>
          <p>
            A plausible match needs both a candidate interaction and a reason
            the vesicle protein could face outward. The investigation considers
            both before narrowing the shortlist.
          </p>
        </div>
        <CandidateInterface />
      </section>
      <section
        className="wrap story-section exo-workflow"
        aria-labelledby="exo-workflow-title"
      >
        <h2 id="exo-workflow-title">How the shortlist was built</h2>
        <ol className="research-steps">
          {exoSteps.map((step) => (
            <li key={step.title}>
              <step.icon size={21} aria-hidden="true" />
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <Link className="text-link" to="#methods">
          Read the full scoring method
        </Link>
      </section>
      <section
        className="wrap story-section findings-layout"
        id="selected-findings"
        tabIndex={-1}
      >
        <div className="story-intro">
          <h2>What made the shortlist?</h2>
          <p>
            CD44–THBS1 was among five shortlisted pairs with all three evidence
            scores, high surface feasibility and stable ranks under the tested
            weights.
          </p>
          <p className="claim-boundary">
            The ranking prioritizes candidates. Direct binding, vesicle-surface
            exposure and therapeutic relevance still need experimental testing.
          </p>
          <Link className="text-link" to="#structure">
            Inspect the CD44–THBS1 model and evidence
          </Link>
        </div>
        <figure className="selection-chart">
          <figcaption>Evidence coverage and surface feasibility</figcaption>
          <ol>
            {exoStages.map((stage) => (
              <li key={stage.label}>
                <div>
                  <span>{stage.label}</span>
                  <strong>{stage.count}</strong>
                </div>
                <span className="selection-track" aria-hidden="true">
                  <span
                    style={{
                      width: (100 * stage.count) / results.exo.pairs + "%",
                    }}
                  />
                </span>
              </li>
            ))}
          </ol>
        </figure>
      </section>
      <TechnicalRecord project={exo} />
      <NextProject project={exo} />
    </main>
  );
}

const [tagStudy, proinsulinStudy] = flux.findings;

export function FluxnovaPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="detail-page detail-violet flux-story"
    >
      <ProjectHero project={flux} visual={<FluxVisual />}>
        <p className="detail-lede">
          Two applications of flux balance analysis explore how biological
          constraints change what a model can produce. Each uses its own
          organism, model and comparison conditions.
        </p>
        <ProjectLinks project={flux} detail />
      </ProjectHero>
      <nav
        className="wrap study-navigation"
        aria-label="FLUXNOVA investigations"
      >
        <Link to="#cyanobacteria">
          <span>Cyanobacteria</span>
          <strong>Carbon allocation and TAG capacity</strong>
        </Link>
        <Link to="#proinsulin">
          <span>
            <i>E. coli</i>
          </span>
          <strong>Growth and proinsulin flux</strong>
        </Link>
      </nav>
      <section
        className="wrap story-section study-layout"
        id="cyanobacteria"
        tabIndex={-1}
      >
        <div className="story-intro">
          <p className="project-kind">Cyanobacteria · iRH783</p>
          <h2>Where can fixed carbon go?</h2>
          <p className="study-result">
            <strong>
              {results.tag
                .find((point) => point.threshold === 80)
                ?.gainPercent?.toFixed(2)}
              %
            </strong>{" "}
            higher theoretical TAG capacity
          </p>
          <p>
            The comparison removes glycogen allocation at 80% matched
            non-glycogen biomass demand. Both modeled cases include the proposed
            TAG pathway. The separate GLGC-only control showed no TAG benefit.
          </p>
          <p className="claim-boundary">
            This is modeled capacity. Measured TAG production and downstream
            biodiesel yield remain unverified.
          </p>
        </div>
        {tagStudy.figure && <ResearchFigure figure={tagStudy.figure} />}
      </section>
      <section
        className="wrap story-section study-layout reverse-study"
        id="proinsulin"
        tabIndex={-1}
      >
        <div className="story-intro">
          <p className="project-kind">
            <i>E. coli</i> · iHK1487
          </p>
          <h2>How much capacity is left for proinsulin?</h2>
          <p>
            With glucose and oxygen uptake limits at 1.2× reference, the model
            predicts more precursor flux at a fixed growth floor of 0.656 h⁻¹
            than at 80% of scenario maximum growth.
          </p>
          <dl className="study-values">
            {proinsulinStudy.values?.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="claim-boundary">
            Values are predicted precursor flux in mmol/gDCW/h. Fermentation
            yields and titers remain unverified.
          </p>
        </div>
        {proinsulinStudy.figure && (
          <ResearchFigure figure={proinsulinStudy.figure} />
        )}
      </section>
      <div className="wrap evidence-note">
        <p>
          <strong>
            Original solver runs remain incompletely reproducible.
          </strong>{" "}
          Both plots use preserved outputs. The exact notebooks, model files and
          complete settings needed to rerun them remain unavailable.
        </p>
        <Link to="#evidence" className="text-link">
          See provenance
        </Link>
      </div>
      <TechnicalRecord project={flux} />
      <NextProject project={flux} />
    </main>
  );
}
