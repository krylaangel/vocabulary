"use client";

import Image from "next/image";
import { AVATAR_PRESETS, buildAvatarUrl } from "@/lib/avatar";
import Button from "@/components/ui/Button/Button";
import Typography from "@/components/ui/Typography/Typography";
import Icon from "@/components/ui/Icon/Icon";

interface AvatarPickerProps {
  value: string;
  onChange: (url: string) => void;
  label: string;
  randomLabel: string;
  alt: string;
  disabled?: boolean;
}

export default function AvatarPicker({
  value,
  onChange,
  label,
  randomLabel,
  alt,
  disabled,
}: AvatarPickerProps) {
  const avatars = AVATAR_PRESETS.includes(value)
    ? AVATAR_PRESETS
    : [value, ...AVATAR_PRESETS];

  function handleRandom() {
    const seed = `User_${Math.random().toString(36).slice(2, 8)}`;
    onChange(buildAvatarUrl(seed));
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <Typography variant="body-sm" as="label" className="font-medium">
          {label}
        </Typography>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled}
          onClick={handleRandom}
          leftIcon={<Icon name="sparkles" size="xs" className="text-primary" />}
        >
          {randomLabel}
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        {avatars.map((url) => {
          const isSelected = value === url;
          return (
            <button
              key={url}
              type="button"
              disabled={disabled}
              onClick={() => onChange(url)}
              className={`h-14 w-14 cursor-pointer overflow-hidden rounded-full border-2 p-0.5 transition ${
                isSelected
                  ? "scale-105 border-primary ring-2 ring-primary/25"
                  : "border-border opacity-75 hover:opacity-100"
              }`}
            >
              <Image
                src={url}
                alt={alt}
                width={56}
                height={56}
                unoptimized
                className="h-full w-full rounded-full bg-surface-muted object-cover"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
