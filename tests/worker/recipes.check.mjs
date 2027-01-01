import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recipes } from '../../src/data/recipes.js';
import { unit } from '../../src/data/ingredients.js';
import { scaledAmount } from '../../src/lib/servings.js';

test('六人基准用量覆盖一至十二人，整份食材向上取整，少量辅料不会归零', () => {
  assert.equal(recipes.length, 24);
  assert.equal(scaledAmount(3, 1, true), 1);
  assert.equal(scaledAmount(3, 7, true), 4);
  assert.equal(scaledAmount(480, 1, false), 80);
  for (const { amounts } of recipes) {
    for (const [item, grams] of Object.entries(amounts)) {
      const scale = (n) => scaledAmount(grams, n, Object.hasOwn(unit, item));
      assert.equal(scale(6), grams);
      assert.equal(scale(12), grams * 2);
      for (let n = 1; n <= 12; n++) {
        assert.ok(Number.isSafeInteger(scale(n)) && scale(n) > 0);
        if (n > 1) assert.ok(scale(n) >= scale(n - 1));
      }
    }
  }
});
