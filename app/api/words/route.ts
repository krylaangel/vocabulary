import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/mongodb';
import Word from '@/models/Word';
import { getCurrentUserId } from '@/lib/auth-utils';
import type { CreateWordInput } from '@/types/vocabulary';

type WordFilter = {
    userId: string;
    topics?: string;
    status?: string;
    level?: string;
    word?: { $regex: string; $options: string };
};

export async function GET(request: Request) {
    const userId = await getCurrentUserId();
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await connectToDatabase();

        const { searchParams } = new URL(request.url);
        const topicId = searchParams.get('topicId');
        const status = searchParams.get('status');
        const level = searchParams.get('level');
        const search = searchParams.get('search');

        const filter: WordFilter = { userId };

        if (topicId && mongoose.Types.ObjectId.isValid(topicId)) {
            filter.topics = topicId;
        }
        if (status) filter.status = status;
        if (level) filter.level = level;
        if (search) {
            filter.word = { $regex: search, $options: 'i' };
        }

        const [words, total] = await Promise.all([
            Word.find(filter)
                .populate('topics', 'title color icon')
                .sort({ createdAt: -1 })
                .lean(),
            Word.countDocuments(filter),
        ]);

        return NextResponse.json({ words, total }, { status: 200 });
    } catch (error) {
        const errorMessage =
            error instanceof Error ? error.message : 'Unknown error';

        return NextResponse.json(
            { error: 'Failed to fetch words', details: errorMessage },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    const userId = await getCurrentUserId();
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await connectToDatabase();

        const { searchParams } = new URL(request.url);
        const queryTopicId = searchParams.get('topicId');
        const validQueryTopicId =
            queryTopicId && mongoose.Types.ObjectId.isValid(queryTopicId)
                ? queryTopicId
                : null;

        const body: CreateWordInput | CreateWordInput[] = await request.json();

        const prepareWord = (item: CreateWordInput) => ({
            ...item,
            userId,
            topics:
                item.topics && item.topics.length > 0
                    ? item.topics
                    : validQueryTopicId
                        ? [validQueryTopicId]
                        : [],
        });

        if (Array.isArray(body)) {
            if (body.length === 0) {
                return NextResponse.json(
                    { error: 'Array cannot be empty' },
                    { status: 400 }
                );
            }

            const isValid = body.every(
                (item) => item.word?.trim() && item.meanings && item.meanings.length > 0
            );

            if (!isValid) {
                return NextResponse.json(
                    {
                        error:
                            'Each word must have a word title and at least one meaning',
                    },
                    { status: 400 }
                );
            }

            const newWords = await Word.insertMany(body.map(prepareWord));
            return NextResponse.json(newWords, { status: 201 });
        }

        if (!body.word?.trim() || !body.meanings || body.meanings.length === 0) {
            return NextResponse.json(
                { error: 'Word and at least one meaning are required' },
                { status: 400 }
            );
        }

        const newWord = await Word.create(prepareWord(body));
        return NextResponse.json(newWord, { status: 201 });
    } catch (error) {
        const errorMessage =
            error instanceof Error ? error.message : 'Unknown error';

        return NextResponse.json(
            { error: 'Failed to create word(s)', details: errorMessage },
            { status: 400 }
        );
    }
}
