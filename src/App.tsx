import { useEffect, useRef, useState } from "react";
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Braces,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronRight,
  CircleDot,
  Dna,
  Github,
  Linkedin,
  Menu,
  Network,
  X,
} from "lucide-react";
import {
  conferences,
  interests,
  person,
  projects,
  toolkit,
  type Conference,
  type Project,
} from "./data";
import { Reveal, ToolkitVisual } from "./Visuals";
import { FluxVisual } from "./FluxVisual";
import { BiologicalArtwork } from "./BiologicalArtwork";
import { HelixScene } from "./HelixScene";
import { siteMetadata } from "./seo";
import { AgentSkillsPage, FlagshipShowcase } from "./AgentSkills";
import { ExoTargetPage, FluxnovaPage } from "./ResearchProjects";
import { externalProps, ProjectLinks } from "./ProjectPresentation";

function ScrollManager() {
  const { key, hash } = useLocation();
  const navigation = useNavigationType();
  const previousKey = useRef(key);
  const positions = useRef(new Map<string, number>());
  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  useEffect(() => {
    const navigated = previousKey.current !== key;
    previousKey.current = key;
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) {
      let disclosure = target.closest("details");
      while (disclosure) {
        disclosure.open = true;
        disclosure = disclosure.parentElement?.closest("details") ?? null;
      }
    }
    const restore =
      navigation === "POP" ? positions.current.get(key) : undefined;
    if (target && restore === undefined) {
      const focusTarget =
        target instanceof HTMLDetailsElement
          ? target.querySelector("summary")
          : target;
      focusTarget?.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: "instant" });
    } else if (navigated) {
      document.getElementById("main-content")?.focus({ preventScroll: true });
      window.scrollTo({ top: restore ?? 0, behavior: "instant" });
    }
    const record = () => positions.current.set(key, window.scrollY);
    window.addEventListener("scroll", record, { passive: true });
    return () => window.removeEventListener("scroll", record);
  }, [key, hash, navigation]);
  return null;
}

