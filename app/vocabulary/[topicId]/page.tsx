import Link from "next/link";
import { notFound } from "next/navigation";
import mongoose from "mongoose";

import connectToDatabase from "@/lib/mongodb";
import Topic from "@/models/Topic";
import Word from "@/models/Word";
import { WordMeaning } from "@/types/vocabulary";
import ImportModal from "@/components/ImportModal";
import Button from "@/components/ui/Button/Button";
import Typography from "@/components/ui/Typography/Typography";
import Icon from "@/components/ui/Icon/Icon";
import { getDictionary } from "@/lib/i18n/locale";
import type { Locale } from "@/lib/i18n/get-dictionary";

export const dynamic = "force-dynamic";

interface VocabularyTopicPageProps {
  params: Promise<{
    topicId: string;
  }>;
}

function formatWordsCount(
    count: number,
    locale: Locale,
    labels: { wordSingle: string; wordFew: string; wordMany: string }
) {
  if (locale === "en") {
    return `${count} ${count === 1 ? labels.wordSingle : labels.wordMany}`;
  }

  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) {
    return `${count} ${labels.wordSingle}`;
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
    return `${count} ${labels.wordFew}`;
  }
  return `${count} ${labels.wordMany}`;
}

export default async function VocabularyTopicPage({
                                                    params,
                                                  }: VocabularyTopicPageProps) {
  const { topicId } = await params;

  if (!mongoose.Types.ObjectId.isValid(topicId)) {
    notFound();
  }

  await connectToDatabase();

  const [topic, words, { locale, dict }] = await Promise.all([
    Topic.findById(topicId).lean(),
    Word.find({ topics: topicId }).sort({ word: 1 }).lean(),
    getDictionary(),
  ]);

  if (!topic) {
    notFound();
  }

  const t = dict.vocabulary;
  const topicIdStr = topic._id.toString();

  return (
      <main className="container-page">
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
                href="/vocabulary"
                className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              <Icon name="arrow-left" size="xs" />
              <span>{t.backToTopics}</span>
            </Link>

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
            {formatWordsCount(words.length, locale, t)}
          </Typography>
        </header>

        {words.length === 0 ? (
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
              {words.map((word) => {
                const wordIdStr = word._id.toString();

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
