import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/mongodb';
import Topic from '@/models/Topic';
import Word from '@/models/Word';
import { getCurrentUserId } from '@/lib/auth-utils';

const DEFAULT_COLOR = '#6d28d9';
const DEFAULT_ICON = '📚';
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

        if (!mongoose.Types.ObjectId.isValid(topicId)) {
            return NextResponse.json({ error: 'Invalid topic ID' }, { status: 400 });
        }

        await connectToDatabase();

        const topic = await Topic.findOne({ _id: topicId, userId }).lean();

        if (!topic) {
            return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
        }

        return NextResponse.json({ topic });
    } catch (error) {
        const message =
            error instanceof Error ? error.message : 'Failed to load topic';

        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function PATCH(request: Request, { params }: RouteContext) {
    const userId = await getCurrentUserId();
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { topicId } = await params;

        if (!mongoose.Types.ObjectId.isValid(topicId)) {
            return NextResponse.json({ error: 'Invalid topic ID' }, { status: 400 });
        }

        const body = await request.json();
        const title = body.title?.trim();

        if (!title) {
            return NextResponse.json({ error: 'Title is required' }, { status: 400 });
        }

        await connectToDatabase();

        const exists = await Topic.findOne({
            userId,
            title,
            _id: { $ne: topicId },
        }).lean();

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
                title,
                description: body.description?.trim() ?? '',
                color: color && HEX_COLOR.test(color) ? color : DEFAULT_COLOR,
                icon: body.icon?.trim() || DEFAULT_ICON,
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
        const message =
            error instanceof Error ? error.message : 'Failed to update topic';

        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
    const userId = await getCurrentUserId();
    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { topicId } = await params;

        if (!mongoose.Types.ObjectId.isValid(topicId)) {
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
        const message =
            error instanceof Error ? error.message : 'Failed to delete topic';

        return NextResponse.json({ error: message }, { status: 500 });
    }
}
