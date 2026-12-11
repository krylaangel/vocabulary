import { z } from 'zod';
import { PARTS_OF_SPEECH, WORD_LEVELS } from '@/lib/constants/vocabulary';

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
    topicsRequired?: string;
}

export function createWordSchema(messages: WordValidationMessages) {
    return z.object({
        word: z.string().trim().min(1, messages.wordRequired),
        transcription: z.string().trim().optional(),
        topics: z
            .array(z.string().min(1))
            .min(1, messages.topicsRequired ?? messages.wordRequired)
            .optional(),
        level: z.enum(WORD_LEVELS),
        meanings: z
            .array(
                z.object({
                    translation: z.string().trim().min(1),
                    partOfSpeech: z.enum(PARTS_OF_SPEECH),
                    example: z.string().trim().optional(),
                    exampleTranslation: z.string().trim().optional(),
                })
            )
            .min(1, messages.meaningRequired),
    });
}
