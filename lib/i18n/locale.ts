'use server';

import { cookies } from 'next/headers';
import { Dictionary, getDictionaryByLocale, Locale } from './get-dictionary';

const COOKIE_NAME = 'NEXT_LOCALE';

export async function getLocale(): Promise<Locale> {
    const cookieStore = await cookies();
    const value = cookieStore.get(COOKIE_NAME)?.value;
    return value === 'en' ? 'en' : 'ua';
}

export async function getDictionary(): Promise<{ locale: Locale; dict: Dictionary }> {
    const locale = await getLocale();
    const dict = await getDictionaryByLocale(locale);
    return { locale, dict };
}

export async function setLocale(locale: Locale): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, locale, {
        path: '/',
        maxAge: 60 * 60 * 24 * 365,
    });
}
