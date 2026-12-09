'use server';

import mongoose from 'mongoose';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/mongodb';
import Word from '@/models/Word';
import { getCurrentUserId } from "@/lib/auth-utils";
import { createWordSchema } from '../validations/vocabulary.schema';
import {getDictionary} from "@/lib/i18n/locale";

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
export async function saveWordAction(
    data: unknown,
    topicId: string,
    wordId?: string,
): Promise<{ success?: boolean; error?: string }> {
    const [userId, { dict }] = await Promise.all([
        getCurrentUserId(),
        getDictionary(),
    ]);

    if (!userId) return { error: "Не авторизовано" };

    const schema = createWordSchema(dict.vocabulary.wordForm.validation);
    const parsed = schema.safeParse(data);

    if (!parsed.success) {
        return {
            error:
                parsed.error.issues[0]?.message || dict.vocabulary.wordForm.errorDefault,
        };
    }

    try {
        await connectToDatabase();

        if (wordId) {
            if (!mongoose.Types.ObjectId.isValid(wordId)) {
                return { error: "Некоректний ID слова" };
            }

            const updated = await Word.findOneAndUpdate(
                { _id: wordId, userId },
                parsed.data,
            );
            if (!updated) {
                return { error: "Слово не знайдено" };
            }

            revalidatePath(`/vocabulary/${topicId}/${wordId}`);
        } else {
            await Word.create({
                ...parsed.data,
                topics: [topicId],
                userId,
            });
        }

        revalidatePath(`/vocabulary/${topicId}`);
        revalidatePath("/vocabulary");
        return { success: true };
    } catch {
        return { error: dict.vocabulary.wordForm.errorDefault };
    }
}
