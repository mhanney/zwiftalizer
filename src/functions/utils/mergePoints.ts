type Tuple = [number, number];

function mergePoints(A: Tuple[], B: Tuple[]): [number, number][] {
  const result: Record<number, number> = {};

  A.forEach(([key, value]) => {
    result[key] = (result[key] || 0) + value;
  });

  B.forEach(([key, value]) => {
    result[key] = (result[key] || 0) + value;
  });

  return Object.entries(result).map(([key, value]) => [Number(key), value]);
}

export { mergePoints };
