export function parseSpecs(
  raw: string,
): { key: string; value: string; order: number }[] {
  const result: { key: string; value: string; order: number }[] = [];
  let order = 0;
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) continue;
    const key = trimmed.slice(0, colonIdx).trim();
    const value = trimmed.slice(colonIdx + 1).trim();
    if (!key || !value) continue;
    result.push({ key, value, order: order++ });
  }
  return result;
}