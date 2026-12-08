import { auth } from '@/auth';
import { loginAsDemo } from '@/lib/actions/auth.actions';
import { getDictionary } from '@/lib/i18n/locale';
import Button from "@/components/ui/Button/Button";

export default async function Home() {
    const session = await auth();
    const user = session?.user;
    const { dict } = await getDictionary();

    return (
        <main className="flex w-full flex-col items-center gap-6 px-6 text-center">

            <h1 className="text-4xl font-semibold tracking-tight text-gradient">{dict.home.title}</h1>
            <p className="max-w-md text-zinc-600 dark:text-zinc-400">
                {dict.home.subtitle}
            </p>

            {!user && (
                <form action={loginAsDemo} className="pt-2">
                    <Button variant={"primary"}
                        type="submit"
                        className="rounded-full border px-6 py-3 text-sm font-medium transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                        {dict.home.demoBtn}
                    </Button>
                </form>
            )}
        </main>
    );
}
