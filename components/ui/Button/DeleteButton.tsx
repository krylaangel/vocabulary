'use client';

import {ReactNode, useState} from 'react';
import { useRouter } from 'next/navigation';
import Button, { type ButtonSize, type ButtonVariant } from '@/components/ui/Button/Button';
import Typography from '@/components/ui/Typography/Typography';
import Alert from '@/components/ui/Alert/Alert';
import Icon from "@/components/ui/Icon/Icon";

export interface DeleteButtonLabels {
    trigger: string;
    confirmTitle: string;
    confirmDescription: string;
    cancel: string;
    submit: string;
    loading: string;
    errorFallback: string;
}

interface DeleteButtonProps {
    onDelete: () => Promise<{ success?: boolean; error?: string } | void>;
    labels: DeleteButtonLabels;
    closeAlertLabel: string;
    redirectTo?: string;
    variant?: ButtonVariant;
    size?: ButtonSize;
    className?: string;
    leftIcon?: ReactNode;
}

export default function DeleteButton({
                                         onDelete,
                                         labels,
                                         closeAlertLabel,
                                         redirectTo,
                                         variant = 'ghost',
                                         size = 'sm',
                                         className = '',
                                         leftIcon = <Icon name="trash" size="xs" />,
                                     }: DeleteButtonProps) {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState('');

    async function handleConfirm() {
        setError('');
        setIsDeleting(true);

        try {
            const res = await onDelete();

            if (res && 'error' in res && res.error) {
                setError(res.error);
                setIsDeleting(false);
                return;
            }

            setIsOpen(false);
            setIsDeleting(false);

            if (redirectTo) {
                router.push(redirectTo);
            }
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : labels.errorFallback);
            setIsDeleting(false);
        }
    }

    const triggerClasses =
        variant === 'ghost'
            ? `text-danger hover:!bg-danger/10 hover:text-danger ${className}`
            : className;

    return (
        <>
            <Button
                type="button"
                leftIcon={leftIcon}
                variant={variant}
                size={size}
                onClick={() => setIsOpen(true)}
                className={triggerClasses}
            >
                {labels.trigger}
            </Button>

            {isOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
                    onClick={() => !isDeleting && setIsOpen(false)}
                >
                    <div
                        className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-background p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="space-y-1.5">
                            <Typography variant="h3" as="h2">
                                {labels.confirmTitle}
                            </Typography>
                            <Typography variant="body-sm" color="muted">
                                {labels.confirmDescription}
                            </Typography>
                        </div>

                        <Alert
                            variant="error"
                            message={error}
                            onClose={() => setError('')}
                            closeLabel={closeAlertLabel}
                        />

                        <div className="flex justify-end gap-3 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isDeleting}
                                onClick={() => setIsOpen(false)}
                            >
                                {labels.cancel}
                            </Button>
                            <Button
                                type="button"
                                variant="danger"
                                size="sm"
                                isLoading={isDeleting}
                                onClick={handleConfirm}
                            >
                                {isDeleting ? labels.loading : labels.submit}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
