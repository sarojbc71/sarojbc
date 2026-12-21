# Portfolio development

Work on `staging_gpt`. Use Node.js 24 and npm.

    git clone --branch staging_gpt https://github.com/sarojbc71/sarojbc.git
    cd sarojbc
    npm ci
    npm run dev

Open http://localhost:4321/ and /projects/. The homepage, About and Projects routes share layout and card components.

## Project structure

- src/pages defines routes.
- src/layouts holds shared page markup and metadata.
- src/components holds reusable Astro components.
- src/styles/global.css contains the portfolio palette, type and layout defaults.

## Verification

Run npm run check, npm run build and npm run preview before review.

GitHub Actions checks pushes to staging_gpt and pull requests to staging_gpt. The workflow builds static HTML and verifies all three routes. Hostinger handles publication independently of these checks.

## Hostinger

Hostinger automatically deploys the root of main to public_html at sarojbc.com. Keep the Astro source on staging_gpt. Never merge the source tree into main, which contains compiled files only.

Build with Node 24 and npm ci. Run npm run check, npm run build and npx playwright test. Commit the refreshed dist directory alongside the source. Wait for the matching GitHub Actions run and review before publishing.

For an approved release, publish the contents of the tested staging_gpt commit's dist tree at the root of main. Preserve README.md and any host-specific files. Use a normal fast-forward push based on the latest main commit. Verify the live pages, redirects, sitemap and assets. To roll back, revert the release commit on main.
