import { notFound, redirect } from "next/navigation";
import { getDictionary } from "@/lib/i18n/locale";
import { getCurrentUserId } from "@/lib/auth-utils";
import { vocabularyService } from "@/lib/services/vocabulary.service";
import WordForm from "@/components/vocabulary/WordForm";

interface EditWordPageProps {
  params: Promise<{
    topicId: string;
    wordId: string;
  }>;
}

export default async function EditWordPage({ params }: EditWordPageProps) {
  const { topicId, wordId } = await params;

  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

    const [result, overview, { dict }] = await Promise.all([
    vocabularyService.getWordInTopic(topicId, wordId, userId),
    vocabularyService.getOverview(userId),
    getDictionary(),
  ]);

  if (!result) {
    notFound();
  }

  return (
    <WordForm
      topicId={result.topic.id}
      labels={dict.vocabulary.wordForm}
      backLabel={dict.vocabulary.backToWord}
      closeAlertLabel={dict.alert.close}
      initialData={result.word}
      availableTopics={overview.topics}
    />
  );
}
