'use client';

import { useState, type SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import { createTopicSchema } from '@/lib/validations/vocabulary.schema';
import { saveTopicAction } from '@/lib/actions/topic.actions';
import {
    DEFAULT_ICON,
    DEFAULT_TOPIC_COLOR,
} from '@/lib/constants/vocabulary';

export interface TopicFormInitialData {
    id: string;
    title: string;
    description?: string;
    color?: string;
    icon?: string;
}

interface UseTopicFormParams {
    labels: Dictionary['vocabulary']['form'];
    initialData?: TopicFormInitialData;
}

export function useTopicForm({ labels, initialData }: UseTopicFormParams) {
    const router = useRouter();
    const isEdit = Boolean(initialData);
    const backHref = isEdit ? `/vocabulary/${initialData!.id}` : '/vocabulary';

    const [title, setTitleState] = useState(initialData?.title ?? '');
    const [description, setDescription] = useState(
        initialData?.description ?? '',
    );
    const [color, setColorState] = useState(
        initialData?.color ?? DEFAULT_TOPIC_COLOR,
    );
    const [icon, setIcon] = useState<string>(initialData?.icon ?? DEFAULT_ICON);

    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState<{
        title?: string;
        color?: string;
    }>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    function setTitle(value: string) {
        setTitleState(value);
        if (fieldErrors.title) {
            setFieldErrors((prev) => ({ ...prev, title: undefined }));
        }
    }

    function setColor(value: string) {
        setColorState(value);
        if (fieldErrors.color) {
            setFieldErrors((prev) => ({ ...prev, color: undefined }));
        }
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');
        setFieldErrors({});

        const schema = createTopicSchema(labels.validation);
        const parsed = schema.safeParse({ title, description, color, icon });

        if (!parsed.success) {
            const errors: typeof fieldErrors = {};
            for (const issue of parsed.error.issues) {
                const field = issue.path[0] as keyof typeof fieldErrors;
                if (!errors[field]) errors[field] = issue.message;
            }
            setFieldErrors(errors);
            return;
        }

        setIsSubmitting(true);
        try {
            const result = await saveTopicAction(parsed.data, initialData?.id);

            if (result.error) {
                setError(result.error);
                return;
            }

            router.push(backHref);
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
        values: { title, description, color, icon },
        setters: { setTitle, setDescription, setColor, setIcon },
        error,
        clearError: () => setError(''),
        fieldErrors,
        isSubmitting,
        handleSubmit,
    };
}
