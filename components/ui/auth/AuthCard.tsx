import React from "react";
import Link from "next/link";
import Typography from "@/components/ui/Typography/Typography";
import Alert from "@/components/ui/Alert/Alert";

export interface AuthCardProps {
  title: string;
  subtitle: string;
  error?: string;
  onClearError?: () => void;
  closeAlertLabel?: string;
  maxWidth?: "md" | "lg";
  alignHeader?: "center" | "left";
  footerText?: string;
  footerLinkText?: string;
  footerLinkHref?: string;
  children: React.ReactNode;
}

export default function AuthCard({
  title,
  subtitle,
  error,
  onClearError,
  closeAlertLabel,
  maxWidth = "md",
  alignHeader = "center",
  footerText,
  footerLinkText,
  footerLinkHref,
  children,
}: AuthCardProps) {
  const widthClass = maxWidth === "lg" ? "max-w-lg" : "max-w-md";
  const headerAlignClass =
    alignHeader === "center" ? "text-center" : "text-left";

  return (
    <main className="flex w-full flex-1 items-center justify-center p-6">
      <div
        className={`w-full ${widthClass} space-y-6 rounded-2xl border border-border bg-surface p-8 shadow-lg shadow-primary/5 backdrop-blur-md`}
      >
        <div className={`space-y-1.5 ${headerAlignClass}`}>
          <Typography variant="h2" as="h1" color="gradient">
            {title}
          </Typography>
          <Typography variant="body-sm" color="muted">
            {subtitle}
          </Typography>
        </div>

        {children}

        <Alert
          variant="error"
          message={error}
          onClose={onClearError}
          closeLabel={closeAlertLabel}
        />

        {footerText && footerLinkText && footerLinkHref && (
          <Typography variant="body-sm" color="muted" className="text-center">
            {footerText}{" "}
            <Link
              href={footerLinkHref}
              className="font-medium text-primary transition hover:text-primary-hover hover:underline"
            >
              {footerLinkText}
            </Link>
          </Typography>
        )}
      </div>
    </main>
  );
}
