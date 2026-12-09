"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import Button from "@/components/ui/Button/Button";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";
import {Locale} from "@/lib/i18n/get-dictionary";

interface MobileMenuProps {
    user?: {
        name?: string | null;
        email?: string | null;
        image?: string | null;
    };
    locale: Locale;
    dict: {
        nav: {
            home?: string;
            tenses: string;
            vocabulary: string;
            login: string;
            logout: string;
        };
        profile: {
            title: string;
        };
    };
    logoutAction: () => Promise<void>;
}

export function MobileMenu({ user, locale, dict, logoutAction }: MobileMenuProps) {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    const initial = (user?.name?.[0] || user?.email?.[0] || "U").toUpperCase();

    return (
        <div className="md:hidden">
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-expanded={isOpen}
                aria-label="Toggle navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:bg-surface-muted"
            >
                {isOpen ? (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                ) : (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                )}
            </button>

            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <div
                className={`fixed top-0 right-0 z-50 flex h-dvh w-72 flex-col justify-between border-l border-border bg-surface p-6 shadow-xl transition-transform duration-300 ease-in-out ${
                    isOpen ? "translate-x-0" : "translate-x-full"
                }`}
            >
                <div className="flex flex-col gap-6">
                    <div className="flex items-center justify-between border-b border-border pb-4">
                        <LanguageSwitcher currentLocale={locale} />
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            aria-label="Close menu"
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-foreground/70 hover:bg-surface-muted hover:text-foreground"
                        >
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <nav className="flex flex-col gap-2" onClick={() => setIsOpen(false)}>
                        <Button variant="ghost" size="md" href="/" className="w-full justify-start">
                            {dict.nav?.home || "Головна"}
                        </Button>
                        <Button variant="ghost" size="md" href="/tenses" className="w-full justify-start">
                            {dict.nav.tenses}
                        </Button>
                        {user && (
                            <Button variant="ghost" size="md" href="/vocabulary" className="w-full justify-start">
                                {dict.nav.vocabulary}
                            </Button>
                        )}
                    </nav>
                </div>

                <div className="flex flex-col gap-3 border-t border-border pt-4">
                    {user ? (
                        <>
                            <Link
                                href="/profile"
                                className="flex items-center gap-3 rounded-xl border border-border bg-surface-muted/50 p-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary/40"
                            >
                                {user.image ? (
                                    <Image
                                        src={user.image}
                                        alt={user.name || "Avatar"}
                                        width={36}
                                        height={36}
                                        unoptimized
                                        className="h-9 w-9 rounded-full bg-surface-muted object-cover"
                                    />
                                ) : (
                                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
                    {initial}
                  </span>
                                )}
                                <div className="flex flex-col overflow-hidden">
                  <span className="truncate font-semibold">
                    {user.name || dict.profile.title}
                  </span>
                                    {user.email && (
                                        <span className="truncate text-xs text-foreground/60">
                      {user.email}
                    </span>
                                    )}
                                </div>
                            </Link>

                            <form action={logoutAction} className="w-full">
                                <Button variant="outline" size="md" type="submit" className="w-full">
                                    {dict.nav.logout}
                                </Button>
                            </form>
                        </>
                    ) : (
                        <Button variant="primary" size="md" href="/login" className="w-full">
                            {dict.nav.login}
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
