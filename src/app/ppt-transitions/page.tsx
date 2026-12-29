import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Add transitions to PPT | DeckDay' };

export default function PptTransitions() {
  return (
    <>
      <h1 className="text-3xl font-extrabold">PPT transitions</h1>
      <p className="mt-3 text-(--muted)">File upload is not ready yet. It arrives in the next version.</p>
    </>
  );
}
