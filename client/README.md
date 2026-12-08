# Mercury portfolio

The Astro build generates the public site for GitHub Pages at `/portfolio/`. Use Node 24 and run these commands from this directory:

```sh
npm ci
npm run dev
npm run check
npm run build
node scripts/check-dist.mjs
npm run preview
```

Open the URL printed by Astro, including the `/portfolio/` path. The production build is in `dist/`. GitHub Actions checks pull requests and deploys production from `main`.

## Add a project

1. Add a Markdown file under `src/content/projects/`. Its filename becomes its URL slug.
2. Set the fields required in `src/content.config.ts`. Use a distinct order value. Add the project to the homepage by setting `featured: true`. The homepage uses the first three featured entries in order.
3. Add optional artwork to `public/art/` as a compressed landscape WebP. Give any meaningful diagrams or results a text description in the case study body. The card art is decorative.
4. Run the production checks above and open the new project by its direct URL.

The shared header, footer, and page styles live in `src/layouts/Site.astro` and `src/styles/site.css`. The hero’s small controller imports its Three.js renderer only when the desktop scene is eligible. Add `data-mercury-still` to the hero artwork wrapper in `src/pages/index.astro` to ship the same design with its poster and CSS motion. The global Motion control and system preference also support a still experience.
