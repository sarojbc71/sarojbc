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

GitHub Actions checks pushes to staging_gpt and pull requests to main. The workflow builds static HTML and verifies all three routes. Hostinger handles publication independently of these checks.

## Hostinger

The live target is sarojbc.com, branch staging_gpt, source folder dist. The hosting panel publishes files directly. Run npm ci, npm run check, npm run build and npx playwright test before pushing. Include the refreshed dist directory in the same commit as the source. Never publish the repository root.
