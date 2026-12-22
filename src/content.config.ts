import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const link = z.object({ label: z.string(), href: z.string().url() });

const entries = defineCollection({
	loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/entries' }),
	schema: ({ image }) =>
		z
			.object({
				title: z.string(),
				description: z.string(), // dek / one-line description
				date: z.coerce.date(),
				kind: z.enum(['project', 'post']),
				featured: z.boolean().default(false), // shown on Home
				// projects: listed under "Other stuff", with no page of their own;
				// the title links to `href` instead.
				minor: z.boolean().default(false),
				draft: z.boolean().default(false),
				image: image().optional(),
				imageAlt: z.string().optional(),
				imageCaption: z.string().optional(), // shown under the hero image
				related: z.array(z.string()).default([]),
				// projects only
				stack: z.array(z.string()).default([]),
				// collaborators; may hold `[text](href)` links, e.g.
				// "[George](https://example.com) and faithful georgists at [Wise Nonsense](https://instagram.com/wise_nonsense)"
				with: z.string().optional(),
				href: z.string().url().optional(), // the project's home: repo or site
			})
			.refine((d) => !d.minor || d.href, {
				message: 'minor projects need an href',
				path: ['href'],
			}),
});

const pages = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string().optional(),
			portrait: image().optional(),
			portraitAlt: z.string().optional(),
			portraitCaption: z.string().optional(),
		}),
});

const places = defineCollection({
	loader: glob({
		pattern: '*/place.json',
		base: './src/assets/travel',
		generateId: ({ entry }) => entry.split('/')[0],
	}),
	schema: z.object({
		name: z.string(),
		latitude: z.number().min(-90).max(90),
		longitude: z.number().min(-180).max(180),
		note: z.string().optional(), // a sentence or a few; [text](href) links
		link: link.optional(), // shown under the note
		photos: z
			.record(
				z.string(),
				z.object({
					alt: z.string().optional(),
					note: z.string().optional(),
					link: link.optional(),
				}),
			)
			.default({}),
	}),
});

export const collections = { entries, pages, places };
