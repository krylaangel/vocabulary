import { z } from 'zod';

export interface TopicValidationMessages {
    titleMin: string;
    colorInvalid: string;
}

export function createTopicSchema(messages: TopicValidationMessages) {
    return z.object({
        title: z.string().trim().min(2, messages.titleMin),
        description: z.string().trim().optional(),
        color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, messages.colorInvalid),
        icon: z.string().trim().max(10).optional(),
    });
}
export interface WordValidationMessages {
    wordRequired: string;
    meaningRequired: string;
}

export function createWordSchema(messages: WordValidationMessages) {
    return z.object({
        word: z.string().trim().min(1, messages.wordRequired),
        transcription: z.string().trim().optional(),
        level: z.string().min(1),
        meanings: z
            .array(
                z.object({
                    translation: z.string().trim().min(1),
                    partOfSpeech: z.string(),
                    example: z.string().trim().optional(),
                    exampleTranslation: z.string().trim().optional(),
                })
            )
            .min(1, messages.meaningRequired),
    });
}
