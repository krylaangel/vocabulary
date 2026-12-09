import { redirect } from 'next/navigation';
import connectToDatabase from '@/lib/mongodb';
import User, { type LanguageLevel } from '@/models/User';
import Topic from '@/models/Topic';
import Word from '@/models/Word';
import { getCurrentUser } from '@/lib/auth-utils';
import { getDictionary } from '@/lib/i18n/locale';
import BackLink from '@/components/ui/BackLink/BackLink';
import Typography from '@/components/ui/Typography/Typography';
import Alert from '@/components/ui/Alert/Alert';
import ProfileForm from '@/components/profile/ProfileForm';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
    const sessionUser = await getCurrentUser();
    if (!sessionUser?.email) {
        redirect('/login');
    }

    await connectToDatabase();

    const [dbUser, topicsCount, totalWordsCount, learnedWordsCount, { dict }] =
        await Promise.all([
            User.findOne({ email: sessionUser.email }).lean(),
            Topic.countDocuments(),
            Word.countDocuments(),
            Word.countDocuments({ status: 'known' }),
            getDictionary(),
        ]);

    if (!dbUser) {
        redirect('/login');
    }

    const t = dict.profile;
    const isDemo = dbUser.email === 'demo@mydictionary.app';

    return (
        <main className="container-page">
            <header className="flex flex-col gap-2">
                <BackLink href="/public" label={t.back} />

                <Typography variant="h1" color="gradient">
                    {t.title}
                </Typography>

                <Typography variant="subtitle" color="muted">
                    {t.subtitle}
                </Typography>
            </header>

            {isDemo && <Alert variant="info" message={t.demoBanner} />}

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1 rounded-2xl border border-border bg-surface p-5 shadow-2xs backdrop-blur-xs">
                    <Typography variant="overline" color="muted">
                        {t.stats.topics}
                    </Typography>
                    <Typography variant="h2" color="primary">
                        {topicsCount}
                    </Typography>
                </div>

                <div className="flex flex-col gap-1 rounded-2xl border border-border bg-surface p-5 shadow-2xs backdrop-blur-xs">
                    <Typography variant="overline" color="muted">
                        {t.stats.totalWords}
                    </Typography>
                    <Typography variant="h2">{totalWordsCount}</Typography>
                </div>

                <div className="flex flex-col gap-1 rounded-2xl border border-border bg-surface p-5 shadow-2xs backdrop-blur-xs">
                    <Typography variant="overline" color="muted">
                        {t.stats.learnedWords}
                    </Typography>
                    <Typography variant="h2" color="success">
                        {learnedWordsCount}
                    </Typography>
                </div>
            </section>
            <ProfileForm
                initialData={{
                    name: dbUser.name,
                    email: dbUser.email,
                    image: dbUser.image,
                    age: dbUser.profile?.age,
                    level: (dbUser.profile?.level as LanguageLevel) || 'B1',
                    goal: dbUser.profile?.goal,
                }}
                labels={t.form}
                closeAlertLabel={dict.alert.close}
            />
        </main>
    );
}
