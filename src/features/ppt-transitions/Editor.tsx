'use client';

import { useState } from 'react';
import { effects, type Effect, type Slide, type Speed } from '@/lib/pptx';
import { styles as animations, type Animation } from '@/lib/pptx/animate';
import Preview from './Preview';
import type { Job } from './worker';

type Reply = { slides?: Slide[]; output?: ArrayBuffer; error?: string };

function run(job: Job) {
  return new Promise<Reply>((resolve) => {
    const worker = new Worker(new URL('./worker.ts', import.meta.url));
    const done = (reply: Reply) => { worker.terminate(); resolve(reply); };
    worker.onmessage = (e) => done(e.data);
    worker.onerror = () => done({ error: 'Processing failed. Try again.' });
    worker.postMessage(job);
  });
}

const label = (e: Effect) => (e === 'keep' ? 'Keep current' : e[0].toUpperCase() + e.slice(1));
const styles: Record<string, (i: number) => Effect> = {
  Calm: () => 'fade',
  Business: (i) => (i === 0 ? 'fade' : 'wipe'),
  Lively: (i) => (['push', 'cover', 'split'] as const)[i % 3],
};
const button = 'rounded border-2 border-(--ink) px-3 py-2 font-semibold disabled:opacity-40';
const select = 'rounded border border-(--muted) bg-(--surface) p-2';

export default function Editor() {
  const [file, setFile] = useState<File>();
  const [slides, setSlides] = useState<Slide[]>([]);
  const [history, setHistory] = useState<Effect[][]>([[]]);
  const [speed, setSpeed] = useState<Speed>('med');
  const [animation, setAnimation] = useState<Animation['style'] | ''>('');
  const [auto, setAuto] = useState(false);
  const [replace, setReplace] = useState(false);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const choices = history[history.length - 1];
  const change = (next: Effect[]) => { setHistory([...history, next]); setStatus(''); };

  async function load(next?: File) {
    if (!next || busy) return;
    if (!next.name.toLowerCase().endsWith('.pptx')) return setStatus('Choose a .pptx file.');
    setBusy(true);
    setStatus('Reading your slides…');
    const reply = await run({ file: next });
    setBusy(false);
    setStatus(reply.error ?? '');
    if (!reply.slides) return;
    setFile(next);
    setReplace(false);
    setSlides(reply.slides);
    setHistory([reply.slides.map(() => 'keep')]);
  }

  async function download() {
    if (!file) return;
    setBusy(true);
    setStatus('Preparing your download…');
    const reply = await run({ file, choices, speed, animation: animation ? { style: animation, auto, replace } : undefined });
    setBusy(false);
    if (!reply.output) return setStatus(reply.error ?? 'Download failed.');
    const url = URL.createObjectURL(new Blob([reply.output], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name.replace(/\.pptx$/i, '') + '-deckday.pptx';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('Downloaded. Open it in PowerPoint and start the slide show.');
  }

  return (
    <div className="mt-6">
      <label className="stack mr-4 block p-6"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); load(e.dataTransfer.files[0]); }}>
        <span className="block text-lg font-bold">{file ? file.name : 'Drop a .pptx here or choose one'}</span>
        <span className="block text-sm text-(--muted)">Your file stays on this device.</span>
        <input type="file" accept=".pptx" disabled={busy} className="mt-3 max-w-full"
          onChange={(e) => { load(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      <p role="status" className="mt-6 min-h-6">{status}</p>
      {slides.length > 0 && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            {Object.entries(styles).map(([name, pick]) => (
              <button key={name} className={button} onClick={() => change(slides.map((_, i) => pick(i)))}>{name}</button>
            ))}
            <select aria-label="Apply one transition to all slides" className={select} value=""
              onChange={(e) => change(slides.map(() => e.target.value as Effect))}>
              <option value="" disabled>Apply to all</option>
              {effects.map((e) => <option key={e} value={e}>{label(e)}</option>)}
            </select>
            <button className={button} onClick={() => change(slides.map(() => 'none'))}>Remove all</button>
            <button className={button} disabled={history.length < 2} onClick={() => setHistory(history.slice(0, -1))}>Undo</button>
            <select aria-label="Speed" className={select} value={speed} onChange={(e) => setSpeed(e.target.value as Speed)}>
              <option value="slow">Slow</option><option value="med">Medium</option><option value="fast">Fast</option>
            </select>
          </div>
          <p className="mt-2 text-sm text-(--muted)">Speed applies to animations and to transitions you change.</p>
          <fieldset className="mt-6">
            <legend className="font-bold">Text animations</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              <select aria-label="Animation style" className={select} value={animation} onChange={(e) => setAnimation(e.target.value as Animation['style'] | '')}>
                <option value="">No change</option>
                {Object.keys(animations).map((n) => <option key={n}>{n}</option>)}
              </select>
              <select aria-label="Start animations" className={select} value={auto ? 'auto' : 'click'} onChange={(e) => setAuto(e.target.value === 'auto')}>
                <option value="click">On click</option><option value="auto">Automatically</option>
              </select>
            </div>
            {animation && slides.some((s) => s.animated) && (
              <label className="mt-2 block">
                <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} /> Replace existing animations on {slides.filter((s) => s.animated).length} slide(s)
              </label>
            )}
            {animation && <Preview lines={slides[0].lines} style={animation} dur={{ slow: 1000, med: 500, fast: 250 }[speed]} />}
          </fieldset>
          <ol className="mt-4">
            {slides.map((s, i) => (
              <li key={s.path} className="flex items-center justify-between gap-3 border-b border-(--muted)/30 py-2">
                <span className="min-w-0 truncate">{i + 1}. {s.title}</span>
                <select aria-label={`Transition for slide ${i + 1}`} className={select} value={choices[i]}
                  onChange={(e) => change(choices.map((c, j) => (j === i ? (e.target.value as Effect) : c)))}>
                  {effects.map((e) => <option key={e} value={e}>{label(e)}</option>)}
                </select>
              </li>
            ))}
          </ol>
          <button className={`${button} mt-6 bg-(--mark) text-black`} disabled={busy} onClick={download}>Download PPT</button>
        </>
      )}
    </div>
  );
}
