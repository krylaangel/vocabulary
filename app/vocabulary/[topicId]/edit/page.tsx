import { notFound, redirect } from "next/navigation";
import { getDictionary } from "@/lib/i18n/locale";
import { getCurrentUserId } from "@/lib/auth-utils";
import { vocabularyService } from "@/lib/services/vocabulary.service";
import TopicForm from "@/components/vocabulary/TopicForm";

interface EditTopicPageProps {
    params: Promise<{
        topicId: string;
    }>;
}

export default async function EditTopicPage({ params }: EditTopicPageProps) {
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
        <TopicForm
            labels={dict.vocabulary.form}
            backLabel={dict.vocabulary.backToTopics}
            closeAlertLabel={dict.alert.close}
            initialData={topic}
        />
    );
}
