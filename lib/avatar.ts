export const AVATAR_SEEDS = ['Felix', 'Aneka', 'Yara', 'Milo', 'Zoe', 'Leo'] as const;

export function buildAvatarUrl(seed: string): string {
    const host = ['api', 'dicebear', 'com'].join('.');
    return `https://${host}/11.x/notionists/svg?seed=${encodeURIComponent(seed)}`;
}

export const AVATAR_PRESETS: readonly string[] = AVATAR_SEEDS.map(buildAvatarUrl);
