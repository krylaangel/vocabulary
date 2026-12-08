import React, { useId } from 'react';
import Typography from '@/components/ui/Typography/Typography';
import Icon from '@/components/ui/Icon/Icon';

export type SelectOption =
    | string
    | {
    value: string;
    label: string;
    disabled?: boolean;
};

export interface SelectProps
    extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
    label?: string;
    options: readonly SelectOption[];
    placeholder?: string;
    error?: string;
    helperText?: string;
    containerClassName?: string;
}

export default function Select({
                                   label,
                                   options,
                                   placeholder,
                                   error,
                                   helperText,
                                   containerClassName = '',
                                   className = '',
                                   id,
                                   required,
                                   disabled,
                                   ...selectProps
                               }: SelectProps) {
    const generatedId = useId();
    const fieldId = id ?? generatedId;

    const selectClasses = [
        'h-11 w-full appearance-none rounded-xl border bg-surface pl-3.5 pr-10 text-sm text-foreground backdrop-blur-sm',
        'transition-all duration-150',
        'outline-none focus:outline-none focus-visible:outline-none focus:ring-1',
        error
            ? 'border-danger focus:border-danger focus:ring-danger/25'
            : 'border-border focus:ring-primary/25',
        disabled ? 'cursor-not-allowed bg-surface-muted opacity-60' : 'cursor-pointer',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={`flex w-full flex-col gap-1.5 ${containerClassName}`}>
            {label && (
                <label
                    htmlFor={fieldId}
                    className="text-sm font-medium text-foreground select-none"
                >
                    {label}
                    {required && <span className="ml-1 text-danger">*</span>}
                </label>
            )}

            <div className="relative flex items-center">
                <select
                    id={fieldId}
                    disabled={disabled}
                    required={required}
                    aria-invalid={Boolean(error)}
                    className={selectClasses}
                    {...selectProps}
                >
                    {placeholder && (
                        <option value="" disabled className="bg-background text-muted-foreground">
                            {placeholder}
                        </option>
                    )}

                    {options.map((opt) => {
                        const normalized =
                            typeof opt === 'string' ? { value: opt, label: opt } : opt;

                        return (
                            <option
                                key={normalized.value}
                                value={normalized.value}
                                disabled={normalized.disabled}
                                className="bg-background text-foreground"
                            >
                                {normalized.label}
                            </option>
                        );
                    })}
                </select>

                <span className="pointer-events-none absolute right-3.5 flex items-center text-muted-foreground">
          <Icon name="chevron-down" size="xs" />
        </span>
            </div>

            {error ? (
                <Typography variant="caption" color="danger" as="p" className="font-medium">
                    {error}
                </Typography>
            ) : (
                helperText && (
                    <Typography variant="caption" color="muted" as="p">
                        {helperText}
                    </Typography>
                )
            )}
        </div>
    );
}
