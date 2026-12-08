import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/mongodb';
import Tenses from '@/models/Tenses';
import { getCurrentUser } from '@/lib/auth-utils';
import { createTenseSchema } from '@/lib/validations/tense.schema';

interface RouteContext {
    params: Promise<{ tenseId: string }>;
}

const ServerTenseSchema = createTenseSchema({
    titleMin: 'Назва має містити мінімум 2 символи',
    colorInvalid: 'Некоректний формат кольору HEX',
});

// GET /api/tenses/[tenseId] — Доступно всім
export async function GET(_req: Request, { params }: RouteContext) {
    try {
        const { tenseId } = await params;

        if (!mongoose.Types.ObjectId.isValid(tenseId)) {
            return NextResponse.json({ error: 'Некоректний ID часу' }, { status: 400 });
        }

        await connectToDatabase();
        const tense = await Tenses.findById(tenseId).lean();

        if (!tense) {
            return NextResponse.json({ error: 'Час не знайдено' }, { status: 404 });
        }

        return NextResponse.json(tense, { status: 200 });
    } catch {
        return NextResponse.json({ error: 'Помилка при отриманні' }, { status: 500 });
    }
}

// DELETE /api/tenses/[tenseId] — Тільки для адміністратора
export async function DELETE(_req: Request, { params }: RouteContext) {
    try {
        const user = await getCurrentUser();
        if (!user?.isAdmin) {
            return NextResponse.json({ error: 'Доступ заборонено' }, { status: 403 });
        }

        const { tenseId } = await params;
        if (!mongoose.Types.ObjectId.isValid(tenseId)) {
            return NextResponse.json({ error: 'Некоректний ID часу' }, { status: 400 });
        }

        await connectToDatabase();
        const deletedTense = await Tenses.findByIdAndDelete(tenseId);

        if (!deletedTense) {
            return NextResponse.json({ error: 'Час не знайдено' }, { status: 404 });
        }

        return NextResponse.json(
            { message: 'Час успішно видалено', id: tenseId },
            { status: 200 }
        );
    } catch {
        return NextResponse.json({ error: 'Помилка при видаленні' }, { status: 500 });
    }
}

// PATCH /api/tenses/[tenseId] — Тільки для адміністратора + Zod-валідація
export async function PATCH(req: Request, { params }: RouteContext) {
    try {
        const user = await getCurrentUser();
        if (!user?.isAdmin) {
            return NextResponse.json({ error: 'Доступ заборонено' }, { status: 403 });
        }

        const { tenseId } = await params;
        if (!mongoose.Types.ObjectId.isValid(tenseId)) {
            return NextResponse.json({ error: 'Некоректний ID часу' }, { status: 400 });
        }

        const body: unknown = await req.json();
        const parsed = ServerTenseSchema.partial().safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0]?.message || 'Невалідні дані' },
                { status: 400 }
            );
        }

        await connectToDatabase();
        const updatedTense = await Tenses.findByIdAndUpdate(tenseId, parsed.data, {
            new: true,
            runValidators: true,
        }).lean();

        if (!updatedTense) {
            return NextResponse.json({ error: 'Час не знайдено' }, { status: 404 });
        }

        return NextResponse.json(updatedTense, { status: 200 });
    } catch {
        return NextResponse.json({ error: 'Помилка при оновленні' }, { status: 500 });
    }
}
