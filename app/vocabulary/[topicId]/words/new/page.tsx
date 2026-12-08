
import { notFound } from 'next/navigation';
import mongoose from 'mongoose';
import { getDictionary } from '@/lib/i18n/locale';
import WordForm from '@/components/vocabulary/WordForm';

interface NewWordPageProps {
  params: Promise<{
    topicId: string;
  }>;
}

export default async function NewWordPage({ params }: NewWordPageProps) {
  const { topicId } = await params;

  if (!mongoose.Types.ObjectId.isValid(topicId)) {
    notFound();
  }

  const { dict } = await getDictionary();

  return (
    <WordForm
      topicId={topicId}
      labels={dict.vocabulary.wordForm}
      backLabel={dict.vocabulary.backToTopic}
      closeAlertLabel={dict.alert.close}
    />
  );
}