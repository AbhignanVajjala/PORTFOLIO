import { useEffect, useRef, useState } from "react";
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { ArrowUpRight, ChevronRight, Menu, X } from "lucide-react";
import { conferences, person, projects, type Conference } from "./data";
import { siteMetadata } from "./seo";
import { AgentSkillsPage } from "./AgentSkills";
import { ExoTargetPage, FluxnovaPage } from "./ResearchProjects";
import { externalProps } from "./ProjectPresentation";

import { Home } from "./Home";
import { ThemeToggle } from "./ThemeToggle";
import { ScrollReveal } from "./Visuals";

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
        <ThemeToggle />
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
      <ScrollReveal />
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
