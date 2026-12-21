import type { APIRoute } from "astro";
export const GET: APIRoute = ({ site }) =>
  new Response(
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      ["/", "/about/", "/projects/", "/contact/", "/webflow-developer-nepal/"]
        .map((path) => "<url><loc>" + new URL(path, site) + "</loc></url>")
        .join("") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );
