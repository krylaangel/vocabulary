import React from "react";
import Link, { LinkProps } from "next/link";
import Icon from "@/components/ui/Icon/Icon";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger";
export type ButtonSize = "xs" | "sm" | "md" | "lg";
export type ButtonRounded = "full" | "xl" | "lg";

interface CommonButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  rounded?: ButtonRounded;
  isLoading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

type NativeButtonProps = CommonButtonProps &
  Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    keyof CommonButtonProps
  > & {
    href?: undefined;
  };

type LinkButtonProps = CommonButtonProps &
  Omit<LinkProps, keyof CommonButtonProps> & {
    href: string;
    target?: React.HTMLAttributeAnchorTarget;
    rel?: string;
  };

export type ButtonProps = NativeButtonProps | LinkButtonProps;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "btn-gradient text-primary-foreground shadow-md shadow-primary/25 hover:brightness-110 hover:shadow-lg hover:shadow-primary/30",
  secondary: "bg-foreground text-background shadow-sm hover:opacity-90",
  outline:
    "border border-border bg-surface text-foreground hover:bg-surface-muted",
  ghost:
    "!bg-transparent text-muted-foreground hover:!bg-surface hover:text-primary shadow-none",
  danger: "bg-danger text-white shadow-sm shadow-danger/25 hover:opacity-90",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: "h-7 px-3 text-xs gap-1",
  sm: "h-9 px-3.5 text-xs gap-1.5",
  md: "h-11 px-5 text-sm gap-2",
  lg: "h-12 px-7 text-base gap-2.5",
};

const ROUNDED_CLASSES: Record<ButtonRounded, string> = {
  full: "rounded-full",
  xl: "rounded-xl",
  lg: "rounded-lg",
};

export default function Button(props: ButtonProps) {
  const {
    variant = "primary",
    size = "md",
    rounded = "full",
    isLoading = false,
    disabled = false,
    fullWidth = false,
    leftIcon,
    rightIcon,
    className = "",
    children,
    ...restProps
  } = props;

  const isInactive = disabled || isLoading;

  const composedClassName = [
    "inline-flex items-center justify-center font-medium select-none",
    "transition-all duration-150 ease-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
    isInactive
      ? "pointer-events-none opacity-50 cursor-not-allowed"
      : "cursor-pointer active:scale-[0.98]",
    ROUNDED_CLASSES[rounded],
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const innerContent = (
    <>
      {isLoading ? <Icon name="loader" size="sm" className="animate-spin" /> : leftIcon}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </>
  );

  if ("href" in restProps && restProps.href !== undefined) {
    return (
      <Link
        aria-disabled={isInactive}
        tabIndex={isInactive ? -1 : undefined}
        className={composedClassName}
        {...restProps}
      >
        {innerContent}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = restProps as Omit<
    NativeButtonProps,
    keyof CommonButtonProps
  >;

  return (
    <button
      type={type}
      disabled={isInactive}
      aria-busy={isLoading}
      className={composedClassName}
      {...buttonProps}
    >
      {innerContent}
    </button>
  );
}
