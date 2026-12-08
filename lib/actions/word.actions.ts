'use server';

import mongoose from 'mongoose';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/mongodb';
import Word from '@/models/Word';

export async function deleteWordAction(
    wordId: string,
    topicId?: string
): Promise<{ success?: boolean; error?: string }> {
    if (!mongoose.isValidObjectId(wordId)) {
        return { error: 'Некоректний ID слова' };
    }

    try {
        await connectToDatabase();

        const deleted = await Word.findByIdAndDelete(wordId);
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
