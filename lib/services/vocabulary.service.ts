import connectToDatabase from "@/lib/mongodb";
import Topic from "@/models/Topic";
import Word from "@/models/Word";
import { WordLevel, WordMeaning } from "@/types/vocabulary";
import mongoose from "mongoose";

export interface TopicSummary {
    id: string;
    title: string;
    description: string;
    color: string;
}

export interface VocabularyOverview {
    topics: TopicSummary[];
    wordsCount: number;
}

export interface WordSummary {
    id: string;
    word: string;
    transcription?: string;
    level: WordLevel;
    meanings: WordMeaning[];
}

export interface TopicDetail extends TopicSummary {
    icon?: string;
    words: WordSummary[];
}

export interface WordDetail extends WordSummary {
    status: "new" | "learning" | "learned";
    isFavorite: boolean;
    topics: string[];
}

export interface TopicWordResult {
    topic: TopicSummary & { icon?: string };
    word: WordDetail;
}

export const vocabularyService = {
    async getOverview(userId: string): Promise<VocabularyOverview> {
        await connectToDatabase();

        const [topics, wordsCount] = await Promise.all([
            Topic.find({ userId })
                .select("_id title description color")
                .sort({ createdAt: -1 })
                .lean(),
            Word.countDocuments({ userId }),
        ]);

        return {
            topics: topics.map((topic) => ({
                id: topic._id.toString(),
                title: topic.title,
                description: topic.description ?? "",
                color: topic.color ?? "#6d28d9",
            })),
            wordsCount,
        };
    },

    async getTopicWithWords(
        topicId: string,
        userId: string,
    ): Promise<TopicDetail | null> {
        if (!mongoose.Types.ObjectId.isValid(topicId)) {
            return null;
        }

        await connectToDatabase();

        const [topic, words] = await Promise.all([
            Topic.findOne({ _id: topicId, userId }).lean(),
            Word.find({ topics: topicId, userId }).sort({ word: 1 }).lean(),
        ]);

        if (!topic) return null;

        return {
            id: topic._id.toString(),
            title: topic.title,
            description: topic.description ?? "",
            color: topic.color ?? "#6d28d9",
            icon: topic.icon,
            words: words.map((w) => ({
                id: w._id.toString(),
                word: w.word,
                transcription: w.transcription,
                level: (w.level as WordLevel) || "B1",
                meanings: (w.meanings ?? []).map((m: WordMeaning) => ({
                    ...m,
                    _id: m._id?.toString(),
                })),
            })),
        };
    },

    async getTopicById(
        topicId: string,
        userId: string,
    ): Promise<(TopicSummary & { icon?: string }) | null> {
        if (!mongoose.Types.ObjectId.isValid(topicId)) {
            return null;
        }

        await connectToDatabase();
        const topic = await Topic.findOne({ _id: topicId, userId }).lean();
        if (!topic) return null;

        return {
            id: topic._id.toString(),
            title: topic.title,
            description: topic.description ?? "",
            color: topic.color ?? "#6d28d9",
            icon: topic.icon,
        };
    },

    async getWordInTopic(
        topicId: string,
        wordId: string,
        userId: string,
    ): Promise<TopicWordResult | null> {
        if (
            !mongoose.isValidObjectId(topicId) ||
            !mongoose.isValidObjectId(wordId)
        ) {
            return null;
        }

        await connectToDatabase();

        const [topic, word] = await Promise.all([
            Topic.findOne({ _id: topicId, userId }).lean(),
            Word.findOne({ _id: wordId, topics: topicId, userId }).lean(),
        ]);

        if (!topic || !word) return null;

        return {
            topic: {
                id: topic._id.toString(),
                title: topic.title,
                description: topic.description ?? "",
                color: topic.color ?? "#6d28d9",
                icon: topic.icon,
            },
            word: {
                id: word._id.toString(),
                word: word.word,
                transcription: word.transcription,
                level: (word.level as WordLevel) || "B1",
                status: word.status || "new",
                isFavorite: Boolean(word.isFavorite),
                topics: (word.topics ?? []).map((t: mongoose.Types.ObjectId) =>
                    t.toString(),
                ),
                meanings: (word.meanings ?? []).map((m: WordMeaning) => ({
                    ...m,
                    _id: m._id?.toString(),
                })),
            },
        };
    },
};
