import JSZip from 'jszip';
import { hasAnimation, setAnimation, type Animation } from './animate';

export const effects = ['keep', 'none', 'fade', 'push', 'wipe', 'split', 'cover'] as const;
export type Effect = (typeof effects)[number];
export type Speed = 'slow' | 'med' | 'fast';
export type Slide = { path: string; title: string; lines: string[]; animated: boolean };

const MB = 1024 * 1024;
const xml: Record<Exclude<Effect, 'keep' | 'none'>, string> = {
  fade: '<p:fade/>', push: '<p:push dir="l"/>', wipe: '<p:wipe dir="l"/>',
  split: '<p:split orient="vert" dir="out"/>', cover: '<p:cover dir="l"/>',
};

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const decode = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

async function open(data: ArrayBuffer) {
  if (data.byteLength > 50 * MB) throw new Error('This file is over 50 MB. Choose a smaller one.');
  const zip = await JSZip.loadAsync(data).catch(() => { throw new Error('This is not a readable .pptx file.'); });
  const entries = Object.values(zip.files);
  const size = entries.reduce((n, f) => n + ((f as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize ?? 0), 0);
  if (entries.length > 5000 || size > 300 * MB) throw new Error('This file is too large to process safely.');
  const main = await zip.file('ppt/presentation.xml')?.async('string');
  const rels = await zip.file('ppt/_rels/presentation.xml.rels')?.async('string');
  if (!main || !rels) throw new Error('This is not a PowerPoint .pptx file.');
  const targets = new Map((rels.match(/<Relationship\b[^>]*>/g) ?? []).map((t) => [attr(t, 'Id'), attr(t, 'Target')]));
  const paths = (main.match(/<p:sldId\b[^>]*>/g) ?? []).map((t) => {
    const target = targets.get(attr(t, 'r:id'));
    if (!target) throw new Error('This presentation has a broken slide link.');
    return target.startsWith('/') ? target.slice(1) : `ppt/${target}`;
  });
  if (!paths.length || paths.length > 200) throw new Error('The file needs between 1 and 200 slides.');
  return { zip, paths };
}

async function part(zip: JSZip, path: string) {
  const text = await zip.file(path)?.async('string');
  if (!text) throw new Error('A slide is missing from this file.');
  return text;
}

export async function readSlides(data: ArrayBuffer): Promise<Slide[]> {
  const { zip, paths } = await open(data);
  return Promise.all(paths.map(async (path, i) => {
    const xmlText = await part(zip, path);
    const lines = [...xmlText.matchAll(/<a:t>([^<]+)<\/a:t>/g)].slice(0, 4).map((m) => decode(m[1]).slice(0, 60));
    return { path, title: lines[0] ?? `Slide ${i + 1}`, lines, animated: hasAnimation(xmlText) };
  }));
}

export function setTransition(slide: string, effect: Effect, speed: Speed): string {
  if (effect === 'keep') return slide;
  let old = '';
  const take = (block: string) => { old += block; return ''; };
  const clean = slide
    .replace(/<mc:AlternateContent\b[^>]*>[\s\S]*?<\/mc:AlternateContent>/g, (b) => (b.includes('<p:transition') ? take(b) : b))
    .replace(/<p:transition\b[^>]*?(?:\/>|>[\s\S]*?<\/p:transition>)/g, take);
  // keep the slide's auto-advance settings
  const tag = old.match(/<p:transition\b[^>]*>/)?.[0] ?? '';
  const advance = ['advClick', 'advTm'].map((n) => (attr(tag, n) ? ` ${n}="${attr(tag, n)}"` : '')).join('');
  let next = '';
  if (effect !== 'none') next = `<p:transition spd="${speed}"${advance}>${xml[effect]}</p:transition>`;
  else if (advance) next = `<p:transition${advance}/>`;
  // schema order: cSld, clrMapOvr, transition, timing, extLst
  const anchor = clean.match(/<p:clrMapOvr\s*\/>|<\/p:clrMapOvr>/) ?? clean.match(/<\/p:cSld>/);
  if (!anchor) throw new Error('A slide has an unexpected structure.');
  const at = anchor.index! + anchor[0].length;
  return clean.slice(0, at) + next + clean.slice(at);
}

export async function writeDeck(data: ArrayBuffer, choices: Effect[], speed: Speed, animation?: Animation): Promise<ArrayBuffer> {
  const { zip, paths } = await open(data);
  for (const [i, path] of paths.entries()) {
    const effect = choices[i] ?? 'keep';
    if (effect === 'keep' && !animation) continue;
    let text = setTransition(await part(zip, path), effect, speed);
    if (animation) text = setAnimation(text, animation, { slow: 1000, med: 500, fast: 250 }[speed]);
    zip.file(path, text);
  }
  return zip.generateAsync({ type: 'arraybuffer', compression: 'DEFLATE' });
}
