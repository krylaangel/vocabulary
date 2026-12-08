import LanguageSwitcher from "@/components/ui/LanguageSwitcher";
import Button from "@/components/ui/Button/Button";
import { logoutUser } from "@/lib/actions/auth.actions";
import { getDictionary } from "@/lib/i18n/locale";
import { auth } from "@/auth";

export async function Navbar() {
    const session = await auth();
    const user = session?.user;
    const { locale, dict } = await getDictionary();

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
                    <>
                        <Button variant="ghost" size="md" href="/vocabulary">
                            {dict.nav.vocabulary}
                        </Button>

                    </>
                )}
            </nav>

            <div className="flex items-center gap-3 border-l border-border pl-6">
                <LanguageSwitcher currentLocale={locale} />

                {user ? (
                    <form action={logoutUser}>
                        <Button variant="outline" size="md" type="submit">
                            {dict.nav.logout}
                        </Button>
                    </form>
                ) : (
                    <Button variant="outline" size="md" href="/login">
                        {dict.nav.login}
                    </Button>
                )}
            </div>
        </header>
    );
}
