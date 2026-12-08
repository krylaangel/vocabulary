'use server';

import mongoose from 'mongoose';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/mongodb';
import Tenses from '@/models/Tenses';
import { getCurrentUser } from '@/lib/auth-utils';

export async function deleteTenseAction(
    tenseId: string
): Promise<{ success?: boolean; error?: string }> {
    const user = await getCurrentUser();
    if (!user?.isAdmin) {
        return { error: 'Доступ заборонено' };
    }

    if (!mongoose.Types.ObjectId.isValid(tenseId)) {
        return { error: 'Некоректний ID часу' };
    }

    try {
        await connectToDatabase();
        const deleted = await Tenses.findByIdAndDelete(tenseId);

        if (!deleted) {
            return { error: 'Час не знайдено' };
        }

        revalidatePath('/tenses');
        return { success: true };
    } catch {
        return { error: 'Помилка при видаленні часу' };
    }
}
