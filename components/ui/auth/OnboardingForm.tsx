'use client';

import { type SubmitEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import { completeOnboarding } from '@/lib/actions/auth.actions';
import { createOnboardingSchema } from '@/lib/validations/auth.schema';
import { LanguageLevel } from '@/models/User';
import Input from '@/components/ui/Input/Input';
import AuthCard from '@/components/ui/auth/AuthCard';
import Button from '@/components/ui/Button/Button';
import {AVATAR_PRESETS} from '@/lib/avatar';
import AvatarPicker from "@/components/ui/AvatarPicker/AvatarPicker";
import Select from "@/components/ui/Select/Select";

const LEVELS: readonly LanguageLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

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
                <AvatarPicker
                    value={selectedAvatar}
                    onChange={setSelectedAvatar}
                    label={labels.avatarLabel}
                    alt={labels.avatarAlt}
                    disabled={loading}
                    randomLabel={labels.randomAvatar}
                />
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

                    <Select
                        label={labels.levelLabel}
                        value={level}
                        options={LEVELS}
                        disabled={loading}
                        onChange={(e) => setLevel(e.target.value as LanguageLevel)}
                    />                </div>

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
