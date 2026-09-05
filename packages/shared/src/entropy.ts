/**
 * Calculates the Shannon entropy of a string (in bits per character).
 * Shannon entropy measures the unpredictability/randomness of information content.
 */
export function calculateShannonEntropy(str: string): number {
  if (!str || str.length === 0) {
    return 0;
  }

  const frequencies = new Map<string, number>();
  for (const char of str) {
    frequencies.set(char, (frequencies.get(char) || 0) + 1);
  }

  let entropy = 0;
  const len = str.length;

  for (const count of frequencies.values()) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }

  return entropy;
}

/**
 * Checks the character diversity of a candidate string.
 * High entropy secrets typically contain a mix of uppercase, lowercase, digits, and/or symbols.
 */
export function getCharacterDiversity(str: string): {
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasDigits: boolean;
  hasSymbols: boolean;
  uniqueRatio: number;
} {
  const hasUppercase = /[A-Z]/.test(str);
  const hasLowercase = /[a-z]/.test(str);
  const hasDigits = /[0-9]/.test(str);
  const hasSymbols = /[^A-Za-z0-9]/.test(str);
  const uniqueCount = new Set(str).size;
  const uniqueRatio = str.length > 0 ? uniqueCount / str.length : 0;

  return {
    hasUppercase,
    hasLowercase,
    hasDigits,
    hasSymbols,
    uniqueRatio
  };
}
