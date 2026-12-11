import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Topic, { normalizeTitle } from '@/models/Topic';
import type { CreateTopicInput, TopicsResponse } from '@/types/vocabulary';
import { getCurrentUserId } from '@/lib/auth-utils';
import { DEFAULT_ICON, DEFAULT_TOPIC_COLOR } from "@/lib/constants/vocabulary";

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export async function GET() {
    const userId = await getCurrentUserId();
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await connectToDatabase();

        const topics = await Topic.find({ userId })
            .sort({ updatedAt: -1 })
            .lean();

        return NextResponse.json({ topics } satisfies TopicsResponse);
    } catch (error) {
        console.error('[GET /api/topics]:', error);
        return NextResponse.json(
            { error: 'Failed to load topics' },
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
        const body = (await request.json()) as CreateTopicInput;
        const title = body.title?.trim();

        if (!title || title.length < 2) {
            return NextResponse.json(
                { error: 'Title must be at least 2 characters' },
                { status: 400 }
            );
        }

        await connectToDatabase();

        const normalizedTitle = normalizeTitle(title);
        const exists = await Topic.exists({ userId, normalizedTitle });

        if (exists) {
            return NextResponse.json(
                { error: 'Topic with this title already exists' },
                { status: 409 }
            );
        }

        const color = body.color?.trim();

        const topic = await Topic.create({
            userId,
            title,
            normalizedTitle,
            description: body.description?.trim() ?? '',
            color: color && HEX_COLOR.test(color) ? color : DEFAULT_TOPIC_COLOR,
            icon: body.icon?.trim() || DEFAULT_ICON,
        });

        return NextResponse.json({ topic }, { status: 201 });
    } catch (error) {
        console.error('[POST /api/topics]:', error);
        return NextResponse.json(
            { error: 'Failed to create topic' },
            { status: 500 }
        );
    }
}
