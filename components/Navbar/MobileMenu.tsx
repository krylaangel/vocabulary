"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Button from "@/components/ui/Button/Button";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";
import { Locale } from "@/lib/i18n/get-dictionary";
import { Drawer } from "@/components/ui/animations/Drawer";
import Icon from "@/components/ui/Icon/Icon";
import {getNavItems} from "@/lib/helpers/nav-items";
import {UserAvatar} from "@/components/Navbar/UserAvatar";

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

export function MobileMenu({
  user,
  locale,
  dict,
  logoutAction,
}: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const closeMenu = () => setIsOpen(false);

  const initial = (user?.name?.[0] || user?.email?.[0] || "U").toUpperCase();
  const navItems = getNavItems(dict.nav, Boolean(user));
  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-expanded={isOpen}
        aria-label="Open navigation menu"
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:bg-surface-muted"
      >
        <Icon name="menu" size="md" strokeWidth={2} />
      </button>

      <Drawer isOpen={isOpen} onClose={closeMenu} side="right">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <LanguageSwitcher currentLocale={locale} />
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-surface-muted"
            >
              <Icon name="close" size="md" strokeWidth={2} />
            </button>
          </div>

          <nav className="flex flex-col items-start gap-1 md:hidden lg:gap-2">
            {navItems.map((item) => (
              <Button
                key={item.href}
                variant="ghost"
                size="md"
                href={item.href}
              >
                {item.label}
              </Button>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-4">
          {user ? (
            <>
              <Link
                href="/profile"
                onClick={closeMenu}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface-muted/50 p-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary/40"
              >
                <UserAvatar
                    name={user.name}
                    email={user.email}
                    image={user.image}
                    size="sm"
                />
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
                <Button
                  variant="outline"
                  size="md"
                  type="submit"
                  className="w-full"
                >
                  {dict.nav.logout}
                </Button>
              </form>
            </>
          ) : (
            <Button
              variant="primary"
              size="md"
              href="/login"
              onClick={closeMenu}
              className="w-full"
            >
              {dict.nav.login}
            </Button>
          )}
        </div>
      </Drawer>
    </div>
  );
}
