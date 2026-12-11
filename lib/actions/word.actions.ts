"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import connectToDatabase from "@/lib/mongodb";
import Word from "@/models/Word";
import Topic from "@/models/Topic";
import { getCurrentUserId } from "@/lib/auth-utils";
import { createWordSchema } from "../validations/vocabulary.schema";
import { getDictionary } from "@/lib/i18n/locale";
import { normalizeString } from "@/lib/utils/normalizeString";

export async function deleteWordAction(
  wordId: string,
  topicId?: string,
): Promise<{ success?: boolean; error?: string }> {
  const [userId, { dict }] = await Promise.all([
    getCurrentUserId(),
    getDictionary(),
  ]);

  if (!userId) {
    return { error: dict.vocabulary.wordForm.errorDefault };
  }

  if (!mongoose.isValidObjectId(wordId)) {
    return { error: dict.vocabulary.wordForm.errorDefault };
  }

  try {
    await connectToDatabase();

    const deleted = await Word.findOneAndDelete({ _id: wordId, userId });

    if (!deleted) {
      return { error: dict.vocabulary.wordForm.errorDefault };
    }

    revalidatePath("/vocabulary");
    revalidatePath("/profile");
    revalidatePath("/");
    if (topicId && mongoose.isValidObjectId(topicId)) {
      revalidatePath(`/vocabulary/${topicId}`);
    }

    return { success: true };
  } catch (error) {
    console.error("[deleteWordAction]:", error);
    return { error: dict.vocabulary.wordForm.errorDefault };
  }
}

export async function saveWordAction(
  data: unknown,
  topicId: string,
  wordId?: string,
): Promise<{ success?: boolean; error?: string }> {
  const [userId, { dict }] = await Promise.all([
    getCurrentUserId(),
    getDictionary(),
  ]);

  if (!userId) {
    return { error: dict.vocabulary.wordForm.errorDefault };
  }

  if (!mongoose.isValidObjectId(topicId)) {
    return { error: dict.vocabulary.wordForm.errorDefault };
  }

  const schema = createWordSchema(dict.vocabulary.wordForm.validation);
  const parsed = schema.safeParse(data);

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ||
        dict.vocabulary.wordForm.errorDefault,
    };
  }
  const requestedTopics =
    parsed.data.topics && parsed.data.topics.length > 0
      ? Array.from(new Set(parsed.data.topics))
      : [topicId];

  if (requestedTopics.some((id) => !mongoose.isValidObjectId(id))) {
    return { error: dict.vocabulary.wordForm.errorDefault };
  }

  const ownedCount = await Topic.countDocuments({
    _id: { $in: requestedTopics },
    userId,
  });

  if (ownedCount !== requestedTopics.length) {
    return { error: dict.vocabulary.wordForm.errorDefault };
  }
  try {
    await connectToDatabase();

    const requestedTopics =
      parsed.data.topics && parsed.data.topics.length > 0
        ? Array.from(new Set(parsed.data.topics))
        : [topicId];

    if (requestedTopics.some((id) => !mongoose.isValidObjectId(id))) {
      return { error: dict.vocabulary.wordForm.errorDefault };
    }

    const ownedCount = await Topic.countDocuments({
      _id: { $in: requestedTopics },
      userId,
    });

    if (ownedCount !== requestedTopics.length) {
      return { error: dict.vocabulary.wordForm.errorDefault };
    }

    const payload = {
      word: parsed.data.word,
      normalizedWord: normalizeString(parsed.data.word),
      transcription: parsed.data.transcription ?? "",
      meanings: parsed.data.meanings,
      level: parsed.data.level,
      topics: requestedTopics,
    };

    if (wordId) {
      if (!mongoose.isValidObjectId(wordId)) {
        return { error: dict.vocabulary.wordForm.errorDefault };
      }

      const updated = await Word.findOneAndUpdate(
        { _id: wordId, userId },
        { $set: payload },
        { runValidators: true },
      );
      if (!updated) {
        return { error: dict.vocabulary.wordForm.errorDefault };
      }

      revalidatePath(`/vocabulary/${topicId}/${wordId}`);
    } else {
      await Word.create({
        ...payload,
        userId,
      });
    }

    for (const id of requestedTopics) {
      revalidatePath(`/vocabulary/${id}`);
    }
    revalidatePath(`/vocabulary/${topicId}`);
    revalidatePath("/vocabulary");
    revalidatePath("/profile");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("[saveWordAction]:", error);
    return { error: dict.vocabulary.wordForm.errorDefault };
  }
}
