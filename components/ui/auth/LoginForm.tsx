'use client';

import { useState, type SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import { loginWithCredentials, loginAsDemo } from '@/lib/actions/auth.actions';
import { createLoginSchema } from '@/lib/validations/auth.schema';
import Input from '@/components/ui/Input/Input';
import AuthCard from '@/components/ui/auth/AuthCard';
import Button from '@/components/ui/Button/Button';

interface LoginFormProps {
    labels: Dictionary['auth']['login'];
    closeAlertLabel: string;
}

export default function LoginForm({ labels, closeAlertLabel }: LoginFormProps) {
    const router = useRouter();
    const [error, setError] = useState<string>('');
    const [fieldErrors, setFieldErrors] = useState<{
        email?: string;
        password?: string;
    }>({});
    const [loading, setLoading] = useState<boolean>(false);
    const [demoLoading, setDemoLoading] = useState<boolean>(false);

    const isBusy = loading || demoLoading;

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setError('');
        setFieldErrors({});

        const formData = new FormData(e.currentTarget);
        const rawValues = {
            email: String(formData.get('email') ?? ''),
            password: String(formData.get('password') ?? ''),
        };

        const schema = createLoginSchema(labels.validation);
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
        const res = await loginWithCredentials(formData);
        setLoading(false);

        if (res.error) {
            setError(res.error);
            return;
        }

        router.push('/vocabulary');
        router.refresh();
    }

    async function handleDemoLogin() {
        setError('');
        setDemoLoading(true);
        await loginAsDemo();
        setDemoLoading(false);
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
            footerLinkHref="/register"
        >
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <Input
                    name="email"
                    type="email"
                    label={labels.emailLabel}
                    required
                    autoComplete="email"
                    placeholder={labels.emailPlaceholder}
                    error={fieldErrors.email}
                    disabled={isBusy}
                />

                <Input
                    name="password"
                    type="password"
                    label={labels.passwordLabel}
                    required
                    autoComplete="current-password"
                    placeholder={labels.passwordPlaceholder}
                    error={fieldErrors.password}
                    disabled={isBusy}
                />

                <Button
                    type="submit"
                    variant="primary"
                    fullWidth
                    isLoading={loading}
                    disabled={demoLoading}
                    className="mt-2"
                >
                    {loading ? labels.loading : labels.submit}
                </Button>
            </form>

            <div className="border-t border-border pt-4">
                <Button
                    type="button"
                    variant="outline"
                    fullWidth
                    isLoading={demoLoading}
                    disabled={loading}
                    onClick={handleDemoLogin}
                >
                    {demoLoading ? labels.demoLoading : labels.demoButton}
                </Button>
            </div>
        </AuthCard>
    );
}
