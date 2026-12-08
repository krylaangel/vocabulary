import 'server-only';

export type Locale = 'ua' | 'en';
export type Dictionary = typeof import('@/app/dictionaries/ua.json');

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
    ua: () => import('@/app/dictionaries/ua.json').then((module) => module.default),
    en: () => import('@/app/dictionaries/en.json').then((module) => module.default),
};

export const getDictionaryByLocale = async (locale: Locale): Promise<Dictionary> => {
    return dictionaries[locale]();
};
