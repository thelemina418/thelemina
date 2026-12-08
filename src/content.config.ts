import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { MEDIA, STATES, validateEntry } from './lib/garden.ts';
import { REPO_PATTERN } from './lib/activity.ts';

const works = defineCollection({
  loader: glob({ pattern: '*.{md,mdx}', base: './src/content/works' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    medium: z.array(z.enum(MEDIA)).min(1),
    planted: z.coerce.date(),
    links: z
      .object({ live: z.url().optional(), source: z.url().optional() })
      .optional(),
    /** Public repos (`owner/name`) whose Activity this Work shows. Separate from links.source (ADR 0004). */
    repos: z.array(z.string().regex(REPO_PATTERN, 'A repo is written owner/name.')).min(1).optional(),
  }),
});

// A Work's State is not stored on the Work: it is derived from its Log entries (ADR 0002).
const log = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/log' }),
  schema: z
    .object({
      date: z.coerce.date(),
      work: reference('works').optional(),
      state: z.enum(STATES).optional(),
      waitingOn: z.string().optional(),
    })
    .superRefine((e, ctx) => {
      const problem = validateEntry({ work: e.work?.id, state: e.state, waitingOn: e.waitingOn });
      if (problem) ctx.addIssue({ code: 'custom', message: problem });
    }),
});

// Activity is never a Log entry and never changes a State (ADR 0004). Counts and links only:
// the objects are strict, so a commit message, PR title or release note can't be stored.
const activity = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/activity' }),
  schema: z.strictObject({
    date: z.iso.date(),
    work: reference('works'),
    repos: z
      .array(
        z.strictObject({
          repo: z.string().regex(REPO_PATTERN),
          commits: z.number().int().min(0),
          pulls: z.array(z.strictObject({ number: z.number().int().positive(), url: z.url() })),
          releases: z.array(z.strictObject({ tag: z.string().regex(/^\S{1,64}$/, 'A release is its version tag only.'), url: z.url() })),
        }),
      )
      .min(1),
  }),
});

export const collections = { works, log, activity };
