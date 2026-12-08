import Link from 'next/link';
import Icon from '@/components/ui/Icon/Icon';

interface BackLinkProps {
    href: string;
    label: string;
    className?: string;
}

export default function BackLink({
                                     href,
                                     label,
                                     className = '',
                                 }: BackLinkProps) {
    return (
        <Link
            href={href}
            className={`group inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary ${className}`.trim()}
        >
            <Icon
                name="arrow-left"
                size="xs"
                className="transition-transform duration-150 group-hover:-translate-x-0.5"
            />
            <span>{label}</span>
        </Link>
    );
}
