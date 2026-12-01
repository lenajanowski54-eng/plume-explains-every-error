export type Segment = { text: string; errorIndex: number | null };

/**
 * Splits the original text into plain and faulty segments. Passages are searched in
 * reading order; one that cannot be found is simply left unhighlighted.
 */
export function highlightErrors(text: string, passages: string[]): Segment[] {
  const found: { start: number; end: number; errorIndex: number }[] = [];
  let cursor = 0;
  passages.forEach((passage, errorIndex) => {
    if (!passage) return;
    let start = text.indexOf(passage, cursor);
    if (start === -1) {
      start = text.indexOf(passage);
      if (start === -1 || found.some((f) => start < f.end && start + passage.length > f.start)) {
        return;
      }
    }
    found.push({ start, end: start + passage.length, errorIndex });
    cursor = Math.max(cursor, start + passage.length);
  });
  found.sort((a, b) => a.start - b.start);

  const segments: Segment[] = [];
  let position = 0;
  for (const f of found) {
    if (f.start > position) segments.push({ text: text.slice(position, f.start), errorIndex: null });
    segments.push({ text: text.slice(f.start, f.end), errorIndex: f.errorIndex });
    position = f.end;
  }
  if (position < text.length) segments.push({ text: text.slice(position), errorIndex: null });
  return segments;
}
