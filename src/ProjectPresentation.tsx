import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ExternalLink,
} from "lucide-react";
import { BiologicalArtwork } from "./BiologicalArtwork";
import { projectOrder, projects, type Project } from "./data";
import { RankingEvidence, ResearchFigure } from "./ResearchEvidence";

export const externalProps = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;

export function ProjectLinks({
  project,
  detail = false,
}: {
  project: Project;
  detail?: boolean;
}) {
  return (
    <div className="project-actions">
      {!detail && (
        <Link className="button button-primary" to={"/projects/" + project.id}>
          Explore Project <ArrowUpRight size={16} />
        </Link>
      )}
      {project.demoUrl && (
        <a
          className={"button " + (detail ? "button-primary" : "button-outline")}
          href={project.demoUrl}
          {...externalProps}
        >
          Interactive Demo <ExternalLink size={15} />
        </a>
      )}
      <a className="text-link" href={project.sourceUrl} {...externalProps}>
        View Source <ArrowUpRight size={15} />
      </a>
    </div>
  );
}

export function ProjectHero({
  project,
  children,
  visual,
}: {
  project: Project;
  children: ReactNode;
  visual: ReactNode;
}) {
  return (
    <header className="detail-hero">
      <div className="wrap">
        <Link className="back-link" to="/#projects">
          <ArrowLeft size={15} /> All projects
        </Link>
        <div className="detail-hero-grid">
          <div className="project-opening">
            <p className="detail-pretitle">
              <span className="signal-dot" /> {project.status}
            </p>
            <h1>
              {project.name}
              <span aria-hidden="true">.</span>
            </h1>
            {children}
          </div>
          <div className="detail-visual">{visual}</div>
        </div>
      </div>
    </header>
  );
}

export function NextProject({ project }: { project: Project }) {
  const nextId =
    projectOrder[(projectOrder.indexOf(project.id) + 1) % projectOrder.length];
  const next = projects[nextId];
  return (
    <div className="wrap next-project">
      <span>NEXT PROJECT</span>
      <Link to={"/projects/" + next.id}>
        {next.name} <ArrowRight size={22} />
      </Link>
    </div>
  );
}

export function TechnicalRecord({
  project,
  children,
}: {
  project: Project;
  children?: ReactNode;
}) {
  return (
    <div className="wrap technical-shell">
      <details id="technical-details" className="disclosure technical-record">
        <summary>
          <span>
            <strong>Technical record</strong>
            <small>Full methods, results, limitations and sources</small>
          </span>
          <ChevronDown size={21} aria-hidden="true" />
        </summary>
        <div className="technical-inner detail-sections">
          <nav className="technical-index" aria-label="Technical record">
            <Link className="text-link" to="#methods">
              Methods
            </Link>
            <Link className="text-link" to="#findings">
              Findings
            </Link>
            <Link className="text-link" to="#evidence">
              Evidence
            </Link>
            <Link className="text-link" to="#limitations">
              Limitations
            </Link>
            <Link className="text-link" to="#implementation">
              Implementation
            </Link>
            <Link className="text-link" to="#contribution">
              Contribution
            </Link>
            <Link className="text-link" to="#next-steps">
              Next steps
            </Link>
          </nav>
          {children}
          <section id="question" tabIndex={-1}>
            <h2>Research question</h2>
            <p className="big-statement">{project.question}</p>
            <p>{project.overview}</p>
            <p>{project.context}</p>
          </section>
          <section id="methods" tabIndex={-1}>
            <h2>Methods</h2>
            <div className="method-intro">
              <p>{project.methodsIntro}</p>
              {project.id === "exo-target" && (
                <BiologicalArtwork kind="protein" />
              )}
            </div>
            <ol className="method-grid" aria-label="Method overview">
              {project.methods.map(({ title, text }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </section>
          <section id="findings" tabIndex={-1}>
            <h2>
              {project.id === "bioinformatics-agent-skills"
                ? "Historical agent evaluation"
                : "Full findings"}
            </h2>
            {project.id === "bioinformatics-agent-skills" && (
              <p>
                This pilot refers to the older repository revision linked in the
                evidence record below.
              </p>
            )}
            {project.findings.map(({ title, text, values }) => (
              <article className="finding" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
                {values && (
                  <dl className="finding-values">
                    {values.map(({ label, value }) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </article>
            ))}
            {project.id === "fluxnova" && (
              <p>
                <Link className="text-link" to="#cyanobacteria">
                  Cyanobacterial plot
                </Link>
                {" · "}
                <Link className="text-link" to="#proinsulin">
                  Proinsulin plot
                </Link>
              </p>
            )}
          </section>
          <section id="evidence" tabIndex={-1}>
            <h2>Evidence and reproducibility</h2>
            <h3>{project.evidence.title}</h3>
            <p>{project.evidence.text}</p>
            <a
              className="text-link"
              href={project.evidence.sourceUrl}
              {...externalProps}
            >
              {project.evidence.sourceLabel}
            </a>
            {project.heroFigure && (
              <div id="structure" tabIndex={-1}>
                <ResearchFigure figure={project.heroFigure} />
              </div>
            )}
            {project.id === "exo-target" && <RankingEvidence />}
          </section>
          <section id="limitations" tabIndex={-1}>
            <h2>Limitations</h2>
            <ul className="technical-list">
              {project.limitations.map((limitation) => (
                <li key={limitation}>{limitation}</li>
              ))}
            </ul>
          </section>
          <section id="implementation" tabIndex={-1}>
            <h2>Implementation</h2>
            <p>{project.implementation}</p>
          </section>
          <section id="contribution" tabIndex={-1}>
            <h2>My contribution</h2>
            <p>{project.contribution}</p>
          </section>
          <section id="next-steps" tabIndex={-1}>
            <h2>Next steps</h2>
            <ul className="technical-list">
              {project.nextSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </section>
        </div>
      </details>
    </div>
  );
}
