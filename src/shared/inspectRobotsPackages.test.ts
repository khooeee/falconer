import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { INSPECT_ROBOTS_PACKAGES } from './inspectRobotsPackages.ts';

test('Cubepick and Isaac use the same Inspect Robots', () => {
  const script = readFileSync(new URL('../../isaac/scripts/install.sh', import.meta.url), 'utf8');
  for (const name of INSPECT_ROBOTS_PACKAGES) assert.ok(script.includes(`"${name}"`), name);
});
