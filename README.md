# Organic Portfolio

Divij Jhunjhunwala’s interactive portfolio. One field of particles travels through eight shapes as you scroll. You can scatter it, pull it apart, or make a formation of your own.

[Open the portfolio](https://djjw26.github.io/portfolio/) · [Playground](https://djjw26.github.io/portfolio/playground/) · [All projects](https://djjw26.github.io/portfolio/work/) · [Build and development notes](client/README.md)

## Outside work

[Play guitar](https://djjw26.github.io/portfolio/outside-work/#guitar) or [play piano](https://djjw26.github.io/portfolio/outside-work/#keyboard). Sound starts with your first note. The browser synthesizes both instruments locally in equal temperament with A4 at 440 Hz.

- **Guitar** — Choose Open, C, G, D, Am or Em. Pluck a string, sweep across the strings, press 1–6 or select Strum down or Strum up. With Open selected, an upstroke starts on the bottom E4 string. An × marks a muted string.
- **Piano** — Use A S D F G H J K for white keys and W E T Y U for black keys. Play several notes together, slide across the keys, change octaves from C2 through C7, or turn on Sustain.
- Both volume sliders control the same output. Press Escape or Stop to silence both instruments.

### [Lawn tennis](https://djjw26.github.io/portfolio/outside-work/#tennis)

Play singles against the computer on a grass court. Tap the court or choose Serve. Move the mint racket with your mouse, a drag or the left and right arrows. Returns are automatic. Catch the ball near the edge of your racket to aim wide. Space serves or pauses while the court is focused. You serve every point in this arcade version. Win four points with a two-point lead.

### [Roller skating](https://djjw26.github.io/portfolio/outside-work/#skating)

Skate 300 metres through the city. Tap the track or press Space to jump cones and collect stars. You have three lives. Press P to pause or resume.

### [3D cube](https://djjw26.github.io/portfolio/outside-work/#cube)

Drag to inspect the cube, or focus it and use the arrow keys. Select **Turn layers** to swipe a row or column. The center letters identify the faces as the view rotates.

- **L R U D F B** turn the left, right, up, down, front and back faces. **M E S** turn the middle, equator and standing slices like L, D and F respectively.
- **Shift + L** turns L′. Shift reverses any move, and the lower row of buttons does the same on touchscreens. Repeat a move for a half turn.
- **Scramble** generates 20 turns and arms the timer. Looking around takes no time. The first puzzle move starts the clock and a hand solve stops it. Expand **Scramble sequence** to see the moves.
- **Solve** reverses the recorded moves without counting a timed finish. Start, Pause, Resume and Reset timer give you manual control. Reset timer also cancels automatic timing.

## Easter eggs

<details>
<summary>Reveal the hidden gestures and keyboard code</summary>

**Supernova** — Wait for any of the eight homepage shapes to settle. Press and hold it for **three seconds** without moving. The particles collapse inward, burst across the screen and reassemble. Moving too far starts a drag or scroll instead.

**Secret colors** — Close any dialog, click outside text fields and type **DIVIJ**. Uppercase and lowercase both work. Leave less than 1.4 seconds between letters. The background turns deep violet, the highlights turn amber and pink, and glow jumps to 126%. Save your current colors first if you want to return to them. Color studio → Reset restores Orbit.

**Scatter the 404** — Visit the [missing-page screen](https://djjw26.github.io/portfolio/404.html) and click or tap the digits. The dots fly away from the impact and settle back into place. You can also focus the digits and press Enter or Space.

</details>

## Playing with the homepage

Try tapping the first shape twice before it comes back together. The second hit launches particles from wherever they are in flight.

| Action | What happens |
| --- | --- |
| Click or tap a settled shape | A shock wave starts where you hit it. The fragments drift, then accelerate back into place. |
| Drag with a mouse | Strands stretch toward the pointer. Pull farther to break them loose, then release. A quick flick carries some momentum. |
| Tab to **Scatter particles** and press Enter or Space | A centered burst works without a pointer. |
| Scroll down, stop halfway, then scroll up | The shape follows scroll position in both directions. On phones it splits into seven groups along the edges, leaving the middle clear for reading. |
| Move the pointer near the artwork | The field reacts to the pointer and the lettering. Light follows the shape and briefly flares on impact. |
| Move the mouse to the top edge on desktop | The navigation peeks out before you start scrolling. The floating bar tracks the active section and reading progress. |
| Hover over the email address, then copy it | The closing star field gathers around the address. Copying sends a ripple through it. |

The eight forms are the opening sculpture, test grid, webhook network, compute racks, parking lot, virtual fitting model, humanoid robot and wave. The wave dissolves into stars at Contact. Watch the browser tab for a smaller animated version of the opening shape.

On a phone, swipe to scroll and tap to scatter. The floating navigation and color wheel have 36px visible surfaces with 44px-tall touch areas. If the artwork stays still, check **Motion** in the footer and your device’s reduced-motion preference. The homepage uses still images when WebGL 2 or animation is unavailable.

## Project demos

Use the play links in [Selected work](https://djjw26.github.io/portfolio/#projects) to jump straight to a demo, or open a title in [Work](https://djjw26.github.io/portfolio/work/) and choose **Try the demo**. Browsers with cross-document view transitions carry the selected artwork and title into the project and back. Move the pointer over a project illustration or tap it to see its response. Each project has a default color pair, and custom colors carry through.

| Project | Illustration | Try it |
| --- | --- | --- |
| [flakefinder](https://djjw26.github.io/portfolio/work/flakefinder/) | A crystal lifts off a grid | Retry the failing tests. Watch one recover while the other keeps failing. |
| [hookline](https://djjw26.github.io/portfolio/work/hookline/) | A pulse travels around a replay arrow | Edit a greeting and replay the webhook. A simulated receiver echoes the change locally. |
| [Energy-Aware VM Placement](https://djjw26.github.io/portfolio/work/cloudsim/) | Floating server racks | Compare energy, migrations and SLA violations across four recorded placement policies. |
| [Speech Evaluation](https://djjw26.github.io/portfolio/work/speech-evaluation/) | A responsive waveform | Explore how the app examines sentiment, pitch and facial expression. |
| [Park Smart](https://djjw26.github.io/portfolio/work/parking-lot/) | Parking bays on the homepage and an isometric city in the case study | Choose a time and space, recover a lost confirmation and check a vehicle in and out. The simulation uses sample data. |

## Playground

Open [Playground](https://djjw26.github.io/portfolio/playground/) from the landing page or footer. Try **Text → Explode → Rebuild** to see your own letters come back together.

- **Formations** — Cycle through Organic, Trefoil, Aperture, Spiral and Wave. Switching formations clears the custom shape.
- **Pull** — Drag particles with a mouse or several fingers at once.
- **Black hole** — Tap the canvas to place up to three black holes. Particles spiral inward and reappear at the source. Drag a hole to move it or tap it again to remove it. You can arrange holes while paused, then press Play.
- **Draw** — Sketch a new shape directly on the field. Focus the canvas and use the arrow keys to move the cursor. Press or hold Space to use the selected tool.
- **Text** — Enter up to 16 characters to form letters from particles.
- **Image** — Choose a PNG, JPEG or WebP up to 16 MB. Sampling runs in the browser. High-contrast silhouettes work well.
- **Explode and Rebuild** — Scatter the field, then clear the wells and bring the current shape back. This keeps text, images and sketches.
- **Time and physics** — Pause or play, set speed from 25% to 200%, reverse the motion, or adjust gravity, density and lighting. Reverse changes the direction of motion. It does not undo edits.
- **Copy link** — Share the formation, colors, wells and motion settings. Custom shapes travel as sampled points in the URL fragment. Anyone with the link can see the pattern. The original image stays on your device. The link recreates the formation without recording every gesture.
- **Wallpaper** — Adjust the crop with Scale and download a PNG for a phone (1080 × 1920), desktop (2560 × 1440) or square (1600 × 1600).

## Color studio

Open the color wheel in the bottom-right corner of the portfolio or the top-right corner of Playground. Change the background, text, accent and light using hue sliders, color pickers or hex values. Adjust glow and particle density, toggle Auto contrast, or shuffle the palette.

The 12 presets are Orbit, Neon, Laser, Acid, Ember, Neom, Supernova, Glacier, Radioactive, Obsidian, Solaris and Porcelain. The Supernova color preset is separate from the hidden gesture.

**Save** stores a favorite in this browser. **Remove** deletes that favorite. **Copy link** shares the colors, glow, density and contrast setting. Rendering quality stays local. **Auto** adapts to frame timing, **Performance** reduces rendering work and **Ultra** favors detail.

## Navigation and résumé

Keep future résumé updates in [Jake’s Résumé format](https://www.overleaf.com/latex/templates/jakes-resume/syzfjbzwjncs). Edit [the LaTeX source](Divij-Jhunjhunwala-Resume.tex), compile with pdfLaTeX and sync the PDF at the repository root and in `client/public/` before building. Keep the Word copy and website preview in sync.

- Use **Ctrl+K** or **⌘K**, or select the search icon. Search for a project, section or action. Use ↑ and ↓ to move, Enter to choose and Esc to close.
- In [Experience](https://djjw26.github.io/portfolio/#experience), hover over or focus the roles to watch the fitting scan and robot movement change. **View résumé** opens a reading view. **Download PDF** saves the [original résumé](https://djjw26.github.io/portfolio/Divij-Jhunjhunwala-Resume.pdf).
- In [About](https://djjw26.github.io/portfolio/#about), expand the five milestones to read about school, engineering, robotics, the internship and independent projects. The small illustrations assemble as they enter view.
- [Contact](https://djjw26.github.io/portfolio/#contact) includes email, a copy button, GitHub, LinkedIn, local time in Chennai, motion controls and a shortcut back to the top.
