'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Locale } from '@/lib/i18n/get-dictionary';
import { setLocale } from '@/lib/i18n/locale';
import Button from "@/components/ui/Button/Button";

interface LanguageSwitcherProps {
    currentLocale: Locale;
}

const LOCALES: readonly { code: Locale; label: string }[] = [
    { code: 'ua', label: 'UA' },
    { code: 'en', label: 'EN' },
];

export default function LanguageSwitcher({ currentLocale }: LanguageSwitcherProps) {
    const router = useRouter();
    const [isPending, setIsPending] = useState<boolean>(false);

    async function handleSwitch(newLocale: Locale) {
        if (newLocale === currentLocale || isPending) return;
        setIsPending(true);
        await setLocale(newLocale);
        router.refresh();
        setIsPending(false);
    }

    return (
        <div
            role="group"
            aria-label="Перемикач мови"
            className="inline-flex items-center gap-1 rounded-full border border-border bg-surface p-1 shadow-xs"
        >
            {LOCALES.map(({ code, label }) => {
                const isActive = currentLocale === code;
                return (
                    <Button
                        key={code}
                        type="button"
                        size="xs"
                        variant={isActive ? 'secondary' : 'ghost'}
                        disabled={isPending}
                        aria-pressed={isActive}
                        onClick={() => handleSwitch(code)}
                        className={
                            isActive
                                ? '!bg-primary !text-primary-foreground shadow-xs'
                                : 'hover:!bg-surface-muted hover:text-foreground'
                        }
                    >
                        {label}
                    </Button>
                );
            })}
        </div>
    );
}
