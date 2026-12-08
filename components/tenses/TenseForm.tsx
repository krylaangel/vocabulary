'use client';

import Link from 'next/link';
import { useState, type SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import { createTenseSchema } from '@/lib/validations/tense.schema';
import Input from '@/components/ui/Input/Input';
import Button from '@/components/ui/Button/Button';
import Alert from '@/components/ui/Alert/Alert';
import Typography from '@/components/ui/Typography/Typography';
import ColorInput from "@/components/ui/Input/ColorInput";

export interface TenseFormInitialData {
    id: string;
    title: string;
    group: 'Present' | 'Past' | 'Future';
    description?: string;
    color?: string;
    structure?: {
        positive?: string;
        negative?: string;
        question?: string;
    };
    timeSignals?: string[];
    examples?: string[];
}

interface TenseFormProps {
    labels: Dictionary['tenses']['form'];
    backLabel: string;
    closeAlertLabel: string;
    initialData?: TenseFormInitialData;
}

const GROUPS = ['Present', 'Past', 'Future'] as const;

export default function TenseForm({
                                      labels,
                                      backLabel,
                                      closeAlertLabel,
                                      initialData,
                                  }: TenseFormProps) {
    const router = useRouter();
    const isEdit = Boolean(initialData);

    const [title, setTitle] = useState(initialData?.title ?? '');
    const [group, setGroup] = useState<'Present' | 'Past' | 'Future'>(
        initialData?.group ?? 'Present'
    );
    const [description, setDescription] = useState(initialData?.description ?? '');
    const [color, setColor] = useState(initialData?.color ?? '#6d28d9');

    const [positive, setPositive] = useState(initialData?.structure?.positive ?? '');
    const [negative, setNegative] = useState(initialData?.structure?.negative ?? '');
    const [question, setQuestion] = useState(initialData?.structure?.question ?? '');

    const [timeSignals, setTimeSignals] = useState(
        initialData?.timeSignals?.join(', ') ?? ''
    );
    const [examples, setExamples] = useState(
        initialData?.examples?.join('\n') ?? ''
    );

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

        const payload = {
            title,
            group,
            description,
            color,
            structure: { positive, negative, question },
            timeSignals: timeSignals
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            examples: examples
                .split('\n')
                .map((ex) => ex.trim())
                .filter(Boolean),
        };

        const schema = createTenseSchema(labels.validation);
        const parsed = schema.safeParse(payload);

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
            const endpoint = isEdit ? `/api/tenses/${initialData!.id}` : '/api/tenses';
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

            router.push(isEdit ? `/tenses/${initialData!.id}` : '/tenses');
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
                <Link
                    href={isEdit ? `/tenses/${initialData!.id}` : '/tenses'}
                    className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                >
                    <span>←</span>
                    <span>{backLabel}</span>
                </Link>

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
                    onClose={() => setError('')}
                    closeLabel={closeAlertLabel}
                />

                <section className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 shadow-2xs backdrop-blur-xs">
                    <Typography variant="h3" as="h2">
                        {labels.detailsSection}
                    </Typography>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <Input
                            label={labels.titleLabel}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder={labels.titlePlaceholder}
                            error={fieldErrors.title}
                            required
                            disabled={isSubmitting}
                        />

                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="tense-group"
                                className="text-sm font-medium text-foreground select-none"
                            >
                                {labels.groupLabel}
                            </label>
                            <select
                                id="tense-group"
                                value={group}
                                disabled={isSubmitting}
                                onChange={(e) =>
                                    setGroup(e.target.value as 'Present' | 'Past' | 'Future')
                                }
                                className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-foreground outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                            >
                                {GROUPS.map((g) => (
                                    <option key={g} value={g} className="bg-background text-foreground">
                                        {g}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="tense-color"
                                className="text-sm font-medium text-foreground select-none"
                            >
                                {labels.colorLabel}
                            </label>
                            <div className="flex items-start gap-3">
                                <ColorInput
                                    label={labels.colorLabel}
                                    value={color}
                                    onChange={setColor}
                                    error={fieldErrors.color}
                                    disabled={isSubmitting}
                                />
                            </div>
                        </div>

                        <Input
                            label={labels.descriptionLabel}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder={labels.descriptionPlaceholder}
                            disabled={isSubmitting}
                        />
                    </div>
                </section>

                <section className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 shadow-2xs backdrop-blur-xs">
                    <Typography variant="h3" as="h2">
                        {labels.formulasSection}
                    </Typography>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <Input
                            label={labels.positiveLabel}
                            value={positive}
                            onChange={(e) => setPositive(e.target.value)}
                            placeholder={labels.positivePlaceholder}
                            disabled={isSubmitting}
                            className="font-mono text-xs"
                        />

                        <Input
                            label={labels.negativeLabel}
                            value={negative}
                            onChange={(e) => setNegative(e.target.value)}
                            placeholder={labels.negativePlaceholder}
                            disabled={isSubmitting}
                            className="font-mono text-xs"
                        />

                        <Input
                            label={labels.questionLabel}
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            placeholder={labels.questionPlaceholder}
                            disabled={isSubmitting}
                            className="font-mono text-xs"
                        />
                    </div>
                </section>

                <section className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 shadow-2xs backdrop-blur-xs">
                    <Typography variant="h3" as="h2">
                        {labels.extrasSection}
                    </Typography>

                    <Input
                        label={labels.signalsLabel}
                        value={timeSignals}
                        onChange={(e) => setTimeSignals(e.target.value)}
                        placeholder={labels.signalsPlaceholder}
                        disabled={isSubmitting}
                    />

                    <Input
                        multiline
                        rows={4}
                        label={labels.examplesLabel}
                        value={examples}
                        onChange={(e) => setExamples(e.target.value)}
                        placeholder={labels.examplesPlaceholder}
                        disabled={isSubmitting}
                    />
                </section>

                <div className="flex flex-wrap items-center justify-end gap-3">
                    <Button
                        variant="outline"
                        href={isEdit ? `/tenses/${initialData!.id}` : '/tenses'}
                        disabled={isSubmitting}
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