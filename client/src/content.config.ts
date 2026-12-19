import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    category: z.string().min(1),
    role: z.string().min(1),
    stack: z.array(z.string()).min(1),
    order: z.number().int().positive(),
    featured: z.boolean(),
    repository: z.url().optional(),
    art: z.string().regex(/^[a-z0-9-]+\.(webp|svg)$/).optional(),
    draft: z.boolean().default(false),
  }),
})

export const collections = { projects }
