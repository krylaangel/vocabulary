import { Schema, model, models } from 'mongoose';
import {normalizeString} from "@/lib/utils/normalizeString";
import {PARTS_OF_SPEECH, WORD_STATUSES} from "@/lib/constants/vocabulary";
import {WORD_LEVELS} from "@/types/vocabulary";

const wordMeaningSchema = new Schema(
    {
        translation: {
            type: String,
            required: true,
            trim: true,
        },
        partOfSpeech: {
            type: String,
            enum: PARTS_OF_SPEECH,
            default: 'other',
        },
        example: {
            type: String,
            default: '',
            trim: true,
        },
        exampleTranslation: {
            type: String,
            default: '',
            trim: true,
        },
    },
    {
        _id: true,
    }
);

const wordSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        word: {
            type: String,
            required: true,
            trim: true,
        },
        transcription: {
            type: String,
            default: '',
            trim: true,
        },
        meanings: {
            type: [wordMeaningSchema],
            required: true,
            validate: {
                validator: (meanings: unknown[]) => meanings.length > 0,
                message: 'At least one meaning is required',
            },
        },
        level: {
            type: String,
            enum: WORD_LEVELS,
            default: 'B1',
        },
        topics: [
            {
                type: Schema.Types.ObjectId,
                ref: 'Topic',
            },
        ],
        isFavorite: {
            type: Boolean,
            default: false,
        },
        status: {
            type: String,
            enum: WORD_STATUSES,
            default: 'new',
        },
        normalizedWord: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

wordSchema.pre('validate', function () {
    if (this.word) {
        this.normalizedWord = normalizeString(this.word);
    }
});

wordSchema.index({ userId: 1, normalizedWord: 1 });
wordSchema.index({ userId: 1, status: 1 });
wordSchema.index({ userId: 1, topics: 1, status: 1 });
const Word = models.Word || model('Word', wordSchema);

export default Word;
