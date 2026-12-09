export interface NavItem {
    href: string;
    label: string;
}

export function getNavItems(
    nav: { home?: string; tenses: string; vocabulary: string },
    hasUser: boolean
): NavItem[] {
    const items: NavItem[] = [
        { href: "/", label: nav.home ?? "Головна" },
        { href: "/tenses", label: nav.tenses },
    ];

    if (hasUser) {
        items.push({ href: "/vocabulary", label: nav.vocabulary });
    }

    return items;
}