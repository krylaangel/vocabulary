'use client';

import { useState, type SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import { updateProfileAction } from '@/lib/actions/profile.actions';
import { createProfileSchema } from '@/lib/validations/auth.schema';
import type { LanguageLevel } from '@/models/User';
import Input from '@/components/ui/Input/Input';
import Select from '@/components/ui/Select/Select';
import Button from '@/components/ui/Button/Button';
import Alert from '@/components/ui/Alert/Alert';
import {AVATAR_PRESETS} from '@/lib/avatar';
import AvatarPicker from "@/components/ui/AvatarPicker/AvatarPicker";
const LEVELS: readonly LanguageLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export interface ProfileInitialData {
    name: string;
    email: string;
    image?: string;
    age?: number | null;
    level?: LanguageLevel;
    goal?: string;
}

interface ProfileFormProps {
    initialData: ProfileInitialData;
    labels: Dictionary['profile']['form'];
    closeAlertLabel: string;
}

export default function ProfileForm({
                                        initialData,
                                        labels,
                                        closeAlertLabel,
                                    }: ProfileFormProps) {
    const router = useRouter();
    const { update } = useSession();

    const [selectedAvatar, setSelectedAvatar] = useState<string>(
        initialData.image || AVATAR_PRESETS[0]
    );
    const [name, setName] = useState<string>(initialData.name);
    const [age, setAge] = useState<string>(
        initialData.age ? String(initialData.age) : ''
    );
    const [level, setLevel] = useState<LanguageLevel>(initialData.level || 'B1');
    const [goal, setGoal] = useState<string>(initialData.goal || '');

    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<string>('');
    const [fieldErrors, setFieldErrors] = useState<{
        name?: string;
        age?: string;
        goal?: string;
    }>({});
    const [loading, setLoading] = useState<boolean>(false);

    async function handleSave(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setError('');
        setSuccess('');
        setFieldErrors({});

        const schema = createProfileSchema(labels.validation);
        const parsed = schema.safeParse({ name, age, goal });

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
        const res = await updateProfileAction({
            name: parsed.data.name,
            image: selectedAvatar,
            age: age.trim() ? Number(age) : undefined,
            level,
            goal: parsed.data.goal,
        });

        if (res.error) {
            setError(res.error);
            setLoading(false);
            return;
        }

        await update({
            name: parsed.data.name,
            image: selectedAvatar,
        });

        setLoading(false);
        setSuccess(labels.successMessage);
        router.refresh();
    }

    return (
        <form
            onSubmit={handleSave}
            noValidate
            className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6 shadow-2xs backdrop-blur-xs"
        >
            <AvatarPicker
                value={selectedAvatar}
                onChange={(url) => {
                    setSelectedAvatar(url);
                    setSuccess('');
                }}
                label={labels.avatarLabel}
                randomLabel={labels.randomAvatar}
                alt={labels.avatarAlt}
                disabled={loading}
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Input
                    label={labels.nameLabel}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={labels.namePlaceholder}
                    error={fieldErrors.name}
                    required
                    disabled={loading}
                />

                <Input
                    label={labels.emailLabel}
                    value={initialData.email}
                    disabled
                    readOnly
                />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
                />
            </div>

            <Input
                label={labels.goalLabel}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder={labels.goalPlaceholder}
                error={fieldErrors.goal}
                disabled={loading}
            />

            <Alert
                variant="error"
                message={error}
                onClose={() => setError('')}
                closeLabel={closeAlertLabel}
            />

            <Alert
                variant="success"
                message={success}
                onClose={() => setSuccess('')}
                closeLabel={closeAlertLabel}
            />

            <div className="flex justify-end border-t border-border pt-4">
                <Button type="submit" variant="primary" isLoading={loading}>
                    {loading ? labels.saving : labels.submit}
                </Button>
            </div>
        </form>
    );
}
