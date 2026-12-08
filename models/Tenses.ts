import mongoose, { Schema, model, models } from 'mongoose';

export interface ITenses {
    title: string;
    group: string;
    color?: string;
    structure: {
        positive: string;
        negative: string;
        question: string;
    };
    usage: string[];
    timeSignals: string[];
    examples: string[];
    createdAt?: Date;
}

const TensesSchema = new Schema<ITenses>(
    {
        title: { type: String, required: true },
        group: { type: String, required: true, enum: ['Present', 'Past', 'Future'] },
        color: { type: String, trim: true, default: '#6d28d9' },
        structure: {
            positive: { type: String, required: true },
            negative: { type: String, required: true },
            question: { type: String, required: true },
        },
        usage: [{ type: String }],
        timeSignals: [{ type: String }],
        examples: [{ type: String }],
    },
    { timestamps: true }
);

export default models.Tenses || model<ITenses>('Tenses', TensesSchema);