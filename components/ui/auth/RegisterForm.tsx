'use client';

import { useState, type SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import { registerUser } from '@/lib/actions/auth.actions';
import { createRegisterSchema } from '@/lib/validations/auth.schema';
import Input from '@/components/ui/Input/Input';
import AuthCard from '@/components/ui/auth/AuthCard';
import Button from '@/components/ui/Button/Button';

interface RegisterFormProps {
    labels: Dictionary['auth']['register'];
    closeAlertLabel: string;
}

export default function RegisterForm({
                                         labels,
                                         closeAlertLabel,
                                     }: RegisterFormProps) {
    const router = useRouter();
    const [error, setError] = useState<string>('');
    const [fieldErrors, setFieldErrors] = useState<{
        name?: string;
        email?: string;
        password?: string;
    }>({});
    const [loading, setLoading] = useState<boolean>(false);

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setError('');
        setFieldErrors({});

        const formData = new FormData(e.currentTarget);
        const rawValues = {
            name: String(formData.get('name') ?? ''),
            email: String(formData.get('email') ?? ''),
            password: String(formData.get('password') ?? ''),
        };

        const schema = createRegisterSchema(labels.validation);
        const parsed = schema.safeParse(rawValues);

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
        const res = await registerUser(formData);
        setLoading(false);

        if (res.error) {
            setError(res.error);
            return;
        }

        router.push('/onboarding');
        router.refresh();
    }

    return (
        <AuthCard
            title={labels.title}
            subtitle={labels.subtitle}
            error={error}
            onClearError={() => setError('')}
            closeAlertLabel={closeAlertLabel}
            footerText={labels.footerText}
            footerLinkText={labels.footerLink}
            footerLinkHref="/login"
        >
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <Input
                    name="name"
                    type="text"
                    label={labels.nameLabel}
                    required
                    autoComplete="name"
                    placeholder={labels.namePlaceholder}
                    error={fieldErrors.name}
                    disabled={loading}
                />

                <Input
                    name="email"
                    type="email"
                    label={labels.emailLabel}
                    required
                    autoComplete="email"
                    placeholder={labels.emailPlaceholder}
                    error={fieldErrors.email}
                    disabled={loading}
                />

                <Input
                    name="password"
                    type="password"
                    label={labels.passwordLabel}
                    required
                    autoComplete="new-password"
                    placeholder={labels.passwordPlaceholder}
                    error={fieldErrors.password}
                    disabled={loading}
                />

                <Button
                    type="submit"
                    variant="primary"
                    fullWidth
                    isLoading={loading}
                    className="mt-2"
                >
                    {loading ? labels.loading : labels.submit}
                </Button>
            </form>
        </AuthCard>
    );
}
