import React from 'react';
import Link from 'next/link';
import Typography from '@/components/ui/Typography/Typography';
import Icon from '@/components/ui/Icon/Icon';

export interface EntityCardItem {
  id: string;
  href: string;
  title: string;
  description?: string;
  color?: string;
  action?: React.ReactNode;
}

interface EntityCardGridProps {
  items: EntityCardItem[];
  emptyTitle: string;
  emptySubtitle?: string;
  className?: string;
}

export default function EntityCardGrid({
                                         items,
                                         emptyTitle,
                                         emptySubtitle,
                                         className = '',
                                       }: EntityCardGridProps) {
  if (items.length === 0) {
    return (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <Typography variant="body" color="muted" className="font-medium">
            {emptyTitle}
          </Typography>
          {emptySubtitle && (
              <Typography variant="body-sm" color="muted">
                {emptySubtitle}
              </Typography>
          )}
        </div>
    );
  }

  return (
      <ul
          className={`grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2 ${className}`.trim()}
      >
        {items.map((item) => (
            <li
                key={item.id}
                className="group flex h-full items-center gap-2 rounded-2xl border border-border bg-surface p-4 shadow-2xs backdrop-blur-xs transition-all hover:border-primary/30 hover:bg-surface-muted/60"
            >
              <Link
                  href={item.href}
                  className="flex min-w-0 flex-1 items-center gap-3.5"
              >
            <span
                className="h-4 w-4 shrink-0 rounded-full ring-4 ring-surface-muted"
                style={{
                  backgroundColor: item.color || 'var(--primary)',
                }}
            />

                <div className="flex min-w-0 flex-1 flex-col">
                  <Typography
                      variant="h4"
                      as="span"
                      className="transition-colors group-hover:text-primary"
                  >
                    {item.title}
                  </Typography>

                  {item.description && (
                      <Typography variant="body-sm" color="muted" as="span">
                        {item.description}
                      </Typography>
                  )}
                </div>

                {!item.action && (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-muted/70 text-muted-foreground transition-all group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon name="arrow-right" size="xs" />
              </span>
                )}
              </Link>

              {item.action && <div className="shrink-0">{item.action}</div>}
            </li>
        ))}
      </ul>
  );
}
