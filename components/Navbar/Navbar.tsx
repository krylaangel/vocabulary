import Link from "next/link";
import Image from "next/image";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";
import Button from "@/components/ui/Button/Button";
import { logoutUser } from "@/lib/actions/auth.actions";
import { getDictionary } from "@/lib/i18n/locale";
import { auth } from "@/auth";

export async function Navbar() {
  const session = await auth();
  const user = session?.user;
  const { locale, dict } = await getDictionary();

  const initial = (user?.name?.[0] || user?.email?.[0] || "U").toUpperCase();

  return (
    <header className="flex h-24 w-full items-center justify-end gap-6">
      <nav className="flex items-center gap-1 sm:gap-2">
        <Button variant="ghost" size="md" href="/">
          {dict.nav?.home || "Головна"}
        </Button>
        <Button variant="ghost" size="md" href="/tenses">
          {dict.nav.tenses}
        </Button>
        {user && (
          <Button variant="ghost" size="md" href="/vocabulary">
            {dict.nav.vocabulary}
          </Button>
        )}
      </nav>

      <div className="flex items-center gap-3 border-l border-border pl-6">
        <LanguageSwitcher currentLocale={locale} />

        {user ? (
          <>
            <Link
              href="/profile"
              className="group flex items-center gap-2.5 rounded-full border border-border bg-surface py-1 pr-3.5 pl-1.5 text-sm font-medium text-foreground transition-all hover:border-primary/40 hover:bg-surface-muted"
            >
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name || "Avatar"}
                  width={32}
                  height={32}
                  unoptimized
                  className="h-8 w-8 rounded-full bg-surface-muted object-cover"
                />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                  {initial}
                </span>
              )}
              <span className="hidden max-w-[120px] truncate transition-colors group-hover:text-primary sm:inline">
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
    </header>
  );
}
