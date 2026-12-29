import { expect, test } from 'vitest';
import { setAnimation } from './animate';

const slide = '<p:sld><p:cSld><p:sp><p:cNvPr id="3" name="Body"/><p:txBody><a:p><a:r><a:t>One</a:t></a:r></a:p><a:p/><a:p><a:r><a:t>Two</a:t></a:r></a:p></p:txBody></p:sp></p:cSld><p:extLst><p:ext/></p:extLst></p:sld>';
const options = { style: 'Business', auto: false, replace: false } as const;

test('animates each non-empty bullet, before extLst', () => {
  const out = setAnimation(slide, options, 500);
  expect(out.match(/nodeType="clickEffect"/g)).toHaveLength(2);
  expect(out).toContain('<p:pRg st="2" end="2"/>');
  expect(out).toContain('</p:timing><p:extLst>');
});

test('keeps existing animations unless replacement is confirmed', () => {
  const animated = setAnimation(slide, options, 500);
  expect(setAnimation(animated, { ...options, style: 'Fun' }, 500)).toBe(animated);
  const replaced = setAnimation(animated, { ...options, style: 'Fun', replace: true }, 500);
  expect(replaced.match(/<p:timing>/g)).toHaveLength(1);
  expect(replaced).toContain('presetID="2"');
});
