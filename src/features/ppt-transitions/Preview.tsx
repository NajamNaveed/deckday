'use client';

import { useState } from 'react';
import { styles, type Animation } from '@/lib/pptx/animate';

export default function Preview({ lines, style, dur }: { lines: string[]; style: Animation['style']; dur: number }) {
  const [run, setRun] = useState(0);
  return (
    <div className="mt-3">
      <ul key={`${run}-${style}-${dur}`} className="stack mr-4 min-h-32 overflow-hidden p-4">
        {lines.map((line, i) => (
          <li key={i} style={{ animation: `${styles[style]} ${styles[style] === 'appear' ? 1 : dur}ms ${i * dur}ms both` }}>{line}</li>
        ))}
      </ul>
      <button className="mt-6 underline" onClick={() => setRun(run + 1)}>Play again</button>
      <p className="text-sm text-(--muted)">Approximate preview of the first slide. PowerPoint may look different.</p>
    </div>
  );
}
