import { notFound } from 'next/navigation';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/mongodb';
import Topic from '@/models/Topic';
import { getDictionary } from '@/lib/i18n/locale';
import TopicForm from "@/components/vocabulary/TopicForm";

interface EditTopicPageProps {
    params: Promise<{
        topicId: string;
    }>;
}

export const dynamic = 'force-dynamic';

export default async function EditTopicPage({ params }: EditTopicPageProps) {
    const { topicId } = await params;

    if (!mongoose.Types.ObjectId.isValid(topicId)) {
        notFound();
    }

    await connectToDatabase();

    const [topic, { dict }] = await Promise.all([
        Topic.findById(topicId).lean(),
        getDictionary(),
    ]);

    if (!topic) {
        notFound();
    }

    return (
        <TopicForm
            labels={dict.vocabulary.form}
            backLabel={dict.vocabulary.backToTopics}
            closeAlertLabel={dict.alert.close}
            initialData={{
                id: topic._id.toString(),
                title: topic.title,
                description: topic.description,
                color: topic.color,
                icon: topic.icon,
            }}
        />
    );
}
