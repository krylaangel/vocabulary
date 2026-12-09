'use server';

import mongoose from 'mongoose';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/mongodb';
import Word from '@/models/Word';
import {getCurrentUserId} from "@/lib/auth-utils";

export async function deleteWordAction(
    wordId: string,
    topicId?: string
): Promise<{ success?: boolean; error?: string }> {
    if (!mongoose.isValidObjectId(wordId)) {
        return { error: 'Некоректний ID слова' };
    }

    try {
        await connectToDatabase();
        const userId = await getCurrentUserId();
        if (!userId) return { error: 'Необхідна авторизація' };

        const deleted = await Word.findOneAndDelete({ _id: wordId, userId });

        if (!deleted) {
            return { error: 'Слово не знайдено' };
        }

        revalidatePath('/vocabulary');
        if (topicId && mongoose.isValidObjectId(topicId)) {
            revalidatePath(`/vocabulary/${topicId}`);
        }

        return { success: true };
    } catch {
        return { error: 'Помилка при видаленні слова' };
    }
}
