import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const src = fileURLToPath(new URL('../src/', import.meta.url));

test('the retired shopping links and merchant tracking stay out of public features', () => {
  const retired = /amazon(?:\.[a-z]+|SearchLink|ProductLink| Associate)|amzn\.to|NEXT_PUBLIC_AMAZON_TAG|ToolAffiliateLink|amazon_search|click_pro_gear|tool_gear_cta_click|Compare current listings/i;
  for (const file of readdirSync(src, { recursive: true })) {
    if (!/\.(?:tsx?|jsx?|json|mdx?)$/.test(file)) continue;
    assert.doesNotMatch(readFileSync(join(src, file), 'utf8'), retired, file);
  }
});

test('both player layouts still display all five models with their equipment notes', () => {
  const player = readFileSync(join(src, 'components/pages/ProPlayerDetailContent.tsx'), 'utf8');
  for (const item of ['mouse', 'mousepad', 'keyboard', 'monitor', 'headset']) {
    const rows = player.match(/<GearRow\b[^>]+>/g) ?? [];
    const models = rows.filter(row => row.includes('value={player.' + item + '}'));
    assert.equal(models.length, 2, item);
    for (const model of models) assert.ok(model.includes('note={player.gearNotes?.' + item + '}'));
  }
});
