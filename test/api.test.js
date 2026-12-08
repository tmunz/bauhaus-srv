const { test } = require('node:test');
const assert = require('node:assert');
const { createApp } = require('../index');
const { createMemoryStore } = require('../store');
const { parseCombination, fromKey, toKey, ALL_COMBINATIONS } = require('../combination');

test('parseCombination accepts each color exactly once', () => {
  assert.deepStrictEqual(
    parseCombination({ circle: 'blue', triangle: 'yellow', square: 'red', extra: 'x' }),
    { circle: 'blue', triangle: 'yellow', square: 'red' }
  );
  assert.strictEqual(parseCombination({ circle: 'blue', triangle: 'blue', square: 'red' }), null);
  assert.strictEqual(parseCombination({ circle: 'green', triangle: 'yellow', square: 'red' }), null);
  assert.strictEqual(parseCombination(null), null);
});

test('keys round-trip and there are six combinations', () => {
  assert.strictEqual(ALL_COMBINATIONS.length, 6);
  for (const c of ALL_COMBINATIONS) assert.deepStrictEqual(fromKey(toKey(c)), c);
});

test('POST stores and GET ranks combinations', async () => {
  const server = createApp(createMemoryStore()).listen(0);
  const base = `http://localhost:${server.address().port}/api/combinations`;
  const post = body => fetch(base, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  try {
    assert.strictEqual((await post({ circle: 'red', triangle: 'red', square: 'red' })).status, 400);
    await post({ circle: 'blue', triangle: 'yellow', square: 'red' });
    const res = await post({ circle: 'blue', triangle: 'yellow', square: 'red' });
    assert.strictEqual(res.status, 201);
    await post({ circle: 'red', triangle: 'blue', square: 'yellow' });

    const data = await (await fetch(base)).json();
    assert.strictEqual(data.total, 3);
    assert.strictEqual(data.ranking.length, 6);
    assert.deepStrictEqual(data.ranking[0], { combination: { circle: 'blue', triangle: 'yellow', square: 'red' }, count: 2 });
    assert.strictEqual(data.ranking[1].count, 1);
  } finally {
    server.close();
  }
});
