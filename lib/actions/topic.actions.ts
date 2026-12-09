"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import connectToDatabase from "@/lib/mongodb";
import Topic from "@/models/Topic";
import Word from "@/models/Word";
import { getCurrentUserId } from "@/lib/auth-utils";
import { createTopicSchema } from "../validations/vocabulary.schema";
import { getDictionary } from "../i18n/locale";

export async function deleteTopicAction(
  topicId: string,
): Promise<{ success?: boolean; error?: string }> {
  if (!mongoose.Types.ObjectId.isValid(topicId)) {
    return { error: "Некоректний ID теми" };
  }

  try {
    await connectToDatabase();

    const userId = await getCurrentUserId();
    if (!userId) return { error: "Необхідна авторизація" };

    const deletedTopic = await Topic.findOneAndDelete({ _id: topicId, userId });
    if (!deletedTopic) {
      return { error: "Тему не знайдено" };
    }
    await Word.updateMany(
      { userId, topics: topicId },
      { $pull: { topics: topicId } },
    );

    revalidatePath("/vocabulary");
    return { success: true };
  } catch {
    return { error: "Помилка при видаленні теми" };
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

  if (!userId) return { error: "Не авторизовано" };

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

    if (topicId) {
      if (!mongoose.Types.ObjectId.isValid(topicId)) {
        return { error: "Некоректний ID теми" };
      }

      const updated = await Topic.findOneAndUpdate(
        { _id: topicId, userId },
        parsed.data,
      );
      if (!updated) {
        return { error: "Тему не знайдено" };
      }

      revalidatePath(`/vocabulary/${topicId}`);
    } else {
      await Topic.create({ ...parsed.data, userId });
    }

    revalidatePath("/vocabulary");
    return { success: true };
  } catch {
    return { error: dict.vocabulary.form.errorDefault };
  }
}
