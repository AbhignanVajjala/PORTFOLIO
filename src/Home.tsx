import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Github,
  Linkedin,
} from "lucide-react";
import { Link } from "react-router-dom";
import { BiologicalArtwork } from "./BiologicalArtwork";
import { FluxVisual } from "./FluxVisual";
import { HelixScene } from "./HelixScene";
import { Reveal } from "./Visuals";
import { lightArtwork } from "./artwork";
import {
  conferences,
  person,
  projects,
  structureFigure,
  toolkit,
} from "./data";
import { externalProps } from "./ProjectPresentation";
import results from "./research-results.json";

const skills = projects["bioinformatics-agent-skills"];
const exo = projects["exo-target"];
const flux = projects.fluxnova;

function Introduction() {
  return (
    <section
      id="home"
      className="home-cover"
      tabIndex={-1}
      aria-labelledby="cover-name"
    >
      <HelixScene />
      <div className="wrap cover-spread">
        <div className="cover-nameplate">
          <p className="folio-label">
            Biotechnology undergraduate <span>Hyderabad, India</span>
          </p>
          <h1 id="cover-name">
            Abhignan <span>Vajjala</span>
          </h1>
        </div>
        <div className="cover-intro">
          <p>
            I study how proteins interact and how microbes use carbon. I also
            build open-source tools for bioinformatics.
          </p>
          <Link className="folio-action cover-action" to="/#agent-skills">
            Explore Agent Skills <ArrowDownRight aria-hidden="true" />
          </Link>
        </div>
        <div className="cover-availability">
          <span>Open to research internships and collaborations</span>
          <Link className="folio-link" to="/#contact">
            Contact me <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Flagship() {
  return (
    <section
      className="home-flagship"
      id="agent-skills"
      tabIndex={-1}
      aria-labelledby="flagship-title"
    >
      <div className="wrap">
        <p className="folio-label">Featured open-source project</p>
        <h2 id="flagship-title">
          Bioinformatics <span>Agent Skills</span>
        </h2>
        <div className="flagship-spread">
          <div className="flagship-story">
            <p>
              I built a library of bioinformatics instructions that researchers
              can reuse with an AI coding agent.
            </p>
            <p>
              Seven core skills cover workflows from RNA-seq to metabolic
              modeling. One guides sample matching across assays. An optional
              Python toolkit can check the match.
            </p>
            <div className="folio-actions">
              <Link className="folio-action" to={"/projects/" + skills.id}>
                Explore the library <ArrowRight aria-hidden="true" />
              </Link>
              <a
                className="folio-link"
                href={skills.sourceUrl}
                {...externalProps}
              >
                GitHub <ArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </div>
          <Reveal>
            <img
              className="flagship-art"
              data-artwork-theme="dark"
              src="/artwork/agent-skills-sci-fi-1200.webp"
              srcSet="/artwork/agent-skills-sci-fi-768.webp 768w, /artwork/agent-skills-sci-fi-1200.webp 1200w, /artwork/agent-skills-sci-fi-1672.webp 1672w"
              sizes="(max-width: 650px) 96vw, (max-width: 1440px) 57vw, 880px"
              width={1672}
              height={941}
              loading="lazy"
              decoding="async"
              alt="Conceptual artwork of a holographic human figure surrounded by DNA, cells, and circuitry"
            />
            <img
              className="flagship-art"
              data-artwork-theme="light"
              {...lightArtwork.flagship}
              sizes="(max-width: 650px) 96vw, (max-width: 1336px) 57vw, 760px"
              loading="lazy"
              decoding="async"
              alt="Conceptual artwork of a processor with a neural-network brain symbol, surrounded by DNA and scientific motifs"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ResearchLinks({ project }: { project: typeof exo }) {
  return (
    <div className="research-links">
      <Link className="folio-link" to={"/projects/" + project.id}>
        Read the study <ArrowRight aria-hidden="true" />
      </Link>
      {project.demoUrl && (
        <a href={project.demoUrl} {...externalProps}>
          Demo <ArrowUpRight aria-hidden="true" />
        </a>
      )}
      <a href={project.sourceUrl} {...externalProps}>
        Source <ArrowUpRight aria-hidden="true" />
      </a>
    </div>
  );
}

function SelectedResearch() {
  return (
    <section
      className="home-studies wrap"
      id="selected-research"
      tabIndex={-1}
      aria-labelledby="studies-title"
    >
      <h2 className="studies-heading" id="studies-title">
        Selected research
      </h2>
      <article className="exo-spread">
        <Reveal className="exo-specimen">
          <BiologicalArtwork
            kind="vesicles"
            displaySizes="(max-width: 600px) 160px, (max-width: 900px) 36vw, 390px"
          />
        </Reveal>
        <div className="study-text">
          <p className="study-domain">Structural bioinformatics</p>
          <h3>EXO-TARGET</h3>
          <p>
            I ranked {results.exo.pairs} possible pairings between extracellular
            vesicle proteins and receptors associated with triple-negative
            breast cancer.
          </p>
          <Link className="structure-note" to="/projects/exo-target#structure">
            <img
              src={structureFigure.image}
              width={structureFigure.width}
              height={structureFigure.height}
              alt=""
              loading="lazy"
            />
            <span>
              <small>From the shortlist</small>
              <strong>CD44–THBS1</strong>
              <span>
                Inspect the predicted structure{" "}
                <ArrowRight aria-hidden="true" />
              </span>
            </span>
          </Link>
          <p className="binding-note">
            Direct binding and exposure on a vesicle still need experimental
            testing.
          </p>
          <ResearchLinks project={exo} />
        </div>
      </article>
      <article className="flux-spread">
        <div className="study-text">
          <p className="study-domain">Constraint-based metabolic modeling</p>
          <h3>FLUXNOVA</h3>
          <p>
            I modeled how much carbon cyanobacteria could divert from glycogen
            storage into triacylglycerol. In a separate <i>E. coli</i> model, I
            studied how growth constrains human proinsulin precursor flux.
          </p>
          <ResearchLinks project={flux} />
        </div>
        <FluxVisual />
      </article>
    </section>
  );
}

function Accomplishments() {
  const highlights = conferences
    .flatMap((event) =>
      event.homepageHighlight ? [{ event, ...event.homepageHighlight }] : [],
    )
    .sort((a, b) => a.order - b.order);

  return (
    <section
      className="home-meetings"
      id="research"
      tabIndex={-1}
      aria-labelledby="meeting-title"
    >
      <div className="wrap meeting-spread">
        <div className="meeting-intro">
          <h2 id="meeting-title">Research beyond the screen.</h2>
          <p>Where I’ve shared my work and taken part in science.</p>
        </div>
        <ul className="meeting-events">
          {highlights.map(({ event, description }) => (
            <li key={event.startDate}>
              <div className="meeting-meta">
                <time dateTime={event.startDate}>{event.date}</time>
                <span>{event.status}</span>
              </div>
              <h3>{event.title}</h3>
              <p className="meeting-venue">{event.venue}</p>
              <p>{description}</p>
            </li>
          ))}
        </ul>
        <Link
          className="journey-action"
          to="/research"
          aria-labelledby="journey-action-title"
          aria-describedby="journey-action-description"
        >
          <span>
            <strong id="journey-action-title">
              Explore my research journey
            </strong>
            <span id="journey-action-description">
              Conferences, presentations and accepted abstracts
            </span>
          </span>
          <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function Background() {
  return (
    <section
      id="about"
      className="home-about wrap"
      tabIndex={-1}
      aria-labelledby="about-title"
    >
      <div className="about-note">
        <h2 id="about-title">About me</h2>
        <p>
          I’m pursuing a B.Tech in biotechnology at {person.institute} in
          Hyderabad. I’m drawn to the decisions inside an analysis, from how a
          protein gets shortlisted to which samples belong in a comparison.
        </p>
        <BiologicalArtwork
          kind="golgi-er"
          displaySizes="(max-width: 600px) 86px, 148px"
        />
      </div>
      <div className="practice" id="toolkit" tabIndex={-1}>
        <h3>Methods I use</h3>
        <ul>
          {toolkit.map((item) => (
            <li key={item.category}>
              <a href={item.url} {...externalProps}>
                <strong>{item.category}</strong>
                <span>
                  {item.evidence} <ArrowUpRight aria-hidden="true" />
                </span>
              </a>
            </li>
          ))}
        </ul>
        <a
          className="folio-link"
          href={person.rosalindSolutions}
          {...externalProps}
        >
          My Rosalind solutions <ArrowUpRight aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section
      id="contact"
      className="home-contact"
      tabIndex={-1}
      aria-labelledby="contact-title"
    >
      <div className="wrap">
        <h2 id="contact-title">Get in touch</h2>
        <p>
          If you’re looking for a research intern or working on a bioinformatics
          tool, I’d like to hear from you.
        </p>
        <a className="contact-address" href={"mailto:" + person.email}>
          {person.email}
          <ArrowUpRight aria-hidden="true" />
        </a>
        <div className="profile-links">
          <a href={person.github} {...externalProps}>
            <Github aria-hidden="true" />
            GitHub
          </a>
          <a href={person.linkedin} {...externalProps}>
            <Linkedin aria-hidden="true" />
            LinkedIn
          </a>
          <a href={person.rosalind} {...externalProps}>
            <BookOpen aria-hidden="true" />
            Rosalind
          </a>
        </div>
      </div>
    </section>
  );
}

export function Home() {
  return (
    <main className="portfolio-home" id="main-content" tabIndex={-1}>
      <Introduction />
      <div id="projects" tabIndex={-1}>
        <Flagship />
        <SelectedResearch />
      </div>
      <Accomplishments />
      <Background />
      <Contact />
    </main>
  );
}
