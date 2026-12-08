'use client';

import React, { useId } from 'react';
import Input from '@/components/ui/Input/Input';

export interface ColorInputProps {
    label?: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    helperText?: string;
    presets?: readonly string[];
    disabled?: boolean;
    required?: boolean;
    placeholder?: string;
    pickerAriaLabel?: string;
}

const DEFAULT_PRESETS: readonly string[] = [
    '#6d28d9',
    '#9333ea',
    '#ec4899',
    '#0d9488',
    '#e07a22',
    '#2563eb',
];

const HEX_REGEX = /^#[0-9A-Fa-f]{6}$/;

export default function ColorInput({
                                       label,
                                       value,
                                       onChange,
                                       error,
                                       helperText,
                                       presets = DEFAULT_PRESETS,
                                       disabled = false,
                                       required = false,
                                       placeholder = '#6d28d9',
                                       pickerAriaLabel = 'Choose color',
                                   }: ColorInputProps) {
    const pickerId = useId();
    const safePickerValue = HEX_REGEX.test(value) ? value : '#6d28d9';

    return (
        <div className="flex w-full flex-col gap-1.5">
            {label && (
                <label
                    htmlFor={pickerId}
                    className="text-sm font-medium text-foreground select-none"
                >
                    {label}
                    {required && <span className="ml-1 text-danger">*</span>}
                </label>
            )}

            <div className="flex items-start gap-2.5">
                <input
                    id={pickerId}
                    type="color"
                    value={safePickerValue}
                    disabled={disabled}
                    aria-label={pickerAriaLabel}
                    onChange={(e) => onChange(e.target.value)}
                    className="h-11 w-12 shrink-0 cursor-pointer rounded-xl border border-border bg-surface p-1 transition hover:border-primary/50 disabled:cursor-not-allowed disabled:opacity-60"
                />

                <Input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    error={error}
                    helperText={helperText}
                    disabled={disabled}
                    maxLength={7}
                    className="font-mono uppercase"
                />
            </div>

            {presets.length > 0 && (
                <div className="mt-0.5 flex flex-wrap items-center gap-2">
                    {presets.map((preset) => {
                        const isSelected = value.toLowerCase() === preset.toLowerCase();
                        return (
                            <button
                                key={preset}
                                type="button"
                                disabled={disabled}
                                aria-label={preset}
                                onClick={() => onChange(preset)}
                                style={{ backgroundColor: preset }}
                                className={`h-5 w-5 cursor-pointer rounded-full transition-transform disabled:cursor-not-allowed disabled:opacity-50 ${
                                    isSelected
                                        ? 'scale-115 ring-2 ring-primary ring-offset-2 ring-offset-background'
                                        : 'opacity-80 hover:scale-110 hover:opacity-100'
                                }`}
                            />
                        );
                    })}
                </div>
            )}
        </div>
    );
}
