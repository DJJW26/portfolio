# Organic Portfolio · Divij Jhunjhunwala

[Features, shortcuts and Easter eggs](../README.md)

The Astro build generates the public site for GitHub Pages at `/portfolio/`. Use Node 24 and run these commands from this directory:

```sh
npm ci
npm run dev
npm run check
npm run build
node scripts/check-dist.mjs
npm run preview
npm run docs
```

Open the URL printed by Astro, including the `/portfolio/` path. The production build is in `dist/`. GitHub Pages serves `docs/` on `organic-v8`. To publish, run `npm run docs`, then commit the source and `docs/` together. It type checks, builds, verifies the output and replaces `docs/`, so files from older builds never pile up. The **Check site** workflow repeats those checks on every push. It doesn’t deploy anything.

## Add a project

1. Add a Markdown file under `src/content/projects/`. Its filename becomes its URL slug.
2. Set the fields required in `src/content.config.ts`. Use a distinct order value. Add the project to the homepage by setting `featured: true`. The homepage uses the first three featured entries in order.
3. Add optional artwork to `public/art/` as a compressed landscape WebP. Give any meaningful diagrams or results a text description in the case study body. The card art is decorative.
4. Run the production checks above and open the new project by its direct URL.

The shared header, footer, and page styles live in `src/layouts/Site.astro` and `src/styles/site.css`.

## Interactive illustrations

One WebGL 2 canvas follows eight artwork slots in document order. The hero and wave live in `src/scripts/forms.ts`. The four featured projects use `project-forms.ts` in display order. The Mirai fitting model and Genesis humanoid use `experience-forms.ts`. The Playground keeps its own aperture. Scroll in either direction to reverse the transitions.

The renderer in `src/scripts/scene.ts` draws 160 strands of 112 points, with separate light, filament, point and crystal passes. The stills disappear as soon as the live canvas takes over, leaving the next destination empty. On narrow screens the strands separate into seven clusters that travel along both edges and reform in the next section. The shader compiles in the background where the browser supports it, so the page stays responsive while it loads. The renderer prepares subsequent shapes in batches, caps pixel resolution and slows down during idle time. After About, the wave separates into a star field rendered in one sparse pass at Contact. The seven transitions are in `src/scripts/choreography.ts`, with project motion in `work-motion.ts` and role motion in `experience-forms.ts`. A static image for each section keeps the page usable with JavaScript off, unsupported WebGL, reduced motion or Motion Off.

Click or tap a settled form to scatter it from the point of impact. Hit the airborne particles again to send out another shock from their current positions. The renderer captures those positions on the GPU only on repeat hits and reuses two buffers for the entire sequence. On desktop, drag to stretch it. Pull farther to break it apart, then release to let it reassemble. With the artwork button focused, Enter or Space triggers a centered burst. Touch swipes scroll the page. The control disappears during scroll transitions and when animation is disabled.

`src/scripts/interaction.ts` handles pointer capture, the distance needed to detach strands, and the return timing. The vertex shader applies the displacement to the existing particles. It keeps each crystal intact by adding its corners after moving its center.

## Navigation and demos

Press Ctrl+K or Command+K for page search and quick actions. The navigation dock moves to the bottom on phones. The phone hero includes a direct Playground link.

Case studies include interactive examples in `src/components/CaseDemo.astro`. These run locally, including the simulated webhook receiver. The separate `/portfolio/playground/` page loads its own particle controls and drawing surface. The main portfolio never needs to load the Playground renderer.

## Colors

The bottom-right wheel opens the color studio. Choose a preset, enter hex values, use the color pickers or adjust hue and glow. Save a look locally, shuffle colors or copy a theme URL to share the current colors, glow, density and contrast setting. Rendering quality stays on the device. Auto adjusts resolution and sample count with sustained frame timing. Performance and Ultra use fixed settings. Reset restores Orbit. To change the defaults, update Orbit in `src/components/Palette.astro`, the theme color in `src/layouts/Site.astro` and the matching custom properties in `src/styles/site.css`. The original storage keys are retained to preserve preferences.

## Browser checks

The `.mjs` checks use the Playwright development dependency. Run `npx playwright install chromium` once. For the Python checks, install Python Playwright and its Chromium browser, then run the following against the URL printed by Astro preview. These checks use a headless browser with software WebGL and do not measure performance on phone hardware.

```sh
python scripts/browser-qa.py --url http://localhost:4321/portfolio/ --key-step
python scripts/interaction-qa.py --url http://localhost:4321/portfolio/
```
