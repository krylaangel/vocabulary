import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/mongodb';
import Word from '@/models/Word';
import Topic from "@/models/Topic";
import { getCurrentUserId } from '@/lib/auth-utils';
import {normalizeString} from "@/lib/utils/normalizeString";
import {ALLOWED_WORD_UPDATE_FIELDS_SET} from "@/lib/constants/vocabulary";

interface RouteParams {
    params: Promise<{
        wordId: string;
    }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
    const userId = await getCurrentUserId();
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { wordId } = await params;

        if (!mongoose.isValidObjectId(wordId)) {
            return NextResponse.json({ error: 'Invalid Word ID' }, { status: 400 });
        }

        await connectToDatabase();

        const word = await Word.findOne({ _id: wordId, userId })
            .populate('topics', 'title color icon')
            .lean();

        if (!word) {
            return NextResponse.json({ error: 'Word not found' }, { status: 404 });
        }

        return NextResponse.json(word, { status: 200 });
    } catch (error) {
        const details = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json(
            { error: 'Failed to fetch word', details },
            { status: 500 }
        );
    }
}

export async function PATCH(request: Request, { params }: RouteParams) {
    const userId = await getCurrentUserId();
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { wordId } = await params;

        if (!mongoose.isValidObjectId(wordId)) {
            return NextResponse.json({ error: 'Invalid Word ID' }, { status: 400 });
        }

        const rawBody = (await request.json()) as Record<string, unknown>;
        const safeUpdates: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(rawBody)) {
            if (ALLOWED_WORD_UPDATE_FIELDS_SET.has(key)) {
                safeUpdates[key] = value;
            }
        }

        if (typeof safeUpdates.word === 'string') {
            const trimmed = safeUpdates.word.trim();
            if (!trimmed) {
                return NextResponse.json({ error: 'Word cannot be empty' }, { status: 400 });
            }
            safeUpdates.word = trimmed;
            safeUpdates.normalizedWord = normalizeString(trimmed);
        }
        await connectToDatabase();
        if (Array.isArray(safeUpdates.topics)) {
            const topicIds = safeUpdates.topics as string[];
            if (topicIds.some((id) => !mongoose.isValidObjectId(id))) {
                return NextResponse.json({ error: 'Invalid topic ID' }, { status: 400 });
            }
            const ownedCount = await Topic.countDocuments({
                _id: { $in: topicIds },
                userId,
            });
            if (ownedCount !== topicIds.length) {
                return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
            }
        }

        const updatedWord = await Word.findOneAndUpdate(
            { _id: wordId, userId },
            { $set: safeUpdates },
            { new: true, runValidators: true }
        )
            .populate('topics', 'title color icon')
            .lean();

        if (!updatedWord) {
            return NextResponse.json({ error: 'Word not found' }, { status: 404 });
        }

        return NextResponse.json(updatedWord, { status: 200 });
    } catch (error) {
        const details = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json(
            { error: 'Failed to update word', details },
            { status: 400 }
        );
    }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
    const userId = await getCurrentUserId();
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { wordId } = await params;

        if (!mongoose.isValidObjectId(wordId)) {
            return NextResponse.json({ error: 'Invalid Word ID' }, { status: 400 });
        }

        await connectToDatabase();

        const deletedWord = await Word.findOneAndDelete({ _id: wordId, userId });

        if (!deletedWord) {
            return NextResponse.json({ error: 'Word not found' }, { status: 404 });
        }

        return NextResponse.json(
            { message: 'Word deleted successfully', id: wordId },
            { status: 200 }
        );
    } catch (error) {
        const details = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json(
            { error: 'Failed to delete word', details },
            { status: 500 }
        );
    }
}
