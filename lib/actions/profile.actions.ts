'use server';

import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/mongodb';
import User, { type LanguageLevel } from '@/models/User';
import { getCurrentUser } from '@/lib/auth-utils';

export interface UpdateProfileInput {
    name: string;
    image: string;
    age?: number;
    level: LanguageLevel;
    goal?: string;
}

export async function updateProfileAction(
    data: UpdateProfileInput
): Promise<{ success?: boolean; error?: string }> {
    const sessionUser = await getCurrentUser();
    if (!sessionUser?.email) {
        return { error: 'Необхідна авторизація' };
    }

    try {
        await connectToDatabase();

        const updated = await User.findOneAndUpdate(
            { email: sessionUser.email },
            {
                $set: {
                    name: data.name.trim(),
                    image: data.image,
                    'profile.age': data.age ?? undefined,
                    'profile.level': data.level,
                    'profile.goal': data.goal?.trim() || '',
                },
            },
            { new: true }
        );

        if (!updated) {
            return { error: 'Користувача не знайдено' };
        }

        revalidatePath('/profile');
        revalidatePath('/');
        return { success: true };
    } catch {
        return { error: 'Помилка при збереженні профілю' };
    }
}