function Header() {
  const [open, setOpen] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 851px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);
  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!(event.target as Element).closest(".site-header")) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);
  const isCurrent = (url: string) =>
    (url === "/research" &&
      location.pathname.replace(/\/+$/, "") === "/research") ||
    (url === "/#projects" &&
      (location.pathname.startsWith("/projects/") ||
        location.hash === "#agent-skills")) ||
    (location.pathname === "/" && (location.hash || "#home") === url.slice(1));
  const nav = [
    ["Home", "/#home"],
    ["Projects", "/#projects"],
    ["About", "/#about"],
    ["Research", "/research"],
    ["Contact", "/#contact"],
  ];
  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          menuToggle.current?.focus();
        }
      }}
    >
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="header-inner wrap">
        <Link
          to="/#home"
          className="brand"
          aria-label="AV Computational Biology & Research, Abhignan Vajjala home"
        >
          <span className="brand-mark">AV</span>{" "}
          <span className="brand-divider" />
          <span className="brand-descriptor">
            COMPUTATIONAL BIOLOGY &amp; RESEARCH
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {nav.map(([label, url]) => (
            <Link
              to={url}
              key={label}
              aria-current={isCurrent(url) ? "location" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <a href={`mailto:${person.email}`} className="header-cta">
          GET IN TOUCH <ArrowUpRight size={14} />
        </a>
        <button
          ref={menuToggle}
          className="menu-toggle"
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
      <nav
        id="mobile-navigation"
        className="mobile-nav"
        aria-label="Mobile navigation"
        hidden={!open}
      >
        {nav.map(([label, url]) => (
          <Link
            to={url}
            onClick={() => setOpen(false)}
            key={label}
            aria-current={isCurrent(url) ? "location" : undefined}
          >
            {label}
            <ArrowUpRight size={16} />
          </Link>
        ))}
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-main">
        <div>
          <Link to="/#home" className="footer-name">
            Abhignan Vajjala<span>.</span>
          </Link>
          <p>Computational Biology × Research Software</p>
        </div>
        <nav aria-label="Footer navigation">
          <Link to="/#home">Home</Link>
          <Link to="/#projects">Projects</Link>
          <Link to="/#about">About</Link>
          <Link to="/research">Research</Link>
          <Link to="/#contact">Contact</Link>
        </nav>
      </div>
      <div className="wrap footer-bottom">
        <span>© {new Date().getFullYear()} Abhignan Vajjala</span>
        <div>
          <a
            href={person.github}
            {...externalProps}
            aria-label="GitHub profile"
          >
            GITHUB <ArrowUpRight size={12} />
          </a>
          <a
            href={person.linkedin}
            {...externalProps}
            aria-label="LinkedIn profile"
          >
            LINKEDIN <ArrowUpRight size={12} />
          </a>
          <a
            href={person.rosalind}
            {...externalProps}
            aria-label="Rosalind profile"
          >
            ROSALIND <ArrowUpRight size={12} />
          </a>
        </div>
      </div>
    </footer>
  );
}

function ProjectCard({
  project,
  question,
}: {
  project: Project;
  question: string;
}) {
  return (
    <Reveal className="project-reveal">
      <article className={`project-card project-${project.accent}`}>
        <div className="project-card-content">
          <div>
            <div className="project-meta">
              <span className="tag">{project.category}</span>
            </div>
            <h3>
              {project.name}
              <span>.</span>
            </h3>
            <p className="preview-question">{question}</p>
            <p className="project-short">{project.short}</p>
          </div>
          <div className="project-card-bottom">
            <ProjectLinks project={project} />
          </div>
        </div>
        <div className="project-graphic">
          {project.id === "exo-target" ? (
            <BiologicalArtwork kind="vesicles" />
          ) : (
            <FluxVisual />
          )}
        </div>
      </article>
    </Reveal>
  );
}

function Hero() {
  return (
    <section className="hero" id="home" tabIndex={-1}>
      <div className="wrap hero-layout">
        <div className="hero-copy">
          <p className="eyebrow">COMPUTATIONAL BIOLOGY &amp; RESEARCH</p>
          <h1 className="hero-name">Abhignan Vajjala</h1>
          <h2>
            Exploring <em>biological systems</em> through computation
            <span className="heading-period">.</span>
          </h2>
          <p className="hero-descriptor">{person.descriptor}</p>
          <p className="hero-intro">{person.intro}</p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/#agent-skills">
              Explore Projects <ArrowUpRight size={17} />
            </Link>
            <a
              className="button button-outline"
              href={person.github}
              {...externalProps}
            >
              GitHub <Github size={17} />
            </a>
          </div>
        </div>
        <HelixScene />
      </div>
    </section>
  );
}

function About() {
  const icons = [Dna, Network, ChartNoAxesCombined, CircleDot, Braces];
  return (
    <section className="section about-section" id="about" tabIndex={-1}>
      <div className="wrap about-layout">
        <div>
          <div className="section-heading">
            <h2>About me</h2>
          </div>
          <Reveal className="about-copy">
            <BiologicalArtwork kind="nuclei" />
            <p>
              I’m a biotechnology undergraduate at VNR VJIET in Hyderabad. I use
              computation to study receptor recognition in cancer and how cells
              allocate resources.
            </p>
            <p>
              I build research tools that make assumptions and results easier to
              inspect, from protein-ranking workflows to study-design checks.
            </p>
            <details id="toolkit" className="disclosure capabilities">
              <summary>
                Tools and methods <ChevronDown size={19} aria-hidden="true" />
              </summary>
              <Toolkit />
            </details>
          </Reveal>
        </div>
        <Reveal className="interests-panel">
          <div className="panel-head">
            <span>AREAS OF INTEREST</span>
          </div>
          <div className="interest-list">
            {interests.map((interest, i) => {
              const Icon = icons[i];
              return (
                <div className="interest-row" key={interest}>
                  <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                  <span>{interest}</span>
                </div>
              );
            })}
          </div>
          <BiologicalArtwork kind="golgi-er" />
        </Reveal>
      </div>
    </section>
  );
}

function ConferenceEntry({ entry }: { entry: Conference }) {
  const project = entry.projectId ? projects[entry.projectId] : undefined;
  return (
    <li
      className={`timeline-item ${entry.featured ? "timeline-featured" : "timeline-compact"}`}
    >
      <span className="timeline-dot" aria-hidden="true" />
      <time className="timeline-date" dateTime={entry.startDate}>
        {entry.date}
      </time>
      <div className="timeline-body">
        <h3>{entry.title}</h3>
        <p className="timeline-venue">{entry.venue}</p>
        {entry.presentationType && (
          <p className="acceptance-type">
            {entry.presentationType} abstract accepted
          </p>
        )}
        <p>{entry.description}</p>
        {entry.details && <p>{entry.details}</p>}
      </div>
      <div className="timeline-aside">
        <span
          className={`status-pill status-${entry.status.toLowerCase().replaceAll(" ", "-")}`}
        >
          {entry.status}
        </span>
        {(project || entry.url) && (
          <div className="timeline-actions">
            {project && (
              <Link className="timeline-link" to={`/projects/${project.id}`}>
                View {project.name} project <ArrowUpRight size={14} />
              </Link>
            )}
            {entry.url && (
              <a className="timeline-link" href={entry.url} {...externalProps}>
                {entry.linkLabel ?? "Conference website"}{" "}
                <ArrowUpRight size={14} />
              </a>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

function ResearchJourneyPage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <section
        className="section research-section journey-section"
        id="research"
        tabIndex={-1}
      >
        <div className="wrap">
          <header className="journey-header">
            <h1>Research journey</h1>
            <p>
              Presentations, accepted abstracts and conferences that have shaped
              my work.
            </p>
          </header>
          <h2 className="sr-only" id="journey-timeline-title">
            Conference timeline
          </h2>
          <ol
            className="timeline"
            role="list"
            aria-labelledby="journey-timeline-title"
          >
            {conferences.map((entry) => (
              <ConferenceEntry entry={entry} key={entry.title} />
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}

function ResearchInvitation() {
  return (
    <section
      className="research-invitation"
      id="research"
      tabIndex={-1}
      aria-labelledby="invitation-title"
    >
      <div className="wrap">
        <Link
          className="journey-link"
          to="/research"
          aria-labelledby="invitation-title invitation-action"
          aria-describedby="invitation-description"
        >
          <div className="invitation-copy">
            <span className="invitation-kicker">My research journey</span>
            <h2 id="invitation-title">Where science has taken me.</h2>
            <p id="invitation-description">
              Conferences, research presentations and abstract acceptances.
            </p>
            <span id="invitation-action" className="journey-action">
              Explore my journey
            </span>
          </div>
          <ArrowRight
            className="journey-arrow"
            strokeWidth={1.4}
            aria-hidden="true"
          />
        </Link>
      </div>
    </section>
  );
}

function Toolkit() {
  return (
    <div className="capabilities-content">
      <div className="toolkit-list">
        {toolkit.map((item) => (
          <div className="toolkit-row" key={item.category}>
            <h3>{item.category}</h3>
            <div className="toolkit-copy">
              <p>{item.items}</p>
              <a
                className="toolkit-evidence"
                href={item.url}
                {...externalProps}
              >
                {item.evidence} <ArrowUpRight size={14} />
              </a>
            </div>
            <ToolkitVisual kind={item.visual} />
          </div>
        ))}
      </div>
      <div className="rosalind-practice">
        <p>
          <BookOpen size={18} aria-hidden="true" /> Algorithm practice through
          Rosalind
        </p>
        <a href={person.rosalind} {...externalProps}>
          Rosalind profile <ArrowUpRight size={15} />
        </a>
        <a href={person.rosalindSolutions} {...externalProps}>
          Browse solutions <ArrowUpRight size={15} />
        </a>
      </div>
    </div>
  );
}

function Contact() {
  return (
    <section className="contact-section" id="contact" tabIndex={-1}>
      <div className="wrap contact-inner">
        <div className="contact-content">
          <span className="eyebrow">
            <i className="eyebrow-dot" /> OPEN TO CONVERSATION
          </span>
          <h2>
            Let's <em>connect.</em>
          </h2>
          <p>
            I’m open to research internships, computational biology
            collaborations, and discussions about scientific software.
          </p>
          <a className="contact-email" href={`mailto:${person.email}`}>
            {person.email}
            <ArrowUpRight size={23} />
          </a>
          <div className="contact-socials">
            <a href={person.linkedin} {...externalProps}>
              <Linkedin size={17} /> LinkedIn <ArrowUpRight size={13} />
            </a>
            <a href={person.github} {...externalProps}>
              <Github size={17} /> GitHub <ArrowUpRight size={13} />
            </a>
            <a href={person.rosalind} {...externalProps}>
              <BookOpen size={17} /> Rosalind <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

const selectedResearch = [
  {
    project: projects["exo-target"],
    question: "Which receptor–protein pairs are worth testing first?",
  },
  {
    project: projects.fluxnova,
    question: "How do growth constraints change what a microbe can make?",
  },
];

export function Home() {
  return (
    <main id="main-content" tabIndex={-1}>
      <Hero />
      <div id="projects" tabIndex={-1}>
        <FlagshipShowcase />
        <section
          className="section projects-section"
          id="selected-research"
          tabIndex={-1}
        >
          <div className="wrap">
            <div className="section-heading">
              <h2>Selected research</h2>
            </div>
            <div className="project-list">
              {selectedResearch.map(({ project, question }) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  question={question}
                />
              ))}
            </div>
          </div>
        </section>
      </div>
      <About />
      <ResearchInvitation />
      <Contact />
    </main>
  );
}

function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="not-found wrap">
      <h1>Page not found.</h1>
      <Link className="button button-primary" to="/#projects">
        Back to projects <ChevronRight size={16} />
      </Link>
    </main>
  );
}

function PageMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const metadata = siteMetadata(pathname);
    document.title = metadata.title;
    for (const [element, key, name, attribute, value] of metadata.tags) {
      document.head
        .querySelector(`${element}[${key}="${name}"]`)
        ?.setAttribute(attribute, value);
    }
  }, [pathname]);
  return null;
}

export function AppRoutes() {
  return (
    <>
      <PageMetadata />
      <ScrollManager />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/research"
          caseSensitive
          element={<ResearchJourneyPage />}
        />
        <Route
          path="/projects/bioinformatics-agent-skills"
          caseSensitive
          element={<AgentSkillsPage />}
        />
        <Route
          path="/projects/exo-target"
          caseSensitive
          element={<ExoTargetPage />}
        />
        <Route
          path="/projects/fluxnova"
          caseSensitive
          element={<FluxnovaPage />}
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
