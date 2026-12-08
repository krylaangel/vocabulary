import { z } from 'zod';

export interface ImportValidationMessages {
    emptyArray: string;
    expectedObjectOrArray: string;
}

const JsonRecordSchema = z.record(z.string(), z.unknown());

export function createImportPayloadSchema(messages: ImportValidationMessages) {
    return z
        .union(
            [
                JsonRecordSchema,
                z.array(JsonRecordSchema).min(1, messages.emptyArray),
            ],
            {
                error: messages.expectedObjectOrArray,
            }
        )
        .transform((val) => (Array.isArray(val) ? val : [val]));
}

export interface TenseValidationMessages {
    titleMin: string;
    colorInvalid: string;
}

export function createTenseSchema(messages: TenseValidationMessages) {
    return z.object({
        title: z.string().trim().min(2, messages.titleMin),
        group: z.enum(['Present', 'Past', 'Future']),
        description: z.string().trim().optional(),
        color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, messages.colorInvalid),
        structure: z.object({
            positive: z.string().trim().optional(),
            negative: z.string().trim().optional(),
            question: z.string().trim().optional(),
        }),
        timeSignals: z.array(z.string()),
        examples: z.array(z.string()),
    });
}
