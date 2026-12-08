import React from "react";
import Typography from "@/components/ui/Typography/Typography";
import Icon from "@/components/ui/Icon/Icon";

export type AlertVariant = "error" | "warning" | "success" | "info";

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  message?: string | null;
  children?: React.ReactNode;
  onClose?: () => void;
  closeLabel?: string;
  className?: string;
}

const VARIANT_STYLES: Record<
    AlertVariant,
    { container: string; iconColor: string }
> = {
  error: {
    container: "border-danger/30 bg-danger/10 text-danger",
    iconColor: "text-danger",
  },
  warning: {
    container: "border-warning/30 bg-warning/10 text-warning",
    iconColor: "text-warning",
  },
  success: {
    container: "border-success/30 bg-success/10 text-success",
    iconColor: "text-success",
  },
  info: {
    container: "border-primary/30 bg-primary/10 text-primary",
    iconColor: "text-primary",
  },
};

export default function Alert({
                                variant = "error",
                                title,
                                message,
                                children,
                                onClose,
                                closeLabel = "Close",
                                className = "",
                              }: AlertProps) {
  const content = message ?? children;
  if (!content) return null;

  const styles = VARIANT_STYLES[variant];

  return (
      <div
          role={variant === "error" ? "alert" : "status"}
          className={[
            "flex items-start gap-2.5 rounded-xl border px-3.5 py-3 backdrop-blur-xs transition-all",
            styles.container,
            className,
          ]
              .filter(Boolean)
              .join(" ")}
      >
      <span className={`mt-0.5 ${styles.iconColor}`}>
        <Icon name={variant === "success" ? "check" : "alert"} size="sm" />
      </span>

        <div className="min-w-0 flex-1 leading-snug">
          {title && (
              <Typography variant="h4" as="p" className="mb-0.5 text-inherit">
                {title}
              </Typography>
          )}
          <Typography variant="body-sm" as="div" className="text-inherit">
            {content}
          </Typography>
        </div>

        {onClose && (
            <button
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className="ml-1 shrink-0 cursor-pointer rounded-lg p-0.5 opacity-70 transition-opacity hover:opacity-100"
            >
              <Icon name="close" size="sm" />
            </button>
        )}
      </div>
  );
}
