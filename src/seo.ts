import { person, projectOrder, projects } from "./data";

export const siteUrl = "https://abhignanvajjala.vercel.app";
export const publicRoutes = [
  "/",
  "/research",
  ...projectOrder.map((id) => `/projects/${id}`),
];

export function siteMetadata(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const projectId = projectOrder.find((id) => path === `/projects/${id}`);
  const project = projectId ? projects[projectId] : undefined;
  const research = path === "/research";
  const known = publicRoutes.includes(path);
  const title = project
    ? `${project.name} | ${person.name}`
    : research
      ? `Research Journey | ${person.name}`
      : path === "/"
        ? `${person.name} | Computational Biology & Research Software`
        : `Page not found | ${person.name}`;
  const description =
    project?.short ??
    (research
      ? "Explore Abhignan Vajjala’s scientific meetings, presentations, and accepted research abstracts in chronological order."
      : known
        ? `${person.name} is a biotechnology undergraduate at VNR VJIET, Hyderabad, exploring computational biology, metabolic modeling, and research software.`
        : "Explore the computational biology portfolio of Abhignan Vajjala.");
  const url = siteUrl + path;
  const image = `${siteUrl}/${project ? `og-${project.id}.png` : "og-portfolio-v2.png"}`;
  const imageAlt = project
    ? `${project.name} | Computational biology and research software`
    : `${person.name} | Computational Biology × Research Software, beside a glowing DNA double helix`;

  return {
    title,
    tags: [
      ["meta", "name", "description", "content", description],
      [
        "meta",
        "name",
        "robots",
        "content",
        known ? "index, follow" : "noindex",
      ],
      ["link", "rel", "canonical", "href", url],
      ["meta", "property", "og:title", "content", title],
      ["meta", "property", "og:description", "content", description],
      ["meta", "property", "og:url", "content", url],
      ["meta", "property", "og:image", "content", image],
      ["meta", "property", "og:image:type", "content", "image/png"],
      ["meta", "property", "og:image:width", "content", "1200"],
      ["meta", "property", "og:image:height", "content", "630"],
      ["meta", "property", "og:image:alt", "content", imageAlt],
      ["meta", "name", "twitter:card", "content", "summary_large_image"],
      ["meta", "name", "twitter:title", "content", title],
      ["meta", "name", "twitter:description", "content", description],
      ["meta", "name", "twitter:image", "content", image],
      ["meta", "name", "twitter:image:alt", "content", imageAlt],
    ] as const,
  };
}
