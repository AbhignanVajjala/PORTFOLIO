import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import type { Plugin } from "vite";
import { AppRoutes } from "./src/App";
import { heroArtwork } from "./src/artwork";
import { publicRoutes, siteMetadata, siteUrl } from "./src/seo";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function addMetadata(html: string, path: string) {
  const { title, tags } = siteMetadata(path);
  const elements = tags.map(
    ([element, key, name, attribute, value]) =>
      `<${element} ${key}="${name}" ${attribute}="${escapeHtml(value)}" />`,
  );
  const titledHtml = html.replace(
    /<title>[^<]*<\/title>/,
    () => `<title>${escapeHtml(title)}</title>`,
  );
  return titledHtml.replace("<!--page-metadata-->", () =>
    [
      ...elements,
      '<meta property="og:type" content="website" />',
    ].join("\n    "),
  );
}

function renderPage(html: string, path: string) {
  const content = renderToString(
    <StaticRouter location={path}>
      <AppRoutes />
    </StaticRouter>,
  );
  return addMetadata(html, path)
    .replace("<!--hero-artwork-preload-->", () =>
      path === "/" ? preloadHero : "",
    )
    .replace('<div id="root"></div>', () => `<div id="root">${content}</div>`);
}

// Prioritize the single visible hero image without requesting the hidden theme.
const preloadHero = `<script data-preload="hero-artwork">
      (() => {
        const { dark, lightDesktop, lightMobile, mobileMedia } = ${JSON.stringify(heroArtwork)};
        const light = document.documentElement.dataset.theme === "light";
        const source = light ? (matchMedia(mobileMedia).matches ? lightMobile : lightDesktop) : dark;
        const link = document.createElement("link");
        if (!("imageSrcset" in link)) return;
        link.rel = "preload";
        link.as = "image";
        link.fetchPriority = "high";
        link.imageSrcset = source.srcSet;
        link.imageSizes = source.sizes;
        document.head.append(link);
      })();
    </script>`;

export function prerenderPortfolio(): Plugin {
  return {
    name: "prerender-portfolio",
    transformIndexHtml(html, context) {
      if (context.server) {
        return addMetadata(
          html,
          (context.originalUrl ?? context.path).split("?")[0],
        );
      }
    },
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        const index = bundle["index.html"];
        if (index?.type !== "asset" || typeof index.source !== "string") {
          this.error(
            "Expected Vite to generate index.html before prerendering.",
          );
        }
        const template = index.source;
        index.source = renderPage(template, "/");
        for (const path of publicRoutes.slice(1)) {
          this.emitFile({
            type: "asset",
            fileName: `${path.slice(1)}.html`,
            source: renderPage(template, path),
          });
        }
        this.emitFile({
          type: "asset",
          fileName: "404.html",
          source: renderPage(template, "/404"),
        });
        this.emitFile({
          type: "asset",
          fileName: "robots.txt",
          source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
        });
        const sitemapEntries = publicRoutes
          .map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`)
          .join("\n");
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries}\n</urlset>\n`,
        });
      },
    },
  };
}
