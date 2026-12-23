import type { APIRoute } from "astro";
import { posts } from "../data/blog";
export const GET: APIRoute = ({ site }) =>
  new Response(
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      ["/", "/about/", "/projects/", "/contact/", "/webflow-developer-nepal/", "/webflow-developer-usa/", "/webflow-developer-australia/", "/webflow-developer-germany/", "/blog/", ...posts.map((p) => `/blog/${p.slug}/`)]
        .map((path) => "<url><loc>" + new URL(path, site) + "</loc></url>")
        .join("") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );
