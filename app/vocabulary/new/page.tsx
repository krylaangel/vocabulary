import { getDictionary } from '@/lib/i18n/locale';
import TopicForm from "@/components/vocabulary/TopicForm";

export default async function NewTopicPage() {
    const { dict } = await getDictionary();

    return (
        <TopicForm
            labels={dict.vocabulary.form}
            backLabel={dict.vocabulary.backToTopics}
            closeAlertLabel={dict.alert.close}
        />
    );
}
