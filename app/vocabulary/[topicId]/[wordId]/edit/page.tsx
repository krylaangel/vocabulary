import {notFound, redirect} from 'next/navigation';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/mongodb';
import Topic from '@/models/Topic';
import Word from '@/models/Word';
import { getDictionary } from '@/lib/i18n/locale';
import type { WordMeaning } from '@/types/vocabulary';
import WordForm from '@/components/vocabulary/WordForm';
import {getCurrentUserId} from "@/lib/auth-utils";

interface EditWordPageProps {
    params: Promise<{
        topicId: string;
        wordId: string;
    }>;
}

export const dynamic = 'force-dynamic';

export default async function EditWordPage({ params }: EditWordPageProps) {
    const { topicId, wordId } = await params;

    if (
        !mongoose.isValidObjectId(topicId) ||
        !mongoose.isValidObjectId(wordId)
    ) {
        notFound();
    }

    await connectToDatabase();
    const userId = await getCurrentUserId();
    if (!userId) redirect("/login");

    const [topic, word, { dict }] = await Promise.all([
        Topic.findOne({ _id: topicId, userId }).lean(),
        Word.findOne({ _id: wordId, topics: topicId, userId }).lean(),
        getDictionary(),
    ]);

    if (!topic || !word) {
        notFound();
    }

    return (
        <WordForm
            topicId={topicId}
            labels={dict.vocabulary.wordForm}
            backLabel={dict.vocabulary.backToWord}
            closeAlertLabel={dict.alert.close}
            initialData={{
                id: word._id.toString(),
                word: word.word,
                transcription: word.transcription,
                level: word.level,
                meanings: (word.meanings ?? []).map((m: WordMeaning) => ({
                    translation: m.translation,
                    partOfSpeech: m.partOfSpeech,
                    example: m.example,
                    exampleTranslation: m.exampleTranslation,
                })),
                topics: (word.topics ?? []).map((t: mongoose.Types.ObjectId) =>
                    t.toString()
                ),
            }}
        />
    );
}
