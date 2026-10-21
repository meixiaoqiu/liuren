const breaks = [9, 4, 11, 6, 1, 8, 3, 10, 5, 0, 7, 2] as const;
const unions = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]] as const;
const harms = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]] as const;
const triples = [[0, 4, 8], [1, 5, 9], [2, 6, 10], [3, 7, 11]] as const;

export function clashOf(branch: number) {
  return Number.isInteger(branch) && branch >= 0 && branch < 12 ? (branch + 6) % 12 : null;
}
export function breakOf(branch: number) {
  return breaks[branch] ?? null;
}
export function liuhePair(a: number, b: number): readonly [number, number] | null {
  const pair = unions.find(([first, second]) => (a === first && b === second) || (b === first && a === second));
  return pair ? [...pair] : null;
}
export function haiPair(a: number, b: number): readonly [number, number] | null {
  const pair = harms.find(([first, second]) => (a === first && b === second) || (b === first && a === second));
  return pair ? [...pair] : null;
}
export function sanheTriple(a: number, b: number, c: number): readonly [number, number, number] | null {
  const sorted = [a, b, c].sort((left, right) => left - right);
  const triple = triples.find(group => group.every((value, index) => sorted[index] === value));
  return triple ? [...triple] : null;
}
export function shareSanheGroup(a: number, b: number) {
  return a !== b && triples.some(group => group.some(value => value === a) && group.some(value => value === b));
}
