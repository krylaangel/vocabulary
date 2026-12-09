import Image from "next/image";

interface UserAvatarProps {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    size?: "sm" | "md";
}

export function UserAvatar({
                               name,
                               email,
                               image,
                               size = "sm",
                           }: UserAvatarProps) {
    const initial = (name?.[0] || email?.[0] || "U").toUpperCase();
    const dimensions = size === "md" ? "h-9 w-9 text-sm" : "h-8 w-8 text-xs";
    const px = size === "md" ? 36 : 32;

    if (image) {
        return (
            <Image
                src={image}
                alt={name || "Avatar"}
                width={px}
                height={px}
                unoptimized
                className={`${dimensions} shrink-0 rounded-full bg-surface-muted object-cover`}
            />
        );
    }

    return (
        <span
            className={`${dimensions} flex shrink-0 items-center justify-center rounded-full bg-primary/15 font-semibold text-primary`}
        >
      {initial}
    </span>
    );
}