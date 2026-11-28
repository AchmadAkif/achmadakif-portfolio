import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../config/site';
import { getNotes } from '../lib/content';

export async function GET(context: APIContext) {
  const notes = await getNotes();

  return rss({
    title: `${SITE.name} — Notes`,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: notes.map((note) => ({
      title: note.data.title,
      pubDate: note.data.publishedAt,
      description: note.data.summary ?? note.data.title,
      link: `/notes/${note.id}/`,
    })),
  });
}
