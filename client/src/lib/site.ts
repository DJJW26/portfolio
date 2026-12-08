import { getCollection } from 'astro:content'

export const email = 'divijjjw@gmail.com'
export const github = 'https://github.com/DJJW26'
export const linkedin = 'https://www.linkedin.com/in/divij-jhunjhunwala-418b3027a/'
export const name = 'Divij Jhunjhunwala'

export function local(path = '') {
  return import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + path.replace(/^\//, '')
}

export async function publishedProjects() {
  const entries = await getCollection('projects', ({ data }) => !data.draft)
  return entries.sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id))
}
