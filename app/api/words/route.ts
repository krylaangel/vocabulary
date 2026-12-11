import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectToDatabase from "@/lib/mongodb";
import Word from "@/models/Word";
import Topic from "@/models/Topic";
import { getCurrentUserId } from "@/lib/auth-utils";
import type { CreateWordInput } from "@/types/vocabulary";
import { escapeRegex } from "@/lib/utils/escapeRegex";
import {MAX_WORDS_IMPORT_BATCH, WORD_LEVELS_SET, WORD_STATUSES_SET} from "@/lib/constants/vocabulary";
import {normalizeString} from "@/lib/utils/normalizeString";

type WordFilter = {
  userId: string;
  topics?: string;
  status?: string;
  level?: string;
  normalizedWord?: { $regex: string };
};

export async function GET(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const topicId = searchParams.get("topicId");
    const status = searchParams.get("status");
    const level = searchParams.get("level");
    const search = searchParams.get("search");

    const filter: WordFilter = { userId };

    if (topicId && mongoose.isValidObjectId(topicId)) {
      filter.topics = topicId;
    }
    if (status && WORD_STATUSES_SET.has(status)) {
      filter.status = status;
    }
    if (level && WORD_LEVELS_SET.has(level)) {
      filter.level = level;
    }
    if (search?.trim()) {
      filter.normalizedWord = {
        $regex: `^${escapeRegex(normalizeString(search))}`,
      };
    }

    const [words, total] = await Promise.all([
      Word.find(filter)
        .populate("topics", "title color icon")
        .sort({ createdAt: -1 })
        .lean(),
      Word.countDocuments(filter),
    ]);

    return NextResponse.json({ words, total }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/words]:", error);
    return NextResponse.json(
      { error: "Failed to fetch words" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const queryTopicId = searchParams.get("topicId");
    const validQueryTopicId =
      queryTopicId && mongoose.isValidObjectId(queryTopicId)
        ? queryTopicId
        : null;

    const body: CreateWordInput | CreateWordInput[] = await request.json();
    const items = Array.isArray(body) ? body : [body];

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Array cannot be empty" },
        { status: 400 },
      );
    }

    if (items.length > MAX_WORDS_IMPORT_BATCH ) {
      return NextResponse.json(
        { error: `Maximum ${MAX_WORDS_IMPORT_BATCH } words per request` },
        { status: 400 },
      );
    }

    const isValid = items.every(
      (item) =>
        item.word?.trim() &&
        Array.isArray(item.meanings) &&
        item.meanings.length > 0,
    );

    if (!isValid) {
      return NextResponse.json(
        { error: "Each word must have a title and at least one meaning" },
        { status: 400 },
      );
    }

    const requestedTopicIds = new Set<string>();
    if (validQueryTopicId) requestedTopicIds.add(validQueryTopicId);

    for (const item of items) {
      for (const id of item.topics ?? []) {
        if (!mongoose.isValidObjectId(id)) {
          return NextResponse.json(
            { error: "Invalid topic ID" },
            { status: 400 },
          );
        }
        requestedTopicIds.add(id);
      }
    }

    if (requestedTopicIds.size > 0) {
      const ownedCount = await Topic.countDocuments({
        _id: { $in: Array.from(requestedTopicIds) },
        userId,
      });
      if (ownedCount !== requestedTopicIds.size) {
        return NextResponse.json({ error: "Topic not found" }, { status: 404 });
      }
    }

    const prepared = items.map((item) => ({
      word: item.word.trim(),
      normalizedWord: normalizeString(item.word),
      transcription: item.transcription?.trim() ?? "",
      meanings: item.meanings,
      level: item.level && WORD_LEVELS_SET.has(item.level) ? item.level : "B1",
      isFavorite: Boolean(item.isFavorite),
      status:
        item.status && WORD_STATUSES_SET.has(item.status) ? item.status : "new",
      userId,
      topics:
        item.topics && item.topics.length > 0
          ? item.topics
          : validQueryTopicId
            ? [validQueryTopicId]
            : [],
    }));

    if (Array.isArray(body)) {
      const newWords = await Word.insertMany(prepared);
      return NextResponse.json(newWords, { status: 201 });
    }

    const newWord = await Word.create(prepared[0]);
    return NextResponse.json(newWord, { status: 201 });
  } catch (error) {
    console.error("[POST /api/words]:", error);
    return NextResponse.json(
      { error: "Failed to create word(s)" },
      { status: 400 },
    );
  }
}
