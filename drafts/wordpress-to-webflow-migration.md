# DRAFT (not published): WordPress to Webflow migration

- **URL:** /blog/wordpress-to-webflow-migration/
- **Main keyword:** WordPress to Webflow migration
- **Supporting:** migrate WordPress to Webflow, move WordPress site to Webflow, WordPress to Webflow SEO, WordPress to Webflow redirects
- **SEO title:** WordPress to Webflow migration: my step-by-step process
- **Meta description:** How I move a WordPress site to Webflow: what transfers, what gets rebuilt, importing blog posts, replacing plugins, 301 redirects and launch-day checks.
- **Card excerpt:** What transfers, what gets rebuilt and how to move your blog without losing its search traffic.
- **Label:** Webflow / WordPress
- **Tags:** Webflow, WordPress, SEO
- **Related:** webflow-redesign-seo, webflow-vs-wordpress, webflow-launch-checklist

---

# How I migrate a WordPress site to Webflow without losing its SEO

## Quick answer

You can move your posts, pages, images and SEO text from WordPress to Webflow, but not your theme or plugins. Those get rebuilt. Export your content, import the posts into the Webflow CMS as a CSV, rebuild the design, then send every changed URL to its new page with a 301 redirect before you switch the domain.

## What moves and what gets rebuilt
*Nav: What moves*

There's no button that turns a WordPress site into a Webflow one. Your content moves across, and the design and features are built again.

| From WordPress | What happens in Webflow |
|---|---|
| Blog posts and custom posts | Imported into CMS Collections |
| Page copy and images | Moved into the new pages |
| SEO titles and descriptions | Imported or added by hand |
| Theme and page builder layouts | Rebuilt |
| Plugins | Replaced, or dropped if nobody uses them |
| Comments | Need a third-party tool |

That sounds like extra work, but it's also a good time to leave behind things you no longer need.

## Take stock before you touch anything
*Nav: Take stock*

I start with a full backup of the WordPress site, then list every URL, post type, form and plugin. Next to each one, I write keep, merge, replace or remove.

I also note which pages bring in search traffic. I explain how in [my guide to protecting search traffic during a redesign](/blog/webflow-redesign-seo/).

## Plan the CMS before you import
*Nav: Plan the CMS*

Each WordPress post type usually becomes a Webflow Collection. Categories and authors work best as their own Collections, linked with reference fields, so you only update them in one place.

Check your number of posts against the CMS limit on your Webflow plan too. It's better to find that out now than halfway through an import.

## Move your blog posts
*Nav: Move the posts*

WordPress's built-in export is an XML file, and Webflow imports CSV files. So I export the posts to CSV with a plugin, clean up the file and match each column to a CMS field.

I always import a few posts first. Shortcodes and page builder markup often come through as messy text, and it's much easier to fix that in the file than in 200 live posts.

Keep the old WordPress site online until you've checked the images. Webflow fetches them from their old addresses during the import, so they need to be publicly available.

## Replace plugins one by one
*Nav: Replace plugins*

Many WordPress plugins do jobs that Webflow handles itself, like forms, SEO settings, sitemaps, SSL and backups. Others need an integration or a little custom code.

If your site relies on complex memberships or a large WooCommerce store, stop and check the fit first. [WordPress may still be the better choice](/blog/webflow-vs-wordpress/).

## Watch out for blog URLs
*Nav: Blog URLs*

This is the step that catches people out. Many WordPress sites keep posts right after the domain, like /my-post. In Webflow, CMS items sit inside their Collection's folder, like /blog/my-post.

So even if you keep every slug, those post URLs will change, and each one needs its own 301 redirect. If your posts already live in a folder, you can often keep the same path or move them all with one wildcard redirect.

Webflow runs redirects from oldest to newest, so add your specific rules before any wildcards. And if you import redirects as a CSV, export the current list first, because the import can replace it.

## Launch without the panic
*Nav: Launch day*

Before the switch, I check the new site on Webflow's staging domain: templates, forms, SEO fields and mobile layouts. Then I connect the domain, test the old URLs and submit the new sitemap in Google Search Console.

Be careful with DNS. If your email runs on the same domain, only change the records for the website and leave the email records alone.

Keep the WordPress backup, and don't cancel the old hosting straight away. My [Webflow launch checklist](/blog/webflow-launch-checklist/) covers the rest.

## How long does it take?
*Nav: How long it takes*

It depends less on the number of pages than on how tidy the content is. A small site with clean posts is quick. Years of posts built with three different page builders take longer.

Some movement in rankings after launch is normal, even when everything is done properly. Nobody can promise it won't happen, but careful redirects and unchanged content give you the best chance of a smooth move.

Thinking about moving from WordPress? Send me your site, and I'll tell you what would transfer, what would need rebuilding and whether it's worth it.

---

## To confirm before publishing (Saroj)

1. Does this match how you really work, especially the CSV export, the test import and authors/categories as Collections?
2. Is there a real migration you can mention? Amadeus.ch moved to Webflow from old hosting. Was it on WordPress?
3. Test one post import: how images inside the post body come through has changed over time.
