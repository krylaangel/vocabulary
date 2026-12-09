import { notFound, redirect } from "next/navigation";
import { getDictionary } from "@/lib/i18n/locale";
import { getCurrentUserId } from "@/lib/auth-utils";
import { vocabularyService } from "@/lib/services/vocabulary.service";
import WordForm from "@/components/vocabulary/WordForm";

interface NewWordPageProps {
  params: Promise<{
    topicId: string;
  }>;
}

export default async function NewWordPage({ params }: NewWordPageProps) {
  const { topicId } = await params;

  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

  const [topic, { dict }] = await Promise.all([
    vocabularyService.getTopicById(topicId, userId),
    getDictionary(),
  ]);

  if (!topic) {
    notFound();
  }

  return (
      <WordForm
          topicId={topic.id}
          labels={dict.vocabulary.wordForm}
          backLabel={dict.vocabulary.backToTopic}
          closeAlertLabel={dict.alert.close}
      />
  );
}
