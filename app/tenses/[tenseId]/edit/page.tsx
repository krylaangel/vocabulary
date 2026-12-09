import { notFound, redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth-utils';
import { getDictionary } from '@/lib/i18n/locale';
import TenseForm from '@/components/tenses/TenseForm';
import {tensesService} from "@/lib/services/tenses.service";

interface EditTensePageProps {
    params: Promise<{
        tenseId: string;
    }>;
}

export const dynamic = 'force-dynamic';

export default async function EditTensePage({ params }: EditTensePageProps) {
    const { tenseId } = await params;

    const [tense, user, { dict }] = await Promise.all([
        tensesService.getById(tenseId),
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
            initialData={tense}
        />
    );
}
