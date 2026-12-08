import type { Locale } from '@/lib/i18n/get-dictionary';

export interface PluralForms {
    single: string;
    few: string;
    many: string;
}

export function formatCount(
    count: number,
    locale: Locale,
    forms: PluralForms
): string {
    if (locale === 'en') {
        return `${count} ${count === 1 ? forms.single : forms.many}`;
    }

    const mod10 = count % 10;
    const mod100 = count % 100;

    if (mod10 === 1 && mod100 !== 11) {
        return `${count} ${forms.single}`;
    }
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
        return `${count} ${forms.few}`;
    }
    return `${count} ${forms.many}`;
}
