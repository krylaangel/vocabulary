import {notFound, redirect} from 'next/navigation';
import { WordMeaning } from '@/types/vocabulary';
import { getDictionary } from '@/lib/i18n/locale';
import { deleteWordAction } from '@/lib/actions/word.actions';
import BackLink from '@/components/ui/BackLink/BackLink';
import Typography from '@/components/ui/Typography/Typography';
import Button from '@/components/ui/Button/Button';
import Icon from '@/components/ui/Icon/Icon';
import DeleteButton from "@/components/ui/Button/DeleteButton";
import {getCurrentUserId} from "@/lib/auth-utils";
import {TopicSummary, vocabularyService, WordDetail} from "@/lib/services/vocabulary.service";
import Link from "next/link";
import TopicBadge from "@/components/ui/TopicBadge/TopicBadge";

export const dynamic = 'force-dynamic';

interface VocabularyWordPageProps {
    params: Promise<{
        topicId: string;
        wordId: string;
    }>;
}
export interface TopicWordResult {
    topic: TopicSummary & { icon?: string };
    word: WordDetail;
}

const STATUS_BADGE_CLASSES: Record<string, string> = {
    new: 'border-border bg-surface-muted/80 text-muted-foreground',
    learning: 'border-warning/30 bg-warning/10 text-warning',
    known: 'border-success/30 bg-success/10 text-success',
};

export default async function VocabularyWordPage({
                                                     params,
                                                 }: VocabularyWordPageProps) {
    const { topicId, wordId } = await params;


    const userId = await getCurrentUserId();
    if (!userId) redirect('/login');

    const [result, { dict }] = await Promise.all([
        vocabularyService.getWordInTopic(topicId, wordId, userId),
        getDictionary(),
    ]);

    if (!result) {
        notFound();
    }

    const { topic, wordTopics, word } = result;
    const t = dict.vocabulary;
    const boundDeleteWord = deleteWordAction.bind(null, word.id, topic.id);

    const statusKey = (word.status || 'new') as keyof typeof t.status;
    const statusLabel = t.status[statusKey] ?? word.status;
    const statusStyle =
        STATUS_BADGE_CLASSES[statusKey] ?? STATUS_BADGE_CLASSES.new;

    return (
        <main className="container-page">
            <header className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <BackLink
                        href={`/vocabulary/${topic.id}`}
                        label={t.backToNamedTopic.replace('{topic}', topic.title)}
                    />

                    <div className="flex items-center gap-2.5">
                        <Button
                            variant="outline"
                            size="sm"
                            href={`/vocabulary/${topic.id}/${word.id}/edit`}
                            leftIcon={<Icon name="edit" size="xs"/>}
                        >
                            {t.editWord}
                        </Button>

                        <DeleteButton
                            variant="outline"
                            size="sm"
                            onDelete={boundDeleteWord}
                            redirectTo={`/vocabulary/${topicId}`}
                            closeAlertLabel={dict.alert.close}
                            className="border-danger/30 text-danger hover:!border-danger/60 hover:!bg-danger/10"
                            labels={{
                                trigger: t.deleteWord,
                                confirmTitle: t.deleteWordConfirmTitle,
                                confirmDescription: t.deleteWordConfirmDescription,
                                cancel: t.deleteWordCancel,
                                submit: t.deleteWordSubmit,
                                loading: t.deletingWord,
                                errorFallback: t.deleteWordError,
                            }}
                        />
                    </div>
                </div>

                <div className="flex flex-wrap items-start justify-between gap-4 pt-1">
                    <div>
                        <Typography variant="h1" color="gradient">
                            {word.word}
                        </Typography>

                        {word.transcription && (
                            <Typography
                                variant="subtitle"
                                color="muted"
                                className="mt-1 font-mono"
                            >
                                {word.transcription}
                            </Typography>
                        )}
                    </div>

                    {word.level && (
                        <span
                            className="shrink-0 rounded-full border border-border bg-surface-muted/80 px-3.5 py-1 text-sm font-semibold text-primary">
              {word.level}
            </span>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    {word.status && (
                        <span
                            className={`rounded-full border px-3 py-1 text-xs font-medium ${statusStyle}`}
                        >
              {statusLabel}
            </span>
                    )}

                    {word.isFavorite && (
                        <span
                            className="inline-flex items-center gap-1 rounded-full border border-warning/30 bg-warning/10 px-3 py-1 text-xs font-medium text-warning">
              <span>★</span>
              <span>{t.favoriteBadge}</span>
            </span>
                    )}
                </div>
            </header>

            <section className="flex flex-col gap-4">
                <Typography variant="h3" as="h2">
                    {t.meaningsTitle}
                </Typography>

                <div className="flex flex-col gap-4">
                    {word.meanings.map((meaning: WordMeaning, index: number) => (
                        <article
                            key={meaning._id?.toString() || index.toString()}
                            className="rounded-2xl border border-border bg-surface p-5 shadow-2xs backdrop-blur-xs"
                        >
                            <div className="flex flex-wrap items-center gap-2.5">
                                <Typography variant="h3" as="h3">
                                    {meaning.translation}
                                </Typography>

                                {meaning.partOfSpeech && meaning.partOfSpeech !== 'other' && (
                                    <Typography
                                        variant="overline"
                                        color="primary"
                                        className="rounded-md bg-surface-muted px-2 py-0.5 text-[11px]"
                                    >
                                        {meaning.partOfSpeech}
                                    </Typography>
                                )}
                            </div>

                            {meaning.example && (
                                <div className="mt-3.5 border-l-2 border-primary/30 pl-3.5">
                                    <Typography variant="body">{meaning.example}</Typography>

                                    {meaning.exampleTranslation && (
                                        <Typography variant="body-sm" color="muted" className="mt-1">
                                            {meaning.exampleTranslation}
                                        </Typography>
                                    )}
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            </section>

            <footer className="flex flex-wrap items-center gap-2.5 border-t border-border pt-5">
                <Typography variant="body-sm" color="muted" as="span">
                    {t.topicFooter}:
                </Typography>

                <div className="flex flex-wrap items-center gap-2">
                    {wordTopics.map((item) => {
                        const isCurrent = item.id === topic.id;

                        return (
                            <Link
                                key={item.id}
                                href={`/vocabulary/${item.id}`}
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                                    isCurrent
                                        ? 'border-primary/40 bg-primary/10 text-primary'
                                        : 'border-border bg-surface-muted/60 text-foreground hover:border-primary/30 hover:text-primary'
                                }`}
                            >
                                <TopicBadge icon={item.icon} color={item.color} size="sm" />

                                <span>{item.title}</span>
                            </Link>
                        );
                    })}
                </div>
            </footer>

        </main>
    );
}
