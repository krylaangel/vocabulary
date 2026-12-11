import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/mongodb';
import Topic, { normalizeTitle } from '@/models/Topic';
import Word from '@/models/Word';
import { getCurrentUserId } from '@/lib/auth-utils';
import { DEFAULT_ICON, DEFAULT_TOPIC_COLOR } from "@/lib/constants/vocabulary";

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

interface RouteContext {
    params: Promise<{
        topicId: string;
    }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
    const userId = await getCurrentUserId();
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { topicId } = await params;

        if (!mongoose.isValidObjectId(topicId)) {
            return NextResponse.json({ error: 'Invalid topic ID' }, { status: 400 });
        }

        await connectToDatabase();

        const topic = await Topic.findOne({ _id: topicId, userId }).lean();

        if (!topic) {
            return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
        }

        return NextResponse.json({ topic });
    } catch (error) {
        console.error('[GET /api/topics/[topicId]]:', error);
        return NextResponse.json(
            { error: 'Failed to load topic' },
            { status: 500 }
        );
    }
}

export async function PATCH(request: Request, { params }: RouteContext) {
    const userId = await getCurrentUserId();
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { topicId } = await params;

        if (!mongoose.isValidObjectId(topicId)) {
            return NextResponse.json({ error: 'Invalid topic ID' }, { status: 400 });
        }

        const body = await request.json();
        const title = body.title?.trim();

        if (!title || title.length < 2) {
            return NextResponse.json(
                { error: 'Title must be at least 2 characters' },
                { status: 400 }
            );
        }

        await connectToDatabase();

        const normalizedTitle = normalizeTitle(title);

        const exists = await Topic.exists({
            userId,
            normalizedTitle,
            _id: { $ne: topicId },
        });

        if (exists) {
            return NextResponse.json(
                { error: 'Topic with this title already exists' },
                { status: 409 }
            );
        }

        const color = body.color?.trim();

        const topic = await Topic.findOneAndUpdate(
            { _id: topicId, userId },
            {
                $set: {
                    title,
                    normalizedTitle,
                    description: body.description?.trim() ?? '',
                    color: color && HEX_COLOR.test(color) ? color : DEFAULT_TOPIC_COLOR,
                    icon: body.icon?.trim() || DEFAULT_ICON,
                },
            },
            {
                new: true,
                runValidators: true,
            }
        ).lean();

        if (!topic) {
            return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
        }

        return NextResponse.json({ topic });
    } catch (error) {
        console.error('[PATCH /api/topics/[topicId]]:', error);
        return NextResponse.json(
            { error: 'Failed to update topic' },
            { status: 500 }
        );
    }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
    const userId = await getCurrentUserId();
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { topicId } = await params;

        if (!mongoose.isValidObjectId(topicId)) {
            return NextResponse.json({ error: 'Invalid topic ID' }, { status: 400 });
        }

        await connectToDatabase();

        const topic = await Topic.findOneAndDelete({ _id: topicId, userId });

        if (!topic) {
            return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
        }

        await Word.updateMany(
            { userId, topics: topicId },
            { $pull: { topics: topicId } }
        );

        return NextResponse.json({
            message: 'Topic deleted successfully',
        });
    } catch (error) {
        console.error('[DELETE /api/topics/[topicId]]:', error);
        return NextResponse.json(
            { error: 'Failed to delete topic' },
            { status: 500 }
        );
    }
}
