import JSZip from 'jszip';
import { expect, test } from 'vitest';
import { readSlides, setTransition, writeDeck } from '.';

const slide = '<p:sld><p:cSld><a:t>Tom &amp; Ali</a:t></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr><p:timing/></p:sld>';

async function deck() {
  const zip = new JSZip();
  zip.file('ppt/presentation.xml', '<p:sldId id="256" r:id="rId2"/>');
  zip.file('ppt/_rels/presentation.xml.rels', '<Relationship Target="slides/slide1.xml" Id="rId2"/>');
  zip.file('ppt/slides/slide1.xml', slide);
  return zip.generateAsync({ type: 'arraybuffer' });
}

test('reads titles and writes a transition before timing', async () => {
  const data = await deck();
  expect((await readSlides(data))[0].title).toBe('Tom & Ali');
  const out = await JSZip.loadAsync(await writeDeck(data, ['fade'], 'med'));
  expect(await out.file('ppt/slides/slide1.xml')!.async('string')).toContain('</p:clrMapOvr><p:transition spd="med"><p:fade/></p:transition><p:timing/>');
});

test('replaces wrapped transitions and keeps auto-advance', () => {
  const old = slide.replace('<p:timing/>', '<mc:AlternateContent><mc:Choice><p:transition advTm="3000"/></mc:Choice><mc:Fallback><p:transition advTm="3000"/></mc:Fallback></mc:AlternateContent>');
  const out = setTransition(old, 'push', 'fast');
  expect(out.match(/<p:transition/g)).toHaveLength(1);
  expect(out).toContain('advTm="3000"');
  expect(setTransition(out, 'none', 'fast')).not.toContain('<p:push');
});

test('rejects a file that is not a pptx', async () => {
  await expect(readSlides(new TextEncoder().encode('hello').buffer)).rejects.toThrow('not a readable');
});
