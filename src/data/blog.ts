// Blog articles, copied from the Figma "blogs" section (2527:4413).
export type Block =
  /** Links inside a paragraph: [text](/path/). */
  | { p: string }
  | { table: string[][] }
  | { figure: string; alt: string; caption: string; width: number; height: number };

export interface Section {
  /** Short label in the "In this article" list. */
  nav: string;
  heading: string;
  blocks: Block[];
}

export interface Post {
  slug: string;
  title: string;
  /** Browser title and share title. */
  seoTitle: string;
  description: string;
  /** Text on the article cards. */
  excerpt: string;
  /** Pill above the article title. */
  label: string;
  tags: string[];
  /** Hero background: picked to contrast with the cover image. */
  hero: "yellow" | "lilac" | "mint";
  minutes: number;
  published: string;
  quick: string;
  sections: Section[];
  related: string[];
}

const fig = (name: string, alt: string, caption: string, height: number): Block => ({
  figure: name,
  alt,
  caption,
  width: 1584,
  height,
});

export const posts: Post[] = [
  {
    slug: "wordpress-to-webflow-migration",
    title: "How I migrate a WordPress site to Webflow and protect its SEO",
    seoTitle: "WordPress to Webflow migration: my step-by-step process",
    description:
      "How I move a WordPress site to Webflow: what transfers, what gets rebuilt, importing blog posts, replacing plugins, 301 redirects and launch-day checks.",
    excerpt: "What moves, what gets rebuilt and how to protect your blog traffic.",
    label: "Webflow / Migration",
    tags: ["Webflow", "WordPress"],
    hero: "yellow",
    minutes: 4,
    published: "2026-12-23",
    quick:
      "You can move your posts, pages, images and SEO text from WordPress to Webflow, but not your theme or plugins. Those get rebuilt. Export your content, import the posts into the Webflow CMS as a CSV, rebuild the design, then send every changed URL to its new page with a 301 redirect before you switch the domain.",
    sections: [
      {
        nav: "What moves",
        heading: "What moves and what gets rebuilt",
        blocks: [
          { p: "There’s no button that turns a WordPress site into a Webflow one. Your content moves across, and the design and features are built again:" },
          {
            table: [
              ["From WordPress", "What happens in Webflow"],
              ["Blog posts and custom posts", "Imported into CMS Collections"],
              ["Page copy and images", "Moved into the new pages"],
              ["SEO titles and descriptions", "Imported or added by hand"],
              ["Theme and page builder layouts", "Rebuilt"],
              ["Plugins", "Replaced, or dropped if nobody uses them"],
              ["Comments", "Need a third-party tool"],
            ],
          },
          { p: "That sounds like extra work, but it’s also a good time to leave behind things you no longer need." },
          { p: "When I moved amadeus.ch over from WordPress, for example, the rebuild made the site faster and easier to use, with a better SEO setup for each language. Content changes are much quicker to make now, too." },
        ],
      },
      {
        nav: "Take stock",
        heading: "Take stock before you touch anything",
        blocks: [
          { p: "I start with a full backup of the WordPress site, then list every URL, post type, form and plugin. Next to each one, I write keep, merge, replace or remove." },
          { p: "I also note which pages bring in search traffic. I explain how in [my guide to protecting search traffic during a redesign](/blog/webflow-redesign-seo/)." },
        ],
      },
      {
        nav: "Plan the CMS",
        heading: "Plan the CMS before you import",
        blocks: [
          { p: "Each WordPress post type usually becomes a Webflow Collection. Categories and authors work best as their own Collections, linked with reference fields, so you only update them in one place." },
          { p: "Check your number of posts against the CMS limit on your Webflow plan too. It’s better to find that out now than halfway through an import." },
        ],
      },
      {
        nav: "Move the posts",
        heading: "Move your blog posts",
        blocks: [
          { p: "WordPress’s built-in export is an XML file, and Webflow imports CSV files. So I export the posts to CSV with a plugin, clean up the file and match each column to a CMS field." },
          { p: "I always import a few posts first. Shortcodes and page builder markup often come through as messy text, and it’s much easier to fix that in the file than in 200 live posts." },
          { p: "Keep the old WordPress site online until you’ve checked the images. Webflow fetches them from their old addresses during the import, so they need to be publicly available." },
        ],
      },
      {
        nav: "Replace plugins",
        heading: "Replace plugins one by one",
        blocks: [
          { p: "Many WordPress plugins do jobs that Webflow handles itself, like forms, SEO settings, sitemaps, SSL and backups. Others need an integration or a little custom code." },
          { p: "If your site relies on complex memberships or a large WooCommerce store, stop and check the fit first. [WordPress may still be the better choice](/blog/webflow-vs-wordpress/)." },
        ],
      },
      {
        nav: "Blog URLs",
        heading: "Watch out for blog URLs",
        blocks: [
          { p: "This is the step that catches people out. Many WordPress sites keep posts right after the domain, like /my-post. In Webflow, CMS items sit inside their Collection’s folder, like /blog/my-post." },
          { p: "So even if you keep every slug, those post URLs will change, and each one needs its own 301 redirect. If your posts already live in a folder, you can often keep the same path or move them all with one wildcard redirect." },
          { p: "Webflow runs redirects from oldest to newest, so add your specific rules before any wildcards. And if you import redirects as a CSV, export the current list first, because the import can replace it." },
        ],
      },
      {
        nav: "Launch day",
        heading: "Launch without the panic",
        blocks: [
          { p: "Before the switch, I check the new site on Webflow’s staging domain: templates, forms, SEO fields and mobile layouts. Then I connect the domain, test the old URLs and submit the new sitemap in Google Search Console." },
          { p: "Be careful with DNS. If your email runs on the same domain, only change the records for the website and leave the email records alone." },
          { p: "Keep the WordPress backup, and don’t cancel the old hosting straight away. My [Webflow launch checklist](/blog/webflow-launch-checklist/) covers the rest." },
        ],
      },
      {
        nav: "How long it takes",
        heading: "How long does it take?",
        blocks: [
          { p: "It depends less on the number of pages than on how tidy the content is. A small site with clean posts is quick. Years of posts built with three different page builders take longer." },
          { p: "Some movement in rankings after launch is normal, even when everything is done properly. Nobody can promise it won’t happen, but careful redirects and unchanged content give you the best chance of a smooth move." },
          { p: "Thinking about moving from WordPress? Send me your site, and I’ll tell you what would transfer, what would need rebuilding and whether it’s worth it." },
        ],
      },
    ],
    related: ["webflow-redesign-seo", "webflow-vs-wordpress", "webflow-launch-checklist"],
  },
  {
    slug: "webflow-launch-checklist",
    title: "Is your Webflow site ready to go live? My launch checklist",
    seoTitle: "Webflow launch checklist: what I test before going live",
    description:
      "The checks I run before every Webflow launch: real-phone testing, forms and leads, links and copy, accessibility, SEO and redirects, speed and launch day.",
    excerpt:
      "Five checks for forms, accessibility, analytics, SEO and speed before you launch your site.",
    label: "Webflow / Launch checklist",
    tags: ["Webflow", "Launch"],
    hero: "lilac",
    minutes: 5,
    published: "2026-12-15",
    quick:
      "Before I publish a Webflow site, I test it like a visitor and try to request a quote on my phone. I send a test through every form, then check the client’s inbox or CRM, links, copy, accessibility, SEO and speed. On launch day, I repeat the key tests on the live domain.",
    sections: [
      {
        nav: "Mobile layout",
        heading: "Start with one task on a phone",
        blocks: [
          { p: "After a few weeks of building a website, I know exactly where every button is. That makes me a terrible first-time visitor." },
          { p: "So I hand my phone to someone who hasn’t seen the site and ask, “How would you book for the services?” Then I stay quiet. If they scroll past the button twice, I have something to fix." },
          { p: "I also check the layout on a tablet and desktop, then resize the browser between those widths. That’s often where a heading wraps awkwardly or the menu starts to overlap the logo." },
        ],
      },
      {
        nav: "Forms and leads",
        heading: "Test out form submissions",
        blocks: [
          { p: "When someone asks for a quote, I want to make sure you get their message and can reply. I test every form on your site. First, I leave a required field blank to see if it’s clear what I need to fill in." },
          { p: "Then I send a test message and check that it reaches the right person on your team. I also make sure their reply works properly." },
        ],
      },
      {
        nav: "Links and copy",
        heading: "Check the links, then read the small print",
        blocks: [
          { p: "I click through the menus, footer, buttons and downloads. On my phone, I tap the phone number and email address to see where they lead. If there’s a booking flow, I book a test slot, check the confirmation email, then cancel it." },
          { p: "I read the copy out loud and double-check names, prices, spelling and contact details. A spellchecker won’t catch a perfectly spelled email address that belongs to the wrong person." },
          { p: "For Webflow CMS pages, I preview the longest title I can find and an entry with an optional field left empty. That usually tells me whether the template is ready for someone else to edit." },
        ],
      },
      {
        nav: "Accessibility",
        heading: "Try it without a mouse",
        blocks: [
          { p: "I go back to the quote form using just the keyboard. As I press Tab and Shift + Tab, I want to see exactly where I am. Can I open the menu, close it and get back to the page without getting stuck?" },
          { p: "Then I zoom in to 200% and check for clipped text or hidden buttons. I also review color contrast, visible form labels and alt text for images that carry meaning." },
        ],
      },
      {
        nav: "SEO and redirects",
        heading: "Check your SEO and keep old links working",
        blocks: [
          { p: "Imagine someone bookmarked your services page six months ago. After the redesign, that bookmark should still take them to the service they came for." },
          { p: "Before launch, I map every URL that’s changing to its new destination. I also check how each page looks when shared: pasting a link into a message is a quick way to spot an old logo or a placeholder title. Here’s what else I test:" },
          {
            table: [
              ["Check", "What I test", "What I look for"],
              ["Page SEO", "Review page titles, meta descriptions and headings.", "Each page clearly describes its content."],
              ["Indexing", "Check the sitemap and look for accidental noindex tags.", "Public pages can be indexed."],
              ["Schema", "Test the page’s schema with the Schema Markup Validator.", "The markup matches the page."],
              ["301 redirects", "Open each old URL after setting up its 301 redirect.", "Each goes straight to its replacement."],
              ["404 page", "Visit a URL that doesn’t exist. Test the Home or Projects button.", "A 404 status and a working link back."],
            ],
          },
        ],
      },
      {
        nav: "Website speed",
        heading: "Test speed on more than the homepage",
        blocks: [
          { p: "I run PageSpeed Insights on the homepage, a service page and a project page with plenty of images. Then I open the heaviest page on mobile data. Can I start reading right away? Does the button move just as I’m about to tap it?" },
          { p: "If a photo slows things down, I check its dimensions, try WebP or AVIF and compare the result on my phone. I also remove scripts from tools we no longer use. I make one change at a time, then test again." },
          fig(
            "speed",
            "Mobile speed report for a services page: Performance 99, Accessibility 100, Best practices 100 and SEO 100.",
            "Sample Google PageSpeed Insights: showing mobile performance, accessibility, best practices, and SEO scores for an internal page.",
            940,
          ),
        ],
      },
      {
        nav: "Launch day",
        heading: "Launch day: test it again, live",
        blocks: [
          { p: "Before publishing, I save a backup and confirm which domain should be the main one. Once the site is live, I open that address in a private window, follow an old link and send “Launch test 02.” When the client confirms it landed, I’m happy to call it a launch." },
          { p: "Some problems stop a launch: a broken quote form, a checkout that fails on mobile or a staging password still in place. A heading that wraps a little differently on one tablet can wait." },
        ],
      },
    ],
    related: ["is-webflow-good-for-seo", "wcag-accessibility-checklist", "webflow-redesign-seo"],
  },
  {
    slug: "figma-to-webflow",
    title: "How I turn a Figma design into a responsive Webflow site",
    seoTitle: "Figma to Webflow: how I build a responsive site",
    description:
      "My Figma to Webflow process: preparing the design file, style guide and variables, Client-First classes, components, CMS, SEO, images and handover.",
    excerpt: "What I check in the design file before I build the first responsive section.",
    label: "Figma / Webflow",
    tags: ["Figma", "Webflow"],
    hero: "yellow",
    minutes: 4,
    published: "2026-10-29",
    quick:
      "I start with a tidy Figma file and, where it helps, the Figma to Webflow plugin or an AI tool like Claude, so I’m not building from zero. Then I set up a style guide page, variables and Client-First classes, build reusable components and CMS collections, and finish with SEO, optimized images, accessible structure and animations that respect reduced motion.",
    sections: [
      {
        nav: "Start with Figma",
        heading: "Start with the Figma file, not Webflow",
        blocks: [
          { p: "The fastest Webflow builds start with a tidy Figma file. Before I open Webflow, I look for auto layout, consistent spacing and named text styles. If a heading is 47px on one page and 48px on another, I ask which one is right." },
          { p: "I also look for the states designers often skip: hover, focus, error and empty. A form that only exists in its perfect state will look broken the first time someone types an email address wrong." },
        ],
      },
      {
        nav: "Skip the blank canvas",
        heading: "Don’t start from a blank canvas",
        blocks: [
          { p: "I rarely build every element by hand anymore. The Figma to Webflow plugin can bring over frames, styles and variables as a first draft, and AI tools like Claude or ChatGPT can work wonders with Webflow through its MCP server, setting up pages, classes and CMS fields." },
          { p: "That gives me a great head start on every project. These tools handle the repetitive work, then I review everything they produce, rename anything that doesn’t follow my css class naming system, fix what isn’t responsive and make sure everything works." },
        ],
      },
      {
        nav: "Style guide page",
        heading: "Set up a style guide page",
        blocks: [
          { p: "My first Webflow page is always a style guide with every heading, paragraph, button, color and spacing value from the design. It stays on the site as a reference, for me during the Figma to Webflow build and for anyone who updates the site later." },
          { p: "Colors, font sizes and spacing are set up as variables. When you want a new brand color next year, you change one variable instead of fifty elements." },
          fig(
            "variables",
            "Webflow Variables panel listing brand colors, a heading font and size values.",
            "Color, font and size variables in Webflow",
            900,
          ),
        ],
      },
      {
        nav: "Client-First classes",
        heading: "Name classes with Finsweet’s Client-First",
        blocks: [
          { p: "I follow Finsweet’s Client-First naming convention for CSS classes. A class like “section_home_hero” tells the next developer exactly what it does; “div-block-27” doesn’t." },
          { p: "With that system, I turn the Figma design into reusable styles and layouts in Webflow, so everything stays organized, consistent and easy to update as your website grows." },
        ],
      },
      {
        nav: "Reusable components",
        heading: "Build reusable components",
        blocks: [
          { p: "Repeated sections, like cards, CTAs and testimonials, become Webflow components. An editor can update a card’s title, image and link without touching its spacing, border or alignment, so the design stays consistent across the site." },
          { p: "Before handover, I make sure your team can add new content and check how it looks on mobile without needing a developer." },
          fig(
            "components",
            "Webflow Designer with a components list, a selected feature card and its editable properties.",
            "Reusable components in the Webflow Designer",
            940,
          ),
        ],
      },
      {
        nav: "Static pages or CMS",
        heading: "Choose between static pages and the CMS",
        blocks: [
          { p: "Anything that repeats or grows, like blog posts, projects or team members, goes into the CMS, so adding content takes minutes. I also build static page templates for pages you might duplicate later." },
          { p: "For a single landing page that doesn’t need collections, I keep it static with components. CMS site plans cost more than basic ones, so there’s no point paying for features you won’t use." },
        ],
      },
      {
        nav: "SEO and structure",
        heading: "Build structure search engines understand",
        blocks: [
          { p: "Every page gets a meta title, a meta description and schema where it fits. I use the right HTML for the content: a list of features is built as a list, the main menu sits in a nav element and each section has a clear heading." },
          { p: "That structure tells search engines what each part of the page is for, and it helps screen reader users move around the page too." },
          fig(
            "structure",
            "Webflow Navigator showing each layer’s HTML tag, with nav, h1, h2 and ul outlined on the page preview.",
            "How I structure Webflow pages for better accessibility and SEO.",
            940,
          ),
        ],
      },
      {
        nav: "Images and animation",
        heading: "Optimize images and keep animations user-friendly",
        blocks: [
          { p: "Icons and illustrations stay as SVG. Photos are exported from Figma at 1.5x or 2x as JPG or PNG, then compressed to WebP or AVIF, so they look crisp without slowing the page down." },
          fig(
            "image-formats",
            "Two asset settings panels for the same photo: 1.47 MB as JPG and 318.1 kB as AVIF, 78% smaller.",
            "The same 4000 × 2250 px image: 1.47 MB as JPG, 318.1 kB as AVIF.",
            860,
          ),
          { p: "I add animations that make the site feel alive, like gentle reveals and hover states, and turn them off for visitors who have reduced motion enabled in their system settings." },
        ],
      },
      {
        nav: "Test and hand over",
        heading: "Test on real devices, then hand it over",
        blocks: [
          { p: "Browser previews are useful, but I always test every site I build on a real phone. I also drag the browser window slowly between screen sizes, because that’s where a long button label or menu item starts crowding the elements around it." },
          { p: "Before handover, I record short videos showing your team how to edit text, swap images and add CMS items, so the site stays easy to update long after launch." },
        ],
      },
    ],
    related: ["wcag-accessibility-checklist", "ux-design-principles", "webflow-vs-wordpress"],
  },
  {
    slug: "is-webflow-good-for-seo",
    title: "Is Webflow good for SEO? What I set up on every site",
    seoTitle: "Is Webflow good for SEO? What I set up on every site",
    description:
      "Yes, Webflow is good for SEO. Here’s what it gives you out of the box, and the titles, headings, links, schema, sitemaps and redirects I set up on every site.",
    excerpt: "My setup for page titles, internal links, sitemaps and redirects before launch.",
    label: "SEO / Webflow",
    tags: ["SEO", "Webflow"],
    hero: "lilac",
    minutes: 3,
    published: "2026-09-03",
    quick:
      "Yes. Webflow produces clean code, fast hosting with SSL and editable SEO settings on every page. It won’t do your SEO for you, though. On every site, I set up page titles, meta descriptions, headings, internal links, schema, sitemaps and redirects before launch, then test them on real CMS pages.",
    sections: [
      {
        nav: "What Webflow includes",
        heading: "What Webflow gives you out of the box",
        blocks: [
          { p: "Webflow handles a lot of technical SEO by default: fast global hosting, free SSL, an automatic sitemap and clean HTML without plugin bloat. You don’t need to install anything to get started." },
          { p: "That’s a real advantage over platforms where SEO depends on a stack of plugins that all need updating. Fewer moving parts means fewer things breaking quietly." },
        ],
      },
      {
        nav: "Titles and descriptions",
        heading: "Page titles and meta descriptions",
        blocks: [
          { p: "Every static page gets a unique title of around 50–60 characters and a description that reads like a reason to click. I put the main keyword near the start, but I write for people first." },
          { p: "For CMS pages like blog posts, case studies, services, and events, I set up and connect the meta title, meta description, and Open Graph image fields, then check that everything works as expected." },
        ],
      },
      {
        nav: "Headings and links",
        heading: "Headings and internal links",
        blocks: [
          { p: "Each page has one H1 that matches what people searched for, followed by H2s that break the topic into clear steps. Search engines and screen readers both use this outline to understand the page." },
          { p: "I also link related pages with descriptive anchor text. For a page about Webflow pricing, I put the price range near the top, then link to it from the service page with “See Webflow pricing.” That gives readers an answer and a clear next step." },
        ],
      },
      {
        nav: "Schema and redirects",
        heading: "Schema, sitemaps and redirects",
        blocks: [
          { p: "Then I handle the technical layer most visitors never see. I add Article, Organization and FAQ schema where it describes what’s on the page, keep the sitemap limited to public pages and set up 301 redirects for any URL that changes, so old links still land somewhere useful." },
          { p: "I also set share images and titles, so links look good when people post them, and write alt text for meaningful images, so they’re accessible to screen readers and easier for search engines to understand." },
          fig(
            "page-code",
            "Webflow page settings for a Services page, with Service schema added as custom code inside the head tag.",
            "Example of page-specific Service schema in Webflow, helping search engines understand the service, provider, and area served.",
            940,
          ),
        ],
      },
      {
        nav: "What it won’t do",
        heading: "What Webflow won’t do for you",
        blocks: [
          { p: "No platform can write useful content or earn links for you. Webflow gives you a strong foundation; results come from answering real questions better than anyone else." },
          { p: "That’s why I pair every launch with Google Search Console, so we can see which pages get found, which searches bring visitors and what to improve next." },
        ],
      },
    ],
    related: ["webflow-redesign-seo", "wcag-accessibility-checklist", "figma-to-webflow"],
  },
  {
    slug: "wcag-accessibility-checklist",
    title: "My WCAG 2.2 accessibility checklist for Webflow sites",
    seoTitle: "WCAG 2.2 accessibility checklist for Webflow sites",
    description:
      "How I test Webflow sites against WCAG 2.2 AA: color contrast, keyboard navigation, target size, form labels, structure, motion and screen readers.",
    excerpt: "How I test keyboard navigation, contrast, focus and form labels in Webflow.",
    label: "Accessibility / Webflow",
    tags: ["Accessibility", "Webflow"],
    hero: "yellow",
    minutes: 3,
    published: "2026-07-14",
    quick:
      "This is my practical checklist for testing Webflow sites against WCAG 2.2 AA, not a formal conformance audit. I check color contrast, keyboard navigation, pop-ups, target size, form labels, headings, alt text and motion. Automated tools come first, then I test by hand with a keyboard and a screen reader.",
    sections: [
      {
        nav: "Color and contrast",
        heading: "Start with color and contrast",
        blocks: [
          { p: "Body text needs a contrast ratio of at least 4.5:1 against its background, and large text needs 3:1. I check every text color in the style guide before building, so problems don’t spread across the site." },
          { p: "I also make sure color isn’t the only signal. An error message needs words, not just a red border, so people with color blindness know what went wrong." },
        ],
      },
      {
        nav: "Keyboard navigation",
        heading: "Unplug the mouse",
        blocks: [
          { p: "I tab through every page using only the keyboard. Each link, button and form field should show a visible focus ring, in a logical order, and focused items shouldn’t hide behind sticky headers." },
          { p: "Pop-ups get their own test. When I open a booking window, focus should move inside it, Tab should stay inside it and Escape should close it and return me to the button that opened it. Then I repeat the test with the cookie banner showing." },
        ],
      },
      {
        nav: "Target size",
        heading: "Make targets easy to tap",
        blocks: [
          { p: "WCAG 2.2 AA asks for clickable areas of at least 24 × 24 CSS pixels, with a few exceptions. I check the clickable area, not just the icon. A tiny arrow is fine if the whole card is the link." },
          { p: "If only the arrow responds, I make its tap area bigger. I’d rather give a thumb room to miss than design around the smallest exception." },
        ],
      },
      {
        nav: "Forms and labels",
        heading: "Label every form field",
        blocks: [
          { p: "Placeholders disappear as soon as someone starts typing, so every field gets a real, visible label. Error messages explain how to fix the problem, not just that something failed." },
          { p: "WCAG 2.2 adds that people shouldn’t have to re-enter information they’ve already given, and that login steps shouldn’t rely on memory puzzles." },
        ],
      },
      {
        nav: "Structure and motion",
        heading: "Check structure, images and motion",
        blocks: [
          { p: "Next, I check that headings describe their sections and follow a logical order, read every image description and make sure each link makes sense on its own. “Read more” by itself isn’t enough." },
          { p: "Finally, I turn on reduced motion to check that animations pause or simplify, then zoom to 200% and 400% to make sure nothing is cut off or overlaps." },
        ],
      },
      {
        nav: "Beyond automated tools",
        heading: "Automated tools are only the start",
        blocks: [
          { p: "Tools like axe and Lighthouse catch missing labels and low contrast fast, but they can’t tell whether alt text makes sense or a menu is confusing. I always finish with a screen reader: VoiceOver on Mac and iPhone, NVDA on Windows." },
          { p: "Every fix gets logged, and you get a short report of what was tested. Your legal team should still confirm which ADA requirements apply to you." },
        ],
      },
    ],
    related: ["ux-design-principles", "figma-to-webflow", "is-webflow-good-for-seo"],
  },
  {
    slug: "webflow-vs-wordpress",
    title: "Webflow vs. WordPress for small businesses: Which would I choose?",
    seoTitle: "Webflow vs. WordPress for small businesses: which I’d choose",
    description:
      "An honest Webflow vs. WordPress comparison for small businesses: upfront and ongoing costs, editing, security, SEO, AI tools, leaving a platform and when WordPress wins.",
    excerpt: "Compare editing, hosting costs and ongoing maintenance before you pick a platform.",
    label: "Webflow / WordPress",
    tags: ["Webflow", "WordPress"],
    hero: "lilac",
    minutes: 4,
    published: "2026-05-20",
    quick:
      "WordPress usually costs less to start. For most small businesses that want a secure, fast, SEO-friendly site their team can edit easily, I’d still choose Webflow: hosting and updates are included, the editor is easier to use and you’re not paying for a stack of plugins every year.",
    sections: [
      {
        nav: "The short answer",
        heading: "The short answer",
        blocks: [
          { p: "I’ve built on both platforms, and neither is right for everyone. The better question is what your team will do with the site after launch: who edits it, how often, and what it needs to connect to." },
          { p: "If your site is mostly pages, a blog and lead forms, Webflow usually saves time and stress over the years. If it’s a complex app or a large store, WordPress gives you more room." },
        ],
      },
      {
        nav: "Upfront cost",
        heading: "WordPress usually costs less to start",
        blocks: [
          { p: "WordPress itself is free, and basic hosting can cost a few dollars a month. For a tight launch budget, that’s hard to beat." },
          { p: "The catch comes later. Premium themes, page builders, security, backup and form plugins often add yearly fees, and together they can cost more than a Webflow site plan, which already includes hosting and SSL." },
        ],
      },
      {
        nav: "Editing and design",
        heading: "Editing and design freedom",
        blocks: [
          { p: "Webflow’s interface is the main reason I prefer it. Your team edits text and images right on the page, without touching the layout, so nobody breaks the design while fixing a typo." },
          { p: "Designers get full control over layout and animation without being boxed in by a theme. Webflow acquired GSAP in 2024 and made it free in 2025, so I can add smooth, performance-friendly animations without extra licenses." },
        ],
      },
      {
        nav: "Security and SEO",
        heading: "Security, SEO and maintenance",
        blocks: [
          { p: "Webflow handles hosting, SSL and platform updates for you, and its clean code and built-in SEO settings give every page a strong foundation. With WordPress, security depends on your host and on keeping every plugin up to date. Here’s how they usually compare:" },
          {
            table: [
              ["Topic", "Webflow", "WordPress"],
              ["Hosting", "Included in the site plan", "Bought separately or managed"],
              ["Updates", "Handled by Webflow", "Core, themes and plugins"],
              ["Security", "Managed, with free SSL", "Depends on host and plugins"],
              ["Plugins", "Fewer, curated apps", "Thousands, many paid yearly"],
              ["Ongoing help", "Depends on integrations and how often the site changes", "Regular updates and backups"],
            ],
          },
        ],
      },
      {
        nav: "AI tools",
        heading: "Working with AI tools",
        blocks: [
          { p: "Webflow has an official MCP server, so AI assistants like Claude and ChatGPT can read and update your pages, CMS and styles with your permission. Routine updates and content changes get much faster." },
          { p: "WordPress has AI plugins too, but results depend on which ones you install and how well they work together." },
        ],
      },
      {
        nav: "Compare two quotes",
        heading: "How to compare two real quotes",
        blocks: [
          { p: "First-year totals can be misleading, because one quote might include hosting and support while another covers only the build." },
          { p: "Ask each developer for the build fee, a year of hosting or site plan fees, renewals, paid tools and the edits you expect to outsource. Then work out year two separately. That’s when a cheap start or a bundled first year shows its real cost." },
        ],
      },
      {
        nav: "If you want to leave",
        heading: "What if you want to leave a platform?",
        blocks: [
          { p: "Ask both developers what you’d take with you if you switched platforms. Webflow’s code export gives you the HTML, CSS and images, but not a working CMS, forms or site search." },
          { p: "On WordPress, check who controls the hosting account and whether the site relies on paid plugins or a page builder. A content export alone isn’t a full backup." },
        ],
      },
      {
        nav: "When WordPress wins",
        heading: "When I’d still choose WordPress",
        blocks: [
          { p: "If you need a membership site with complex rules, a store with thousands of products or a very specific plugin, WordPress may be the better fit. Managed WordPress hosting can take care of updates and backups if you don’t want to." },
          { p: "I’d also lean toward WordPress if your team already knows it well." },
        ],
      },
      {
        nav: "My recommendation",
        heading: "My recommendation",
        blocks: [
          { p: "For service businesses, startups and agencies that want a site that looks sharp, loads fast and stays easy to update, I recommend Webflow. You pay a predictable plan instead of patching plugins every month." },
          { p: "Not sure which fits your project? Tell me what you need the site to do, and I’ll give you an honest answer, even if it’s WordPress." },
        ],
      },
    ],
    related: ["is-webflow-good-for-seo", "figma-to-webflow", "webflow-redesign-seo"],
  },
  {
    slug: "webflow-redesign-seo",
    title: "How to protect your search traffic during a Webflow redesign",
    seoTitle: "How to protect search traffic during a Webflow redesign",
    description:
      "How I keep rankings and traffic through a Webflow redesign: benchmark first, keep URLs, 301 redirects, headings and keywords, launch-day checks and indexing.",
    excerpt:
      "Map old URLs, test redirects and monitor search traffic after the new site goes live.",
    label: "SEO / Redesign",
    tags: ["SEO", "Redesign"],
    hero: "yellow",
    minutes: 3,
    published: "2026-03-26",
    quick:
      "Keep your existing URLs wherever you can, and set up 301 redirects only for pages that really change. Keep the keywords each page ranks for in its title and headings, test every redirect on launch day, then watch Google Search Console’s indexing report and compare traffic to your benchmark on a set review date.",
    sections: [
      {
        nav: "Benchmark first",
        heading: "Know what you’re protecting",
        blocks: [
          { p: "Before I change anything, I export the pages that bring in traffic from Google Search Console and Google Analytics. That list becomes the checklist for the whole project." },
          { p: "It often surprises clients. An old blog post might bring in more visitors than the homepage, and losing it would hurt." },
        ],
      },
      {
        nav: "Keep your URLs",
        heading: "Keep the URLs you already have",
        blocks: [
          { p: "The safest redirect is the one you don’t need. If your old site had a /projects page, the new one should use /projects too, not /work, even if the new menu says “Work.”" },
          { p: "I only change a URL when there’s a real reason, like a confusing name or two pages being merged into one." },
        ],
      },
      {
        nav: "Redirect what changes",
        heading: "Redirect only what changes",
        blocks: [
          { p: "Every URL that changes gets a 301 redirect to its closest replacement, so visitors and search engines end up in the right place. Here’s how I decide:" },
          {
            table: [
              ["Old page", "Action", "Why"],
              ["Same URL on new site", "Keep the URL", "Nothing to redirect."],
              ["Page renamed or moved", "301 to the new URL", "Sends visitors and search engines to the new page."],
              ["Pages merged", "301 to the merged page", "Keeps both audiences in one place."],
              ["Removed, with a replacement", "301 to the replacement", "Avoids a dead end."],
              ["Removed, no replacement", "Return a 404 or 410", "Tells Google the page is gone."],
            ],
          },
        ],
      },
      {
        nav: "Headings and keywords",
        heading: "Keep a clear heading structure",
        blocks: [
          { p: "Before writing new copy, I check which searches each important page ranks for. Those keywords stay in the page title, the H1 and the main headings, so the new design still clearly answers the same questions." },
          { p: "I also carry over meta descriptions, alt text and schema, so nothing important is lost in the move." },
        ],
      },
      {
        nav: "Launch day checks",
        heading: "Launch day checks",
        blocks: [
          { p: "On launch day, I test the redirect list in bulk, submit the new sitemap in Search Console and check that the staging site isn’t indexed by accident." },
          { p: "Then I click through the top pages from Google search results myself, to make sure visitors land exactly where they should." },
        ],
      },
      {
        nav: "Watch indexing",
        heading: "Watch indexing in Search Console",
        blocks: [
          { p: "After launch, I check the Pages report in Google Search Console to see which pages are indexed and which aren’t. If a page should be indexed but isn’t, I look for the reason, like a redirect loop, a noindex tag or the wrong canonical." },
          { p: "Then I give Google a few days to crawl the new pages before requesting indexing again. Asking too early rarely speeds things up." },
        ],
      },
      {
        nav: "If traffic drops",
        heading: "If traffic drops, here’s where I look",
        blocks: [
          { p: "I set a review date, usually four to six weeks after launch, and compare clicks, impressions and top landing pages to the benchmark." },
          { p: "If Search Console clicks are steady but GA4 sessions drop, I check tracking and consent settings before touching the content. If search clicks fell too, I compare the old and new URLs, follow the redirects and check each new page’s indexing." },
        ],
      },
    ],
    related: ["is-webflow-good-for-seo", "webflow-vs-wordpress", "figma-to-webflow"],
  },
  {
    slug: "ux-design-principles",
    title: "Design principles I use to make the next step obvious",
    seoTitle: "UX design principles I use to make the next step obvious",
    description:
      "The UX design principles I use on every site: one goal per page, gestalt principles, spacing, type hierarchy, color with intention and testing with real tasks.",
    excerpt: "How spacing, type and color help visitors find their next step on a page.",
    label: "UI design / UX design",
    tags: ["UI design", "UX design"],
    hero: "lilac",
    minutes: 3,
    published: "2026-01-12",
    quick:
      "Every page should help a visitor take one clear next step. I use gestalt principles to group and highlight content, a type scale to show what to read first, color to point to actions, and real tasks to test whether people find their way.",
    sections: [
      {
        nav: "One goal per page",
        heading: "Give every page one main job",
        blocks: [
          { p: "Before designing a page, I write down the one thing a visitor should do next: book a call, read a case study or send a message. Everything on the page should support that." },
          { p: "When a page tries to do five things, visitors usually do none of them." },
        ],
      },
      {
        nav: "Gestalt principles",
        heading: "How people see a page: gestalt principles",
        blocks: [
          { p: "Gestalt principles describe how our brains group what we see. These are the ones I use most:" },
          { p: "•   Proximity: things close together feel related, so a heading sits close to its paragraph and far from the next section." },
          { p: "•   Similarity: things that look alike feel alike. Every button looks like a button, and every card shares one style." },
          { p: "•   Figure and ground: the main action stands out from its background, like a bright button on a calm section." },
          { p: "•   Prägnanz: people see the simplest shape first, so I keep layouts simple and balanced." },
          { p: "•   Common fate: elements that move together feel connected, so a card’s image and text animate as one." },
        ],
      },
      {
        nav: "Spacing groups content",
        heading: "Use spacing to group content",
        blocks: [
          { p: "I stick to a spacing scale, like 8, 16, 24, 48 and 120 pixels, so layouts feel calm and consistent from page to page. Visitors understand the structure before they read a single word." },
        ],
      },
      {
        nav: "Type shows the order",
        heading: "Let type show the reading order",
        blocks: [
          { p: "A clear type scale tells visitors what to read first. Big, bold headings for the main point, readable body text at 18 to 22 pixels and short line lengths for comfortable reading." },
          { p: "I rarely use more than two typefaces. Hierarchy comes from size and weight, not from adding more fonts." },
        ],
      },
      {
        nav: "Color points the way",
        heading: "Use color with intention",
        blocks: [
          { p: "I give the main button one strong, consistent color, so visitors spot the next step right away. Links are underlined with a clear hover state, and soft background tones show where one topic ends and the next begins." },
          { p: "Text meets at least 4.5:1 contrast against its background, and errors always pair color with a clear message, so color is never the only signal." },
        ],
      },
      {
        nav: "A real example",
        heading: "A real example: my country cards",
        blocks: [
          { p: "On my portfolio, each country card has a landmark illustration, so visitors can spot their market at a glance. The illustrations change, but the country name and card style stay the same." },
          { p: "My test: cover the illustrations. Can someone still find Canada? If yes, the artwork adds personality without carrying the meaning alone." },
        ],
      },
      {
        nav: "Test with tasks",
        heading: "Test with tasks, not opinions",
        blocks: [
          { p: "Instead of asking “Do you like it?”, I give someone a task: “You’re in Germany and want to work with me. Where would you go?” Then I watch their first click and listen for hesitation." },
          { p: "If they find the right card but expect the wrong thing, the layout is working. The wording is what needs fixing." },
        ],
      },
    ],
    related: ["wcag-accessibility-checklist", "figma-to-webflow", "webflow-vs-wordpress"],
  },
];

/** Shown large at the top of /blog/. Change the slug to feature another article. */
export const featuredSlug = "webflow-launch-checklist";
/** Every other article, newest first. */
export const gridPosts = posts
  .filter((p) => p.slug !== featuredSlug)
  .sort((a, b) => b.published.localeCompare(a.published));

/** "2026-12-23" as "Dec 23, 2026". */
export const formatDate = (day: string) =>
  new Date(day + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

export const bySlug = (slug: string) => {
  const post = posts.find((p) => p.slug === slug);
  if (!post) throw new Error(`Unknown post ${slug}`);
  return post;
};
