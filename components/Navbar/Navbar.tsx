import Link from "next/link";
import Image from "next/image";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";
import Button from "@/components/ui/Button/Button";
import { MobileMenu } from "./MobileMenu";
import { logoutUser } from "@/lib/actions/auth.actions";
import { getDictionary } from "@/lib/i18n/locale";
import { auth } from "@/auth";
import {getNavItems} from "@/lib/helpers/nav-items";
import {UserAvatar} from "@/components/Navbar/UserAvatar";

export async function Navbar() {
  const session = await auth();
  const user = session?.user;
  const { locale, dict } = await getDictionary();

  const initial = (user?.name?.[0] || user?.email?.[0] || "U").toUpperCase();
    const navItems = getNavItems(dict.nav, Boolean(user));
  return (
    <header className="flex h-20 w-full items-center justify-between md:h-24 md:justify-end md:gap-6">
      <nav className="hidden items-center gap-1 md:flex lg:gap-2">
        {navItems.map((item) => (
          <Button key={item.href} variant="ghost" size="md" href={item.href}>
            {item.label}
          </Button>
        ))}
      </nav>
      <div className="hidden items-center gap-3 border-l border-border pl-6 md:flex">
        <LanguageSwitcher currentLocale={locale} />

        {user ? (
          <>
            <Link
              href="/profile"
              className="group flex items-center gap-2.5 rounded-full border border-border bg-surface py-1 pr-3.5 pl-1.5 text-sm font-medium text-foreground transition-all hover:border-primary/40 hover:bg-surface-muted"
            >
                <UserAvatar
                    name={user.name}
                    email={user.email}
                    image={user.image}
                    size="sm"
                />
              <span className="max-w-[120px] truncate transition-colors group-hover:text-primary">
                {user.name || dict.profile.title}
              </span>
            </Link>

            <form action={logoutUser}>
              <Button variant="outline" size="md" type="submit">
                {dict.nav.logout}
              </Button>
            </form>
          </>
        ) : (
          <Button variant="outline" size="md" href="/login">
            {dict.nav.login}
          </Button>
        )}
      </div>

      <div className="flex w-full items-center justify-end gap-3 md:hidden">
        <LanguageSwitcher currentLocale={locale} />
        <MobileMenu
          user={user}
          locale={locale}
          dict={dict}
          logoutAction={logoutUser}
        />
      </div>
    </header>
  );
}
