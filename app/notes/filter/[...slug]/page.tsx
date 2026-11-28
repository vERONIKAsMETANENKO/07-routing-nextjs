import { notFound } from 'next/navigation';
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query';
import { fetchNotes } from '@/lib/api/notes';
import { ALL_TAGS, tagFromSlug } from '@/lib/tags';
import NotesClient from './Notes.client';

interface FilteredNotesProps {
  params: Promise<{ slug: string[] }>;
}

export default async function FilteredNotes({ params }: FilteredNotesProps) {
  const { slug } = await params;
  const filter = slug[0];
  const tag = tagFromSlug(filter);

  if (filter !== ALL_TAGS && !tag) notFound();

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: ['notes', tag ?? ALL_TAGS, '', 1],
    queryFn: () => fetchNotes({ page: 1, tag }),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotesClient tag={tag} />
    </HydrationBoundary>
  );
}
