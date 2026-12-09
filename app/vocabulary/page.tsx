import connectToDatabase from "@/lib/mongodb";
import Topic from "@/models/Topic";
import Word from "@/models/Word";
import { getDictionary } from "@/lib/i18n/locale";
import { formatCount } from "@/lib/i18n/pluralize";
import BackLink from "@/components/ui/BackLink/BackLink";
import Typography from "@/components/ui/Typography/Typography";
import Button from "@/components/ui/Button/Button";
import EntityCardGrid from "@/components/ui/EntityCardGrid/EntityCardGrid";
import { deleteTopicAction } from "@/lib/actions/topic.actions";
import DeleteButton from "@/components/ui/Button/DeleteButton";
import { getCurrentUserId } from "@/lib/auth-utils";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function VocabularyPage() {
  await connectToDatabase();
    const userId = await getCurrentUserId();
    if (!userId) redirect("/login");

  const [topics, wordsCount, { locale, dict }] = await Promise.all([
      Topic.find({ userId }).sort({ createdAt: -1 }).lean(),
    Word.countDocuments(),
    getDictionary(),
  ]);

  const t = dict.vocabulary;

  const topicsLabel = formatCount(topics.length, locale, {
    single: t.topicSingle,
    few: t.topicFew,
    many: t.topicMany,
  });

  const wordsLabel = formatCount(wordsCount, locale, {
    single: t.wordSingle,
    few: t.wordFew,
    many: t.wordMany,
  });

  return (
      <main className="container-page">
        <header className="flex flex-col gap-2">
          <BackLink href="/" label={t.back} />

          <Typography variant="h1" color="gradient">
            {t.title}
          </Typography>

          <Typography variant="body-sm" color="muted">
            {topicsLabel} · {wordsLabel}
          </Typography>
        </header>

        <EntityCardGrid
            items={topics.map((topic) => {
              const topicId = topic._id.toString();

              return {
                id: topicId,
                href: `/vocabulary/${topicId}`,
                title: topic.title,
                description: topic.description,
                color: topic.color,
                action: (
                    <DeleteButton
                        variant="ghost"
                        size="xs"
                        onDelete={deleteTopicAction.bind(null, topicId)}
                        closeAlertLabel={dict.alert.close}
                        labels={{
                          trigger: t.deleteTopic,
                          confirmTitle: t.deleteTopicConfirmTitle,
                          confirmDescription: t.deleteTopicConfirmDescription,
                          cancel: t.deleteTopicCancel,
                          submit: t.deleteTopicSubmit,
                          loading: t.deletingTopic,
                          errorFallback: t.deleteTopicError,
                        }}
                    />
                ),
              };
            })}
            emptyTitle={t.emptyTopicsTitle}
            emptySubtitle={t.emptyTopicsSubtitle}
        />

        <div className="flex items-center justify-between gap-4">
          <Button href="/vocabulary/new" variant="primary">
            {t.newTopic}
          </Button>
        </div>
      </main>
  );
}
