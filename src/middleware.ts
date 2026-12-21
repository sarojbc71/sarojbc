import { defineMiddleware } from "astro:middleware";

// Every link that leaves the site (other domains, email, phone, WhatsApp)
// opens in a new tab. This runs on each page as it is built, so new links
// are covered without remembering to add target="_blank" by hand.
const outside = /\bhref="(?:https?:\/\/(?!(?:www\.)?sarojbc\.com)|mailto:|tel:)/i;

export const onRequest = defineMiddleware(async (_, next) => {
  const response = await next();
  if (!response.headers.get("content-type")?.includes("text/html")) return response;
  const html = (await response.text()).replace(/<a\b[^>]*>/gi, (tag) => {
    if (!outside.test(tag) || /\btarget=/.test(tag)) return tag;
    return tag.replace(/^<a\b/i, '<a target="_blank" rel="noopener noreferrer"');
  });
  return new Response(html, { status: response.status, headers: response.headers });
});
