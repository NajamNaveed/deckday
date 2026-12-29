import type { Metadata } from 'next';
import Editor from '@/features/ppt-transitions/Editor';

export const metadata: Metadata = { title: 'Add transitions to PPT | DeckDay' };

export default function PptTransitions() {
  return (
    <>
      <h1 className="text-3xl font-extrabold">Add transitions to your PPT</h1>
      <Editor />
    </>
  );
}
