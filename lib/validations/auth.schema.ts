import { z } from 'zod';

export interface RegisterValidationMessages {
    nameMin: string;
    emailInvalid: string;
    passwordMin: string;
}

export function createRegisterSchema(messages: RegisterValidationMessages) {
    return z.object({
        name: z.string().trim().min(2, messages.nameMin),
        email: z.email(messages.emailInvalid),
        password: z.string().min(6, messages.passwordMin),
    });
}
export interface OnboardingValidationMessages {
    ageRange: string;
    goalMax: string;
}

export function createOnboardingSchema(messages: OnboardingValidationMessages) {
    return z.object({
        age: z
            .string()
            .trim()
            .optional()
            .refine(
                (val) => !val || (!Number.isNaN(Number(val)) && Number(val) >= 5 && Number(val) <= 120),
                { message: messages.ageRange }
            ),
        goal: z.string().trim().max(150, messages.goalMax).optional(),
    });
}
export interface LoginValidationMessages {
    emailInvalid: string;
    passwordRequired: string;
}

export function createLoginSchema(messages: LoginValidationMessages) {
    return z.object({
        email: z.email(messages.emailInvalid),
        password: z.string().min(1, messages.passwordRequired),
    });
}
export interface ProfileValidationMessages {
    nameMin: string;
    ageRange: string;
    goalMax: string;
}

export function createProfileSchema(messages: ProfileValidationMessages) {
    return z.object({
        name: z.string().trim().min(2, messages.nameMin),
        age: z
            .string()
            .trim()
            .optional()
            .refine(
                (val) => !val || (!Number.isNaN(Number(val)) && Number(val) >= 5 && Number(val) <= 120),
                { message: messages.ageRange }
            ),
        goal: z.string().trim().max(150, messages.goalMax).optional(),
    });
}
