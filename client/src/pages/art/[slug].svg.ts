import type { APIRoute } from 'astro'
import { illustration } from '../../scripts/case-geometry'

// Render the project diagrams once at build time, without running a separate
// WebGL or canvas scene in each card on the work page.
export function getStaticPaths() {
  return ['speech-evaluation', 'parking-lot'].map((slug) => ({
    params: { slug },
  }))
}

export const GET: APIRoute = ({ params }) => {
  const slug = params.slug!
  const speech = slug === 'speech-evaluation'
  const colors = { accent: '#ffbd65', metal: '#a5b4c1', ink: '#fff6df' }
  const lines: string[] = []
  illustration(slug, true)(0.35, 0, 0, 0, (points, tone, energy) => {
    const path = points
      .map(([x, y]) => Math.round(x) + ',' + Math.round(y))
      .join(' ')
    lines.push(
      `<polyline points="${path}" stroke="${colors[tone]}" opacity="${Math.min(1, energy * 1.35).toFixed(2)}"/>`,
    )
  })
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-600 -400 1200 800">
    <defs>
      <radialGradient id="studio"><stop stop-color="#27282b"/><stop offset="1" stop-color="#101113"/></radialGradient>
      <radialGradient id="shadow"><stop stop-opacity=".85"/><stop offset="1" stop-opacity="0"/></radialGradient>
      <filter id="glow"><feGaussianBlur stdDeviation="6"/></filter>
      <g id="drawing" fill="none" stroke-width="${speech ? 2.6 : 2.2}" stroke-linejoin="round">${lines.join('')}</g>
    </defs>
    <path fill="url(#studio)" d="M-600 -400H600V400H-600Z"/>
    <ellipse cy="${speech ? 230 : 186}" rx="476" ry="${speech ? 46 : 173}" fill="url(#shadow)"/>
    <g transform="translate(0 ${speech ? 0 : -35})">
      <use href="#drawing" filter="url(#glow)" opacity=".64"/>
      <use href="#drawing"/>
    </g>
  </svg>`
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } })
}
