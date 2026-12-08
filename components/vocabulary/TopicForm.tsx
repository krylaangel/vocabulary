'use client';

import { useState, type SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import { createTopicSchema } from '@/lib/validations/vocabulary.schema';
import BackLink from '@/components/ui/BackLink/BackLink';
import Typography from '@/components/ui/Typography/Typography';
import Input from '@/components/ui/Input/Input';
import Button from '@/components/ui/Button/Button';
import Alert from '@/components/ui/Alert/Alert';
import ColorInput from "@/components/ui/Input/ColorInput";

export interface TopicFormInitialData {
    id: string;
    title: string;
    description?: string;
    color?: string;
    icon?: string;
}

interface TopicFormProps {
    labels: Dictionary['vocabulary']['form'];
    backLabel: string;
    closeAlertLabel: string;
    initialData?: TopicFormInitialData;
}

const EMOJI_PRESETS = ['📚', '✈️', '💻', '🎬', '🍔', '💼', '🗣️', '🏠'] as const;

export default function TopicForm({
                                      labels,
                                      backLabel,
                                      closeAlertLabel,
                                      initialData,
                                  }: TopicFormProps) {
    const router = useRouter();
    const isEdit = Boolean(initialData);

    const [title, setTitle] = useState(initialData?.title ?? '');
    const [description, setDescription] = useState(initialData?.description ?? '');
    const [color, setColor] = useState(initialData?.color ?? '#6d28d9');
    const [icon, setIcon] = useState(initialData?.icon ?? '📚');

    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState<{
        title?: string;
        color?: string;
    }>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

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
            const endpoint = isEdit ? `/api/topics/${initialData!.id}` : '/api/vocabulary';
            const method = isEdit ? 'PATCH' : 'POST';

            const response = await fetch(endpoint, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(parsed.data),
            });

            const data = (await response.json().catch(() => ({}))) as { error?: string };

            if (!response.ok) {
                setError(data.error || labels.errorDefault);
                return;
            }

            router.push(isEdit ? `/vocabulary/${initialData!.id}` : '/vocabulary');
            router.refresh();
        } catch {
            setError(labels.errorDefault);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="container-page">
            <header className="flex flex-col gap-2">
                <BackLink
                    href={isEdit ? `/vocabulary/${initialData!.id}` : '/vocabulary'}
                    label={backLabel}
                />

                <Typography variant="h1" color="gradient">
                    {isEdit ? labels.editTitle : labels.createTitle}
                </Typography>

                <Typography variant="subtitle" color="muted">
                    {isEdit ? labels.editSubtitle : labels.createSubtitle}
                </Typography>
            </header>

            <form
                onSubmit={handleSubmit}
                noValidate
                className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6 shadow-2xs backdrop-blur-xs"
            >
                <Input
                    label={labels.titleLabel}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={labels.titlePlaceholder}
                    error={fieldErrors.title}
                    required
                    disabled={isSubmitting}
                />

                <Input
                    multiline
                    rows={3}
                    label={labels.descriptionLabel}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={labels.descriptionPlaceholder}
                    disabled={isSubmitting}
                />

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <ColorInput
                        label={labels.colorLabel}
                        value={color}
                        onChange={setColor}
                        error={fieldErrors.color}
                        disabled={isSubmitting}
                    />

                    <div className="flex flex-col gap-1.5">
                        <Input
                            label={labels.iconLabel}
                            value={icon}
                            onChange={(e) => setIcon(e.target.value)}
                            placeholder="📚"
                            maxLength={10}
                            disabled={isSubmitting}
                        />

                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                            {EMOJI_PRESETS.map((emoji) => (
                                <button
                                    key={emoji}
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() => setIcon(emoji)}
                                    className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border text-sm transition ${
                                        icon === emoji
                                            ? 'border-primary bg-primary/10 scale-105'
                                            : 'border-border bg-surface hover:bg-surface-muted'
                                    }`}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <Alert
                    variant="error"
                    message={error}
                    onClose={() => setError('')}
                    closeLabel={closeAlertLabel}
                />

                <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
                    <Button
                        variant="outline"
                        href={isEdit ? `/vocabulary/${initialData!.id}` : '/vocabulary'}
                        disabled={isSubmitting}
                    >
                        {labels.cancel}
                    </Button>
                    <Button type="submit" variant="primary" isLoading={isSubmitting}>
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
