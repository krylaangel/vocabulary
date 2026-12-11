import React from 'react';
import Icon, { type IconName } from '@/components/ui/Icon/Icon';
import Typography from '@/components/ui/Typography/Typography';

interface IconPickerProps {
    label?: string;
    options: readonly IconName[];
    value: string;
    accentColor?: string;
    disabled?: boolean;
    onChange: (icon: IconName) => void;
}

export default function IconPicker({
                                       label,
                                       options,
                                       value,
                                       accentColor = 'var(--primary)',
                                       disabled = false,
                                       onChange,
                                   }: IconPickerProps) {
    return (
        <div className="flex flex-col gap-2">
            {label && (
                <Typography variant="body-sm" className="font-medium">
                    {label}
                </Typography>
            )}

            <div className="flex flex-wrap items-center gap-2">
                {options.map((iconName) => {
                    const isSelected = value === iconName;

                    return (
                        <button
                            key={iconName}
                            type="button"
                            disabled={disabled}
                            onClick={() => onChange(iconName)}
                            style={
                                isSelected
                                    ? {
                                        backgroundColor: `${accentColor}1a`,
                                        borderColor: accentColor,
                                        color: accentColor,
                                    }
                                    : undefined
                            }
                            className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                isSelected
                                    ? 'scale-105 shadow-2xs'
                                    : 'border-border bg-surface text-muted-foreground hover:bg-surface-muted hover:text-foreground'
                            }`}
                        >
                            <Icon name={iconName} size="md" />
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
