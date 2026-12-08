import React from 'react';

export type TypographyVariant =
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'subtitle'
    | 'body'
    | 'body-sm'
    | 'caption'
    | 'overline'
    | 'code';

export type TypographyColor =
    | 'default'
    | 'muted'
    | 'primary'
    | 'gradient'
    | 'danger'
    | 'success';

type AllowedTags = 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div' | 'label' | 'code';

interface TypographyProps {
    variant?: TypographyVariant;
    color?: TypographyColor;
    as?: AllowedTags;
    className?: string;
    children: React.ReactNode;
}

const VARIANT_CLASSES: Record<TypographyVariant, string> = {
    h1: 'text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl leading-[1.15]',
    h2: 'text-2xl font-semibold tracking-tight sm:text-3xl leading-[1.2]',
    h3: 'text-lg font-semibold tracking-tight sm:text-xl leading-[1.3]',
    h4: 'text-base font-semibold leading-[1.4]',
    subtitle: 'text-base sm:text-lg leading-relaxed',
    body: 'text-sm sm:text-base leading-relaxed',
    'body-sm': 'text-sm leading-normal',
    caption: 'text-xs leading-normal',
    overline: 'text-xs font-semibold uppercase tracking-wider',
    code: 'rounded-md border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-xs sm:text-sm',
};

const COLOR_CLASSES: Record<TypographyColor, string> = {
    default: 'text-foreground',
    muted: 'text-muted-foreground',
    primary: 'text-primary',
    gradient: 'text-gradient',
    danger: 'text-danger',
    success: 'text-success',
};

const DEFAULT_TAG_MAP: Record<TypographyVariant, AllowedTags> = {
    h1: 'h1',
    h2: 'h2',
    h3: 'h3',
    h4: 'h4',
    subtitle: 'p',
    body: 'p',
    'body-sm': 'p',
    caption: 'span',
    overline: 'span',
    code: 'code',
};

export default function Typography({
                                       variant = 'body',
                                       color = 'default',
                                       as,
                                       className = '',
                                       children,
                                   }: TypographyProps) {
    const Component = as ?? DEFAULT_TAG_MAP[variant];

    const composedClasses = [
        VARIANT_CLASSES[variant],
        COLOR_CLASSES[color],
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return <Component className={composedClasses}>{children}</Component>;
}
