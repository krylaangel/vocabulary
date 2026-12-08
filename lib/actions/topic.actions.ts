'use server';

import mongoose from 'mongoose';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/mongodb';
import Topic from '@/models/Topic';
import Word from '@/models/Word';

export async function deleteTopicAction(
    topicId: string
): Promise<{ success?: boolean; error?: string }> {
    if (!mongoose.Types.ObjectId.isValid(topicId)) {
        return { error: 'Некоректний ID теми' };
    }

    try {
        await connectToDatabase();

        const deletedTopic = await Topic.findByIdAndDelete(topicId);
        if (!deletedTopic) {
            return { error: 'Тему не знайдено' };
        }

        await Word.updateMany(
            { topics: topicId },
            { $pull: { topics: topicId } }
        );

        revalidatePath('/vocabulary');
        return { success: true };
    } catch {
        return { error: 'Помилка при видаленні теми' };
    }
}
