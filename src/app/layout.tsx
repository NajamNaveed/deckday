import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = { title: 'DeckDay', description: 'Study and presentation tools for students and teachers.' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <div className="mx-auto max-w-3xl px-5 py-6">
          <header><Link href="/" className="text-xl font-extrabold">DeckDay</Link></header>
          <main className="py-10">{children}</main>
        </div>
      </body>
    </html>
  );
}
