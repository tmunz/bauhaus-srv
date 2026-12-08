const SHAPES = ['circle', 'triangle', 'square'];
const COLORS = ['red', 'blue', 'yellow'];

/**
 * Validates a combination like { circle: 'blue', triangle: 'yellow', square: 'red' }.
 * Every shape needs a color and every color is used exactly once.
 * Returns the normalized combination or null.
 */
function parseCombination(input) {
  if (!input || typeof input !== 'object') return null;
  const result = {};
  for (const shape of SHAPES) {
    const color = input[shape];
    if (!COLORS.includes(color)) return null;
    result[shape] = color;
  }
  if (new Set(Object.values(result)).size !== COLORS.length) return null;
  return result;
}

function toKey(combination) {
  return SHAPES.map(shape => `${shape}=${combination[shape]}`).join(',');
}

function fromKey(key) {
  if (typeof key !== 'string') return null;
  const input = {};
  for (const part of key.split(',')) {
    const [shape, color] = part.split('=');
    input[shape] = color;
  }
  return parseCombination(input);
}

function permutations(items) {
  if (items.length <= 1) return [items];
  return items.flatMap((item, i) =>
    permutations([...items.slice(0, i), ...items.slice(i + 1)]).map(rest => [item, ...rest])
  );
}

/** All valid combinations (3! = 6). */
const ALL_COMBINATIONS = permutations(COLORS).map(colors =>
  Object.fromEntries(SHAPES.map((shape, i) => [shape, colors[i]]))
);

/** Turns stored counts ({ key: count }) into a ranking including combinations never chosen. */
function buildRanking(counts) {
  const ranking = ALL_COMBINATIONS.map(combination => ({
    combination,
    count: Number(counts[toKey(combination)]) || 0,
  }));
  ranking.sort((a, b) => b.count - a.count || toKey(a.combination).localeCompare(toKey(b.combination)));
  const total = ranking.reduce((sum, entry) => sum + entry.count, 0);
  return { total, ranking };
}

module.exports = { SHAPES, COLORS, ALL_COMBINATIONS, parseCombination, toKey, fromKey, buildRanking };
