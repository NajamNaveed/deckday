import { readSlides, writeDeck, type Effect, type Speed } from '@/lib/pptx';

export type Job = { file: File; choices?: Effect[]; speed?: Speed };

self.onmessage = async ({ data: { file, choices, speed = 'med' } }: MessageEvent<Job>) => {
  try {
    const buffer = await file.arrayBuffer();
    self.postMessage(choices ? { output: await writeDeck(buffer, choices, speed) } : { slides: await readSlides(buffer) });
  } catch (e) {
    self.postMessage({ error: e instanceof Error ? e.message : 'Something went wrong. Try again.' });
  }
};
