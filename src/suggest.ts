/** Edit distance, for "did you mean" hints. */
function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0] as number;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const next = row[j] as number;
      row[j] = Math.min(next + 1, (row[j - 1] as number) + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = next;
    }
  }
  return row[b.length] as number;
}

/** The closest candidate, when it is close enough to be a typo. */
export function suggest(input: string, candidates: readonly string[]): string | undefined {
  let best: string | undefined;
  let score = Infinity;
  for (const c of candidates) {
    const d = input.length >= 3 && c.startsWith(input) ? 0.5 : distance(input, c);
    if (d < score) {
      score = d;
      best = c;
    }
  }
  return best !== undefined && score <= Math.max(1, Math.floor(input.length / 3)) ? best : undefined;
}

/** " Did you mean x?" when a candidate is close, or an empty string. */
export function hint(input: string, candidates: readonly string[], prefix = ''): string {
  const s = suggest(input, candidates);
  return s ? ` Did you mean ${prefix}${s}?` : '';
}

/** Whether the runtime accepts an IANA time zone name. */
export function isTimeZone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

/** The IANA time zones this runtime knows, for hints. */
export function knownTimeZones(): readonly string[] {
  const intl = Intl as unknown as { supportedValuesOf?: (key: string) => string[] };
  try {
    return intl.supportedValuesOf ? ['UTC', ...intl.supportedValuesOf('timeZone')] : ['UTC'];
  } catch {
    return ['UTC'];
  }
}
