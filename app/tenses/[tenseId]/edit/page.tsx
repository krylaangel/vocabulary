import { notFound, redirect } from 'next/navigation';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/mongodb';
import Tenses from '@/models/Tenses';
import { getCurrentUser } from '@/lib/auth-utils';
import { getDictionary } from '@/lib/i18n/locale';
import TenseForm from '@/components/tenses/TenseForm';

interface EditTensePageProps {
    params: Promise<{
        tenseId: string;
    }>;
}

export const dynamic = 'force-dynamic';

export default async function EditTensePage({ params }: EditTensePageProps) {
    const { tenseId } = await params;

    if (!mongoose.Types.ObjectId.isValid(tenseId)) {
        notFound();
    }

    await connectToDatabase();

    const [tense, user, { dict }] = await Promise.all([
        Tenses.findById(tenseId).lean(),
        getCurrentUser(),
        getDictionary(),
    ]);

    if (!user?.isAdmin) {
        redirect(`/tenses/${tenseId}`);
    }

    if (!tense) {
        notFound();
    }

    return (
        <TenseForm
            labels={dict.tenses.form}
            backLabel={dict.tenses.backToList}
            closeAlertLabel={dict.alert.close}
            initialData={{
                id: String(tense._id),
                title: tense.title,
                group: tense.group,
                description: tense.description,
                color: tense.color,
                structure: tense.structure,
                timeSignals: tense.timeSignals,
                examples: tense.examples,
            }}
        />
    );
}
