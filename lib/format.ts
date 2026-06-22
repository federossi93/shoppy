// nomi di persona: ogni parola con iniziale maiuscola e resto minuscolo
// ("mARIO  rossi" -> "Mario Rossi"). Trimma e collassa gli spazi.
export function capitalizeName(value: string): string {
  return value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}
