import connectToDatabase from "@/lib/mongodb";
import Tenses from "@/models/Tenses";
import mongoose from "mongoose";

export interface TenseSummary {
  id: string;
  title: string;
  description: string;
  color: string;
}

export interface TenseDetail extends TenseSummary {
  group: "Present" | "Past" | "Future";
  structure: {
    positive: string;
    negative: string;
    question: string;
  };
  timeSignals: string[];
  examples: string[];
}

export const tensesService = {
  async getAll(): Promise<TenseSummary[]> {
    await connectToDatabase();

    const tenses = await Tenses.find({})
      .select("_id title description color")
      .sort({ createdAt: -1 })
      .lean();

    return tenses.map((tense) => ({
      id: tense._id.toString(),
      title: tense.title,
      description: tense.description,
      color: tense.color,
    }));
  },
  async getById(id: string): Promise<TenseDetail | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }

    await connectToDatabase();
    const tense = await Tenses.findById(id).lean();
    if (!tense) {
      return null;
    }
    return {
      id: tense._id.toString(),
      title: tense.title,
      group: tense.group,
      description: tense.description ?? "",
      color: tense.color ?? "#6d28d9",
      structure: {
        positive: tense.structure?.positive ?? "",
        negative: tense.structure?.negative ?? "",
        question: tense.structure?.question ?? "",
      },
      timeSignals: tense.timeSignals ?? [],
      examples: tense.examples ?? [],
    };
  },
};
