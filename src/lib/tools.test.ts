import { expect, test } from 'vitest';
import { tools } from './tools';

test('each tool has a unique feature ID', () => {
  expect(new Set(tools.map((t) => t.id)).size).toBe(tools.length);
});
