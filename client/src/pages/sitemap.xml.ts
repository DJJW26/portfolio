import type { APIRoute } from 'astro'
import { local, publishedProjects } from '../lib/site'

export const GET: APIRoute = async ({ site }) => {
  const projects = await publishedProjects()
  const routes = ['', 'work/', 'work/robotics/', 'work/mirai/', 'playground/', 'outside-work/', ...projects.map(({ id }) => 'work/' + id + '/')]
  const urls = routes.map(path => '<url><loc>' + new URL(local(path), site) + '</loc></url>').join('')
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls + '</urlset>', {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  })
}
