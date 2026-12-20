# Portfolio development

Work on `Strezing`. Use Node.js 24 and npm.

    git clone --branch Strezing https://github.com/sarojbc71/sarojbc.git
    cd sarojbc
    npm install
    npm run dev

Open http://localhost:4321/ and /projects/. The initial routes contain starter content for design implementation.

## Project structure

- src/pages defines routes.
- src/layouts holds shared page markup and metadata.
- src/components holds reusable Astro components.
- src/styles/global.css contains the portfolio palette, type and layout defaults.

## Verification

Run npm run check, npm run build and npm run preview before review. Commit package-lock.json after the first local install. With a lockfile present, use npm ci for clean installs.

GitHub Actions checks pushes to Strezing and pull requests to main. The workflow builds static HTML and verifies both routes. It does not deploy the site.
