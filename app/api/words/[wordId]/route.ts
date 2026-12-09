import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/mongodb';
import Word from '@/models/Word';
import { getCurrentUserId } from '@/lib/auth-utils';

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

        if (!mongoose.Types.ObjectId.isValid(wordId)) {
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

        if (!mongoose.Types.ObjectId.isValid(wordId)) {
            return NextResponse.json({ error: 'Invalid Word ID' }, { status: 400 });
        }

        const rawBody = (await request.json()) as Record<string, unknown>;
        const { userId: _ignoredUserId, _id: _ignoredId, ...safeUpdates } = rawBody;

        await connectToDatabase();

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

        if (!mongoose.Types.ObjectId.isValid(wordId)) {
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
