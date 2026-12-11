import React from 'react';
import Icon, { type IconSize } from '@/components/ui/Icon/Icon';
import { isTopicIconName } from '@/lib/constants/vocabulary';

type TopicBadgeSize = 'sm' | 'md' | 'lg';

interface TopicBadgeProps {
    icon?: string;
    color?: string;
    size?: TopicBadgeSize;
}

const BOX_SIZE_CLASSES: Record<TopicBadgeSize, string> = {
    sm: 'h-6 w-6 rounded-lg text-xs',
    md: 'h-10 w-10 rounded-xl text-lg',
    lg: 'h-11 w-11 rounded-xl text-xl',
};

const ICON_SIZES: Record<TopicBadgeSize, IconSize> = {
    sm: 'xs',
    md: 'md',
    lg: 'md',
};

export default function TopicBadge({
                                       icon,
                                       color,
                                       size = 'md',
                                   }: TopicBadgeProps) {
    if (!icon) {
        return (
            <span
                className="h-4 w-4 shrink-0 rounded-full ring-4 ring-surface-muted"
                style={{
                    backgroundColor: color || 'var(--primary)',
                }}
                aria-hidden="true"
            />
        );
    }

    return (
        <span
            className={`flex shrink-0 items-center justify-center border ${BOX_SIZE_CLASSES[size]}`}
            style={{
                backgroundColor: color ? `${color}1a` : 'var(--surface-muted)',
                borderColor: color ? `${color}33` : 'var(--border)',
                color: color || 'var(--primary)',
            }}
            aria-hidden="true"
        >
      {isTopicIconName(icon) ? (
          <Icon name={icon} size={ICON_SIZES[size]} />
      ) : (
          icon
      )}
    </span>
    );
}
