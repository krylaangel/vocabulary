export function normalizeString(word: string): string {
    return word.trim().replace(/\s+/g, ' ').toLowerCase();
}
