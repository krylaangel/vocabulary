"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import connectToDatabase from "@/lib/mongodb";
import Topic, { normalizeTitle } from "@/models/Topic";
import Word from "@/models/Word";
import { getCurrentUserId } from "@/lib/auth-utils";
import { createTopicSchema } from "../validations/vocabulary.schema";
import { getDictionary } from "../i18n/locale";

export async function deleteTopicAction(
    topicId: string,
): Promise<{ success?: boolean; error?: string }> {
  const [userId, { dict }] = await Promise.all([
    getCurrentUserId(),
    getDictionary(),
  ]);

  if (!userId) {
    return { error: dict.vocabulary.form.errorDefault };
  }

  if (!mongoose.isValidObjectId(topicId)) {
    return { error: dict.vocabulary.form.errorDefault };
  }

  try {
    await connectToDatabase();

    const deletedTopic = await Topic.findOneAndDelete({ _id: topicId, userId });
    if (!deletedTopic) {
      return { error: dict.vocabulary.form.errorDefault };
    }

    await Word.updateMany(
        { userId, topics: topicId },
        { $pull: { topics: topicId } },
    );

    revalidatePath("/vocabulary");
    revalidatePath("/profile");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("[deleteTopicAction]:", error);
    return { error: dict.vocabulary.form.errorDefault };
  }
}

export async function saveTopicAction(
    data: unknown,
    topicId?: string,
): Promise<{ success?: boolean; error?: string }> {
  const [userId, { dict }] = await Promise.all([
    getCurrentUserId(),
    getDictionary(),
  ]);

  if (!userId) {
    return { error: dict.vocabulary.form.errorDefault };
  }

  const schema = createTopicSchema(dict.vocabulary.form.validation);
  const parsed = schema.safeParse(data);

  if (!parsed.success) {
    return {
      error:
          parsed.error.issues[0]?.message || dict.vocabulary.form.errorDefault,
    };
  }

  try {
    await connectToDatabase();

    const payload = {
      title: parsed.data.title,
      normalizedTitle: normalizeTitle(parsed.data.title),
      description: parsed.data.description ?? "",
      color: parsed.data.color,
      ...(parsed.data.icon ? { icon: parsed.data.icon } : {}),
    };

    if (topicId) {
      if (!mongoose.isValidObjectId(topicId)) {
        return { error: dict.vocabulary.form.errorDefault };
      }

      const duplicate = await Topic.exists({
        userId,
        normalizedTitle: payload.normalizedTitle,
        _id: { $ne: topicId },
      });
      if (duplicate) {
        return { error: dict.vocabulary.form.errorDefault };
      }

      const updated = await Topic.findOneAndUpdate(
          { _id: topicId, userId },
          { $set: payload },
          { runValidators: true },
      );
      if (!updated) {
        return { error: dict.vocabulary.form.errorDefault };
      }

      revalidatePath(`/vocabulary/${topicId}`);
    } else {
      const duplicate = await Topic.exists({
        userId,
        normalizedTitle: payload.normalizedTitle,
      });
      if (duplicate) {
        return { error: dict.vocabulary.form.errorDefault };
      }

      await Topic.create({ ...payload, userId });
    }

    revalidatePath("/vocabulary");
    revalidatePath("/profile");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("[saveTopicAction]:", error);
    return { error: dict.vocabulary.form.errorDefault };
  }
}
