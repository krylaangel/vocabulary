'use client';

import { type SubmitEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import { completeOnboarding } from '@/lib/actions/auth.actions';
import { createOnboardingSchema } from '@/lib/validations/auth.schema';
import { LanguageLevel } from '@/models/User';
import Input from '@/components/ui/Input/Input';
import AuthCard from '@/components/ui/auth/AuthCard';
import Button from '@/components/ui/Button/Button';
import Typography from '@/components/ui/Typography/Typography';

const LEVELS: readonly LanguageLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];


const AVATAR_SEEDS = ['Felix', 'Aneka', 'Yara', 'Milo'] as const;

const AVATAR_PRESETS: readonly string[] = AVATAR_SEEDS.map((seed) => {
    const host = ['api', 'dicebear', 'com'].join('.');
    return `https://${host}/11.x/notionists/svg?seed=${seed}`;
});

interface OnboardingFormProps {
    labels: Dictionary['auth']['onboarding'];
    closeAlertLabel: string;
}

export default function OnboardingForm({
                                           labels,
                                           closeAlertLabel,
                                       }: OnboardingFormProps) {
    const router = useRouter();
    const { update } = useSession();
    const [selectedAvatar, setSelectedAvatar] = useState<string>(AVATAR_PRESETS[0]);
    const [age, setAge] = useState<string>('');
    const [level, setLevel] = useState<LanguageLevel>('B1');
    const [goal, setGoal] = useState<string>('');
    const [error, setError] = useState<string>('');
    const [fieldErrors, setFieldErrors] = useState<{
        age?: string;
        goal?: string;
    }>({});
    const [loading, setLoading] = useState<boolean>(false);

    async function handleSave(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setError('');
        setFieldErrors({});

        const schema = createOnboardingSchema(labels.validation);
        const parsed = schema.safeParse({ age, goal });

        if (!parsed.success) {
            const errors: typeof fieldErrors = {};
            for (const issue of parsed.error.issues) {
                const field = issue.path[0] as keyof typeof fieldErrors;
                if (!errors[field]) errors[field] = issue.message;
            }
            setFieldErrors(errors);
            return;
        }

        setLoading(true);
        const res = await completeOnboarding({
            image: selectedAvatar,
            age: age.trim() ? Number(age) : undefined,
            level,
            goal: goal.trim() || undefined,
        });

        if (res.error) {
            setError(res.error);
            setLoading(false);
            return;
        }

        await update({ isOnboarded: true, image: selectedAvatar });
        router.push('/vocabulary');
        router.refresh();
    }

    async function handleSkip() {
        setLoading(true);
        await completeOnboarding({ skip: true });
        await update({ isOnboarded: true });
        router.push('/vocabulary');
        router.refresh();
    }

    return (
        <AuthCard
            title={labels.title}
            subtitle={labels.subtitle}
            error={error}
            onClearError={() => setError('')}
            closeAlertLabel={closeAlertLabel}
            maxWidth="lg"
            alignHeader="left"
        >
            <form onSubmit={handleSave} noValidate className="space-y-5">
                <div className="space-y-2">
                    <Typography variant="body-sm" as="label" className="block font-medium">
                        {labels.avatarLabel}
                    </Typography>
                    <div className="flex flex-wrap gap-3">
                        {AVATAR_PRESETS.map((url) => {
                            const isSelected = selectedAvatar === url;
                            return (
                                <button
                                    key={url}
                                    type="button"
                                    disabled={loading}
                                    onClick={() => setSelectedAvatar(url)}
                                    className={`h-14 w-14 cursor-pointer overflow-hidden rounded-full border-2 p-0.5 transition ${
                                        isSelected
                                            ? 'scale-105 border-primary ring-2 ring-primary/25'
                                            : 'border-border opacity-70 hover:opacity-100'
                                    }`}
                                >
                                    <Image
                                        src={url}
                                        alt={labels.avatarAlt}
                                        width={56}
                                        height={56}
                                        unoptimized
                                        className="h-full w-full rounded-full bg-surface-muted object-cover"
                                    />
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                        type="number"
                        label={labels.ageLabel}
                        min={5}
                        max={120}
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        placeholder={labels.agePlaceholder}
                        error={fieldErrors.age}
                        disabled={loading}
                    />

                    <div className="flex flex-col gap-1.5">
                        <label
                            htmlFor="language-level"
                            className="text-sm font-medium text-foreground select-none"
                        >
                            {labels.levelLabel}
                        </label>
                        <select
                            id="language-level"
                            value={level}
                            disabled={loading}
                            onChange={(e) => setLevel(e.target.value as LanguageLevel)}
                            className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-foreground outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                        >
                            {LEVELS.map((lvl) => (
                                <option key={lvl} value={lvl} className="bg-background text-foreground">
                                    {lvl}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <Input
                    type="text"
                    label={labels.goalLabel}
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder={labels.goalPlaceholder}
                    error={fieldErrors.goal}
                    disabled={loading}
                />

                <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleSkip}
                        disabled={loading}
                    >
                        {labels.skip}
                    </Button>

                    <Button type="submit" variant="primary" isLoading={loading}>
                        {loading ? labels.loading : labels.submit}
                    </Button>
                </div>
            </form>
        </AuthCard>
    );
}
