import { getCollection, type CollectionEntry } from 'astro:content';

export type ProjectEntry = CollectionEntry<'projects'>;
export type NoteEntry = CollectionEntry<'notes'>;

export async function getProjects(): Promise<ProjectEntry[]> {
  const projects = await getCollection('projects');
  return projects.sort((a, b) => {
    if (b.data.year !== a.data.year) {
      return b.data.year - a.data.year;
    }
    return a.data.title.localeCompare(b.data.title);
  });
}

export async function getNotes(): Promise<NoteEntry[]> {
  const notes = await getCollection('notes', ({ data }) => {
    return import.meta.env.PROD ? !data.draft : true;
  });
  return notes.sort(
    (a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf(),
  );
}

export async function getNotesForProject(
  projectId: string,
): Promise<NoteEntry[]> {
  const notes = await getNotes();
  return notes
    .filter((note) => note.data.project?.id === projectId)
    .sort((a, b) => a.data.publishedAt.valueOf() - b.data.publishedAt.valueOf());
}

export function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function formatReadableDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
