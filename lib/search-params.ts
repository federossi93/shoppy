export type SearchParams = Record<string, string | string[] | undefined>;

export function getSearchParam(
  params: SearchParams,
  name: string,
  allowed?: readonly string[],
) {
  const raw = params[name];
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim();

  return value && (!allowed || allowed.includes(value)) ? value : undefined;
}
