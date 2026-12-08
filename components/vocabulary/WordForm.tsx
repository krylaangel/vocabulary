"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { createWordSchema } from "@/lib/validations/vocabulary.schema";
import {
  PART_OF_SPEECH,
  WORD_LEVELS,
  type WordLevel,
  type WordMeaning,
} from "@/types/vocabulary";
import BackLink from "@/components/ui/BackLink/BackLink";
import Typography from "@/components/ui/Typography/Typography";
import Input from "@/components/ui/Input/Input";
import Button from "@/components/ui/Button/Button";
import Alert from "@/components/ui/Alert/Alert";
import Icon from "@/components/ui/Icon/Icon";
import Select from "@/components/ui/Select/Select";

export type MeaningForm = Omit<WordMeaning, "_id"> & {
  localId?: string;
};

export interface WordFormInitialData {
  id: string;
  word: string;
  transcription?: string;
  level: WordLevel;
  meanings: MeaningForm[];
  topics?: string[];
}

interface WordFormProps {
  topicId: string;
  labels: Dictionary["vocabulary"]["wordForm"];
  backLabel: string;
  closeAlertLabel: string;
  initialData?: WordFormInitialData;
}

function generateLocalId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createEmptyMeaning(): MeaningForm {
  return {
    localId: generateLocalId(),
    translation: "",
    partOfSpeech: "other",
    example: "",
    exampleTranslation: "",
  };
}

export default function WordForm({
  topicId,
  labels,
  backLabel,
  closeAlertLabel,
  initialData,
}: WordFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData);

  const [word, setWord] = useState(initialData?.word ?? "");
  const [transcription, setTranscription] = useState(
    initialData?.transcription ?? "",
  );
  const [level, setLevel] = useState<WordLevel>(initialData?.level ?? "B1");
  const [meanings, setMeanings] = useState<MeaningForm[]>(() =>
    initialData?.meanings?.length
      ? initialData.meanings.map((m) => ({
          ...m,
          localId: m.localId ?? generateLocalId(),
        }))
      : [createEmptyMeaning()],
  );

  const [error, setError] = useState("");
  const [wordError, setWordError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateMeaning(
    localId: string,
    field: keyof Omit<MeaningForm, "localId">,
    value: string,
  ) {
    setMeanings((current) =>
      current.map((meaning) =>
        meaning.localId === localId ? { ...meaning, [field]: value } : meaning,
      ),
    );
  }

  function addMeaning() {
    setMeanings((current) => [...current, createEmptyMeaning()]);
  }

  function removeMeaning(localId: string) {
    if (meanings.length <= 1) return;
    setMeanings((current) =>
      current.filter((meaning) => meaning.localId !== localId),
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setWordError("");

    const validMeanings = meanings
      .filter((m) => m.translation.trim())
      .map(({ localId: _localId, ...rest }) => rest);

    const schema = createWordSchema(labels.validation);
    const parsed = schema.safeParse({
      word,
      transcription,
      level,
      meanings: validMeanings,
    });

    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === "word") {
          setWordError(issue.message);
        } else {
          setError(issue.message);
        }
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint = isEdit ? `/api/words/${initialData!.id}` : "/api/words";
      const method = isEdit ? "PATCH" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...parsed.data,
          topics: isEdit ? (initialData?.topics ?? [topicId]) : [topicId],
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        setError(data.error || labels.errorDefault);
        return;
      }

      router.push(
        isEdit
          ? `/vocabulary/${topicId}/${initialData!.id}`
          : `/vocabulary/${topicId}`,
      );
      router.refresh();
    } catch {
      setError(labels.errorDefault);
    } finally {
      setIsSubmitting(false);
    }
  }

  const backHref = isEdit
    ? `/vocabulary/${topicId}/${initialData!.id}`
    : `/vocabulary/${topicId}`;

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
          onClose={() => setError("")}
          closeLabel={closeAlertLabel}
        />

        <section className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 shadow-2xs backdrop-blur-xs">
          <Typography variant="h3" as="h2">
            {labels.wordSection}
          </Typography>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <Input
              label={labels.wordLabel}
              value={word}
              onChange={(e) => {
                setWord(e.target.value);
                if (wordError) setWordError("");
              }}
              placeholder={labels.wordPlaceholder}
              error={wordError}
              required
              disabled={isSubmitting}
            />

            <Input
              label={labels.transcriptionLabel}
              value={transcription}
              onChange={(e) => setTranscription(e.target.value)}
              placeholder={labels.transcriptionPlaceholder}
              disabled={isSubmitting}
              className="font-mono"
            />

            <Select
              label={labels.levelLabel}
              value={level}
              options={WORD_LEVELS}
              disabled={isSubmitting}
              onChange={(e) => setLevel(e.target.value as WordLevel)}
            />
          </div>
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
              onClick={addMeaning}
              disabled={isSubmitting}
              leftIcon={<Icon name="plus" size="xs" />}
            >
              {labels.addMeaning.replace(/^\+\s*/, "")}
            </Button>
          </div>

          <div className="flex flex-col gap-4">
            {meanings.map((meaning, index) => {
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

                    {meanings.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        disabled={isSubmitting}
                        onClick={() => removeMeaning(itemKey)}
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
                        updateMeaning(itemKey, "translation", e.target.value)
                      }
                      placeholder={labels.translationPlaceholder}
                      required={index === 0}
                      disabled={isSubmitting}
                    />

                    <Select
                      label={labels.partOfSpeechLabel}
                      value={meaning.partOfSpeech}
                      options={PART_OF_SPEECH}
                      disabled={isSubmitting}
                      onChange={(e) =>
                        updateMeaning(itemKey, "partOfSpeech", e.target.value)
                      }
                    />

                    <Input
                      label={labels.exampleLabel}
                      value={meaning.example ?? ""}
                      onChange={(e) =>
                        updateMeaning(itemKey, "example", e.target.value)
                      }
                      placeholder={labels.examplePlaceholder}
                      disabled={isSubmitting}
                    />

                    <Input
                      label={labels.exampleTranslationLabel}
                      value={meaning.exampleTranslation ?? ""}
                      onChange={(e) =>
                        updateMeaning(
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
            type="button"
            variant="ghost"
            disabled={isSubmitting}
            onClick={() => router.push(backHref)}
          >
            {labels.cancel}
          </Button>

          <Button type="submit" disabled={isSubmitting}>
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
