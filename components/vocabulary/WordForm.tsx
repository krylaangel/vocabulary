"use client";

import type { Dictionary } from "@/lib/i18n/get-dictionary";
import {
  PARTS_OF_SPEECH,
  WORD_LEVELS,
  type WordLevel,
} from "@/lib/constants/vocabulary";
import {
  useWordForm,
  type MeaningForm,
  type WordFormInitialData,
} from "@/lib/hooks/useWordForm";
import BackLink from "@/components/ui/BackLink/BackLink";
import Typography from "@/components/ui/Typography/Typography";
import Input from "@/components/ui/Input/Input";
import Button from "@/components/ui/Button/Button";
import Alert from "@/components/ui/Alert/Alert";
import Icon from "@/components/ui/Icon/Icon";
import Select from "@/components/ui/Select/Select";
import TopicBadge from "@/components/ui/TopicBadge/TopicBadge";

export type { MeaningForm, WordFormInitialData };

interface WordFormProps {
  topicId: string;
  labels: Dictionary["vocabulary"]["wordForm"];
  backLabel: string;
  closeAlertLabel: string;
  initialData?: WordFormInitialData;
  availableTopics?: {
    id: string;
    title: string;
    color?: string;
    icon?: string;
  }[];
}

export default function WordForm({
  topicId,
  labels,
  backLabel,
  closeAlertLabel,
  initialData,
  availableTopics,
}: WordFormProps) {
  const {
    isEdit,
    backHref,
    values,
    setters,
    actions,
    error,
    clearError,
    wordError,
    isSubmitting,
    handleSubmit,
  } = useWordForm({ topicId, labels, initialData });

  return (
    <main className="container-page">
      <header className="flex flex-col gap-2">
        <BackLink href={backHref} label={backLabel} />

        <Typography variant="h1" color="gradient">
          {isEdit ? labels.editTitle : labels.createTitle}
        </Typography>

        <Typography variant="subtitle" color="muted">
          {isEdit ? labels.editSubtitle : labels.createSubtitle}
        </Typography>
      </header>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <Alert
          variant="error"
          message={error}
          onClose={clearError}
          closeLabel={closeAlertLabel}
        />

        <section className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 shadow-2xs backdrop-blur-xs">
          <Typography variant="h3" as="h2">
            {labels.wordSection}
          </Typography>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <Input
              label={labels.wordLabel}
              value={values.word}
              onChange={(e) => setters.setWord(e.target.value)}
              placeholder={labels.wordPlaceholder}
              error={wordError}
              required
              disabled={isSubmitting}
            />

            <Input
              label={labels.transcriptionLabel}
              value={values.transcription}
              onChange={(e) => setters.setTranscription(e.target.value)}
              placeholder={labels.transcriptionPlaceholder}
              disabled={isSubmitting}
              className="font-mono"
            />

            <Select
              label={labels.levelLabel}
              value={values.level}
              options={WORD_LEVELS}
              disabled={isSubmitting}
              onChange={(e) => setters.setLevel(e.target.value as WordLevel)}
            />
          </div>

          {availableTopics && availableTopics.length > 1 && (
            <div className="flex flex-col gap-2 border-t border-border/60 pt-4">
              <Typography variant="body-sm" className="font-medium">
                {labels.topicsLabel}
              </Typography>

              <div className="flex flex-wrap gap-2">
                {availableTopics.map((topic) => {
                  const isSelected = values.selectedTopics.includes(topic.id);

                  return (
                    <button
                      key={topic.id}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => actions.toggleTopic(topic.id)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        isSelected
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-surface-muted/50 text-muted-foreground hover:bg-surface-muted"
                      }`}
                    >
                      <TopicBadge
                        icon={topic.icon}
                        color={topic.color}
                        size="sm"
                      />
                      <span>{topic.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Typography variant="h3" as="h2">
              {labels.meaningsSection}
            </Typography>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={actions.addMeaning}
              disabled={isSubmitting}
              leftIcon={<Icon name="plus" size="xs" />}
            >
              {labels.addMeaning.replace(/^\+\s*/, "")}
            </Button>
          </div>

          <div className="flex flex-col gap-4">
            {values.meanings.map((meaning, index) => {
              const itemKey = meaning.localId!;

              return (
                <div
                  key={itemKey}
                  className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-2xs backdrop-blur-xs"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-3">
                    <Typography variant="overline" color="primary">
                      {labels.meaningTitle} #{index + 1}
                    </Typography>

                    {values.meanings.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        disabled={isSubmitting}
                        onClick={() => actions.removeMeaning(itemKey)}
                        leftIcon={<Icon name="trash" size="xs" />}
                        className="text-danger hover:!bg-danger/10 hover:text-danger"
                      >
                        {labels.removeMeaning}
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label={labels.translationLabel}
                      value={meaning.translation}
                      onChange={(e) =>
                        actions.updateMeaning(
                          itemKey,
                          "translation",
                          e.target.value,
                        )
                      }
                      placeholder={labels.translationPlaceholder}
                      required={index === 0}
                      disabled={isSubmitting}
                    />

                    <Select
                      label={labels.partOfSpeechLabel}
                      value={meaning.partOfSpeech}
                      options={PARTS_OF_SPEECH}
                      disabled={isSubmitting}
                      onChange={(e) =>
                        actions.updateMeaning(
                          itemKey,
                          "partOfSpeech",
                          e.target.value,
                        )
                      }
                    />

                    <Input
                      label={labels.exampleLabel}
                      value={meaning.example ?? ""}
                      onChange={(e) =>
                        actions.updateMeaning(
                          itemKey,
                          "example",
                          e.target.value,
                        )
                      }
                      placeholder={labels.examplePlaceholder}
                      disabled={isSubmitting}
                    />

                    <Input
                      label={labels.exampleTranslationLabel}
                      value={meaning.exampleTranslation ?? ""}
                      onChange={(e) =>
                        actions.updateMeaning(
                          itemKey,
                          "exampleTranslation",
                          e.target.value,
                        )
                      }
                      placeholder={labels.exampleTranslationPlaceholder}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="flex items-center justify-end gap-3">
          <Button
            variant="ghost"
            href={backHref}
            className={
              isSubmitting ? "pointer-events-none opacity-50" : undefined
            }
          >
            {labels.cancel}
          </Button>

          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            disabled={isSubmitting}
          >
            {isSubmitting
              ? labels.saving
              : isEdit
                ? labels.submitEdit
                : labels.submitCreate}
          </Button>
        </div>
      </form>
    </main>
  );
}
