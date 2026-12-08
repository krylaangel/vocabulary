'use server';

import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { AuthError } from 'next-auth';
import connectToDatabase from '@/lib/mongodb';
import User, { LanguageLevel } from '@/models/User';
import { auth, signIn, signOut } from '@/auth';

export interface ActionResult {
    success?: boolean;
    error?: string;
}

const RegisterSchema = z.object({
    name: z.string().min(2, "Ім'я має містити щонайменше 2 символи"),
    email: z.email('Введіть коректну електронну пошту'),
    password: z.string().min(6, 'Пароль має містити щонайменше 6 символів'),
});

const OnboardingSchema = z.object({
    image: z.url('Некоректне посилання на фото').optional().or(z.literal('')),
    age: z.number().min(5, 'Мінімальний вік — 5 років').max(120, 'Некоректний вік').optional(),
    level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
    goal: z.string().max(100, 'Максимум 100 символів').optional(),
});


// 1. Реєстрація за Email + Пароль
export async function registerUser(formData: FormData): Promise<ActionResult> {
    const parsed = RegisterSchema.safeParse({
        name: formData.get('name'),
        email: formData.get('email'),
        password: formData.get('password'),
    });

    if (!parsed.success) {
        return { error: parsed.error.issues[0].message };
    }

    await connectToDatabase();

    const existingUser = await User.findOne({ email: parsed.data.email });
    if (existingUser) {
        return { error: 'Користувач із такою поштою вже існує' };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 10);

    await User.create({
        name: parsed.data.name,
        email: parsed.data.email,
        password: hashedPassword,
        isOnboarded: false,
    });

    await signIn('credentials', {
        email: parsed.data.email,
        password: parsed.data.password,
        redirect: false,
    });

    return { success: true };
}

// 2. Вхід за Email + Пароль
export async function loginWithCredentials(formData: FormData): Promise<ActionResult> {
    try {
        await signIn('credentials', {
            email: formData.get('email'),
            password: formData.get('password'),
            redirect: false,
        });
        return { success: true };
    } catch (error) {
        if (error instanceof AuthError) {
            return { error: 'Невірна електронна пошта або пароль' };
        }
        throw error;
    }
}

// 3. Демо-вхід в 1 клік
export async function loginAsDemo(): Promise<void> {
    await signIn('demo', { redirectTo: '/vocabulary' });
}

// 4. Вихід з акаунту
export async function logoutUser(): Promise<void> {
    await signOut({ redirectTo: '/login' });
}

// 5. Збереження анкети на /onboarding
export interface OnboardingPayload {
    image?: string;
    age?: number;
    level?: LanguageLevel;
    goal?: string;
    skip?: boolean;
}

export async function completeOnboarding(data: OnboardingPayload): Promise<ActionResult> {
    const session = await auth();
    if (!session?.user?.id) {
        return { error: 'Користувач не авторизований' };
    }

    await connectToDatabase();

    if (data.skip) {
        await User.findByIdAndUpdate(session.user.id, { isOnboarded: true });
        return { success: true };
    }

    const parsed = OnboardingSchema.safeParse(data);
    if (!parsed.success) {
        return { error: parsed.error.issues[0].message };
    }

    await User.findByIdAndUpdate(session.user.id, {
        isOnboarded: true,
        ...(parsed.data.image ? { image: parsed.data.image } : {}),
        'profile.age': parsed.data.age,
        'profile.level': parsed.data.level,
        'profile.goal': parsed.data.goal,
    });

    return { success: true };
}
