import Link from "next/link";
import {notFound, redirect} from "next/navigation";
import { WordMeaning } from "@/types/vocabulary";
import ImportModal from "@/components/ImportModal";
import Button from "@/components/ui/Button/Button";
import Typography from "@/components/ui/Typography/Typography";
import Icon from "@/components/ui/Icon/Icon";
import { getDictionary } from "@/lib/i18n/locale";
import BackLink from "@/components/ui/BackLink/BackLink";
import {getCurrentUserId} from "@/lib/auth-utils";
import { formatCount } from "@/lib/i18n/pluralize";
import {vocabularyService} from "@/lib/services/vocabulary.service";

export const dynamic = "force-dynamic";

interface VocabularyTopicPageProps {
  params: Promise<{
    topicId: string;
  }>;
}

export default async function VocabularyTopicPage({
                                                    params,
                                                  }: VocabularyTopicPageProps) {
  const { topicId } = await params;
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

  const [topic, { locale, dict }] = await Promise.all([
    vocabularyService.getTopicWithWords(topicId, userId),
    getDictionary(),
  ]);

  if (!topic) {
    notFound();
  }



  const t = dict.vocabulary;
  const topicIdStr = topic.id;

  const wordsLabel = formatCount(topic.words.length, locale, {
    single: t.wordSingle,
    few: t.wordFew,
    many: t.wordMany,
  });

  return (
      <main className="container-page">
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <BackLink href="/vocabulary" label={t.backToTopics} />

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                  variant="outline"
                  size="sm"
                  href={`/vocabulary/${topicIdStr}/edit`}
                  leftIcon={<Icon name="edit" size="xs" />}
              >
                {t.editTopic}
              </Button>

              <Button
                  variant="primary"
                  size="sm"
                  href={`/vocabulary/${topicIdStr}/words/new`}
              >
                {t.newWord}
              </Button>

              <ImportModal
                  apiEndpoint={`/api/words?topicId=${topicIdStr}`}
                  title={t.importWordsTitle}
                  labels={dict.importModal}
                  validationMessages={dict.validation}
                  closeAlertLabel={dict.alert.close}
              />
            </div>
          </div>

          <div className="flex items-center gap-3.5 pt-1">
          <span
              className="h-4 w-4 shrink-0 rounded-full ring-4 ring-surface-muted"
              style={{
                backgroundColor: topic.color || "var(--primary)",
              }}
          />

            <Typography variant="h1" color="gradient">
              {topic.title}
            </Typography>
          </div>

          {topic.description && (
              <Typography variant="subtitle" color="muted">
                {topic.description}
              </Typography>
          )}

          <Typography variant="body-sm" color="muted">
            {wordsLabel}
          </Typography>
        </header>

        {topic.words.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
              <Typography variant="body" color="muted">
                {t.emptyTopicTitle}
              </Typography>

              <Button
                  variant="primary"
                  size="sm"
                  href={`/vocabulary/${topicIdStr}/words/new`}
              >
                {t.emptyTopicAction}
              </Button>
            </div>
        ) : (
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {topic.words.map((word) => {
                const wordIdStr = word.id;

                return (
                    <li
                        key={wordIdStr}
                        className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-2xs backdrop-blur-xs transition-all hover:border-primary/30"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <Link
                                href={`/vocabulary/${topicIdStr}/${wordIdStr}`}
                                className="group inline-flex items-center gap-2 transition-colors hover:text-primary"
                            >
                              <Typography
                                  variant="h3"
                                  as="span"
                                  className="transition-colors group-hover:text-primary"
                              >
                                {word.word}
                              </Typography>
                            </Link>

                            {word.transcription && (
                                <Typography
                                    variant="caption"
                                    color="muted"
                                    as="p"
                                    className="mt-0.5 font-mono"
                                >
                                  {word.transcription}
                                </Typography>
                            )}
                          </div>

                          {word.level && (
                              <span className="shrink-0 rounded-full border border-border bg-surface-muted/80 px-2.5 py-0.5 text-xs font-semibold text-primary">
                        {word.level}
                      </span>
                          )}
                        </div>

                        <div className="mt-4 flex flex-col gap-3.5">
                          {word.meanings.map((meaning: WordMeaning, index: number) => (
                              <div
                                  key={meaning._id?.toString() || index.toString()}
                                  className="border-l-2 border-primary/30 pl-3.5"
                              >
                                <div className="flex flex-wrap items-center gap-2">
                                  <Typography variant="body" className="font-medium">
                                    {meaning.translation}
                                  </Typography>

                                  {meaning.partOfSpeech &&
                                      meaning.partOfSpeech !== "other" && (
                                          <Typography
                                              variant="overline"
                                              color="muted"
                                              className="rounded-md bg-surface-muted px-1.5 py-0.5 text-[10px]"
                                          >
                                            {meaning.partOfSpeech}
                                          </Typography>
                                      )}
                                </div>

                                {meaning.example && (
                                    <Typography variant="body-sm" className="mt-1.5">
                                      {meaning.example}
                                    </Typography>
                                )}

                                {meaning.exampleTranslation && (
                                    <Typography
                                        variant="caption"
                                        color="muted"
                                        as="p"
                                        className="mt-0.5"
                                    >
                                      {meaning.exampleTranslation}
                                    </Typography>
                                )}
                              </div>
                          ))}
                        </div>
                      </div>
                    </li>
                );
              })}
            </ul>
        )}
      </main>
  );
}
