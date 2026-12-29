import Link from 'next/link';
import { tools } from '@/lib/tools';

export default function Home() {
  const [main, ...rest] = tools;
  return (
    <>
      <h1 className="text-4xl font-extrabold tracking-tight">Finish your slides and study tasks faster</h1>
      <Link href={main.href!} className="stack mt-8 mr-4 block p-6">
        <span className="block text-2xl font-bold">{main.name}</span>
        <span className="text-(--muted)">{main.summary} In development.</span>
      </Link>
      <h2 className="mt-14 text-xl font-bold">Coming later</h2>
      <ul className="mt-3 divide-y divide-(--muted)/30">
        {rest.map((t) => (
          <li key={t.id} className="py-3">
            <span className="font-semibold">{t.name}</span>
            <span className="block text-(--muted)">{t.summary}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
