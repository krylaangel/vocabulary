import connectToDatabase from "@/lib/mongodb";
import Topic from "@/models/Topic";
import Word from "@/models/Word";
import { WordLevel, WordMeaning, WordStatus } from "@/types/vocabulary";
import mongoose from "mongoose";
import { DEFAULT_TOPIC_COLOR } from "@/lib/constants/vocabulary";

export interface TopicSummary {
  id: string;
  title: string;
  description: string;
  color: string;
  icon?: string;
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
  status: WordStatus;
  isFavorite: boolean;
  topics: string[];
}

export interface TopicWordResult {
  topic: TopicSummary & { icon?: string };
  wordTopics: (TopicSummary & { icon?: string })[];
  word: WordDetail;
}

export const vocabularyService = {
  async getOverview(userId: string): Promise<VocabularyOverview> {
    await connectToDatabase();

    const [topics, wordsCount] = await Promise.all([
      Topic.find({ userId })
        .select("_id title description color")
        .sort({ updatedAt: -1 })
        .lean(),
      Word.countDocuments({ userId }),
    ]);

    return {
      topics: topics.map((topic) => ({
        id: topic._id.toString(),
        title: topic.title,
        description: topic.description ?? "",
        color: topic.color ?? DEFAULT_TOPIC_COLOR,
        icon: topic.icon,
      })),
      wordsCount,
    };
  },

  async getTopicWithWords(
    topicId: string,
    userId: string,
  ): Promise<TopicDetail | null> {
    if (!mongoose.isValidObjectId(topicId)) {
      return null;
    }

    await connectToDatabase();

    const [topic, words] = await Promise.all([
      Topic.findOne({ _id: topicId, userId }).lean(),
      Word.find({ userId, topics: topicId }).sort({ normalizedWord: 1 }).lean(),
    ]);

    if (!topic) return null;

    return {
      id: topic._id.toString(),
      title: topic.title,
      description: topic.description ?? "",
      color: topic.color ?? DEFAULT_TOPIC_COLOR,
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
    if (!mongoose.isValidObjectId(topicId)) {
      return null;
    }

    await connectToDatabase();
    const topic = await Topic.findOne({ _id: topicId, userId }).lean();
    if (!topic) return null;

    return {
      id: topic._id.toString(),
      title: topic.title,
      description: topic.description ?? "",
      color: topic.color ?? DEFAULT_TOPIC_COLOR,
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
      Word.findOne({ _id: wordId, userId, topics: topicId }).lean(),
    ]);

    if (!topic || !word) return null;
    const wordTopicDocs = await Topic.find({
      _id: { $in: word.topics ?? [] },
      userId,
    })
      .select("_id title description color icon")
      .lean();
    return {
      topic: {
        id: topic._id.toString(),
        title: topic.title,
        description: topic.description ?? "",
        color: topic.color ?? DEFAULT_TOPIC_COLOR,
        icon: topic.icon,
      },
      wordTopics: wordTopicDocs.map((t) => ({
        id: t._id.toString(),
        title: t.title,
        description: t.description ?? "",
        color: t.color ?? DEFAULT_TOPIC_COLOR,
        icon: t.icon,
      })),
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
