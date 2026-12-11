'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import { createWordSchema } from '@/lib/validations/vocabulary.schema';
import type { WordLevel } from '@/lib/constants/vocabulary';
import type { WordMeaning } from '@/types/vocabulary';
import { saveWordAction } from '@/lib/actions/word.actions';

export type MeaningForm = Omit<WordMeaning, '_id'> & {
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

interface UseWordFormParams {
    topicId: string;
    labels: Dictionary['vocabulary']['wordForm'];
    initialData?: WordFormInitialData;
}

function generateLocalId(): string {
    if (
        typeof crypto !== 'undefined' &&
        typeof crypto.randomUUID === 'function'
    ) {
        return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createEmptyMeaning(): MeaningForm {
    return {
        localId: generateLocalId(),
        translation: '',
        partOfSpeech: 'other',
        example: '',
        exampleTranslation: '',
    };
}

export function useWordForm({
                                topicId,
                                labels,
                                initialData,
                            }: UseWordFormParams) {
    const router = useRouter();
    const isEdit = Boolean(initialData);
    const backHref = isEdit
        ? `/vocabulary/${topicId}/${initialData!.id}`
        : `/vocabulary/${topicId}`;

    const [selectedTopics, setSelectedTopics] = useState<string[]>(() =>
        initialData?.topics?.length ? initialData.topics : [topicId],
    );
    const [word, setWordState] = useState(initialData?.word ?? '');
    const [transcription, setTranscription] = useState(
        initialData?.transcription ?? '',
    );
    const [level, setLevel] = useState<WordLevel>(initialData?.level ?? 'B1');
    const [meanings, setMeanings] = useState<MeaningForm[]>(() =>
        initialData?.meanings?.length
            ? initialData.meanings.map((m) => ({
                ...m,
                localId: m.localId ?? generateLocalId(),
            }))
            : [createEmptyMeaning()],
    );

    const [error, setError] = useState('');
    const [wordError, setWordError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    function setWord(value: string) {
        setWordState(value);
        if (wordError) setWordError('');
    }

    function updateMeaning(
        localId: string,
        field: keyof Omit<MeaningForm, 'localId'>,
        value: string,
    ) {
        if (error) setError('');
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

    function toggleTopic(id: string) {
        if (error) setError('');
        setSelectedTopics((current) => {
            if (current.includes(id)) {
                return current.length > 1
                    ? current.filter((item) => item !== id)
                    : current;
            }
            return [...current, id];
        });
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');
        setWordError('');

        const nonEmptyMeanings = meanings
            .filter(
                (m) =>
                    m.translation.trim() ||
                    m.example?.trim() ||
                    m.exampleTranslation?.trim(),
            )
            .map(({ localId: _localId, ...rest }) => rest);

        const schema = createWordSchema(labels.validation);
        const parsed = schema.safeParse({
            word,
            transcription,
            level,
            topics: selectedTopics,
            meanings: nonEmptyMeanings,
        });

        if (!parsed.success) {
            for (const issue of parsed.error.issues) {
                if (issue.path[0] === 'word') {
                    setWordError(issue.message);
                } else {
                    setError(issue.message);
                }
            }
            return;
        }

        setIsSubmitting(true);
        try {
            const result = await saveWordAction(
                parsed.data,
                topicId,
                initialData?.id,
            );

            if (result.error) {
                setError(result.error);
                return;
            }

            const targetTopicId = selectedTopics.includes(topicId)
                ? topicId
                : selectedTopics[0];

            router.push(
                isEdit
                    ? `/vocabulary/${targetTopicId}/${initialData!.id}`
                    : `/vocabulary/${targetTopicId}`,
            );
            router.refresh();
        } catch {
            setError(labels.errorDefault);
        } finally {
            setIsSubmitting(false);
        }
    }

    return {
        isEdit,
        backHref,
        values: { word, transcription, level, meanings, selectedTopics },
        setters: { setWord, setTranscription, setLevel },
        actions: { updateMeaning, addMeaning, removeMeaning, toggleTopic },
        error,
        clearError: () => setError(''),
        wordError,
        isSubmitting,
        handleSubmit,
    };
}
