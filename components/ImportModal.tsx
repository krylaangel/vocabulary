"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import Input from "@/components/ui/Input/Input";
import Button from "@/components/ui/Button/Button";
import Alert from "@/components/ui/Alert/Alert";
import { createImportPayloadSchema } from "@/lib/validations/tense.schema";
import Typography from "@/components/ui/Typography/Typography";

interface ImportModalProps {
  apiEndpoint: string;
  title: string;
  labels: Dictionary["importModal"];
  validationMessages: Dictionary["validation"];
  closeAlertLabel: string;
}

export default function ImportModal({
                                      apiEndpoint,
                                      title,
                                      labels,
                                      validationMessages,
                                      closeAlertLabel,
                                    }: ImportModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  function handleClose() {
    if (loading) return;
    setIsOpen(false);
    setError("");
  }

  async function handleImport() {
    setError("");

    const trimmed = jsonText.trim();
    if (!trimmed) {
      setError(validationMessages.emptyJson);
      return;
    }

    let rawParsed: unknown;
    try {
      rawParsed = JSON.parse(trimmed);
    } catch {
      setError(validationMessages.invalidJsonSyntax);
      return;
    }

    const schema = createImportPayloadSchema({
      emptyArray: validationMessages.emptyArray,
      expectedObjectOrArray: validationMessages.expectedObjectOrArray,
    });

    const validated = schema.safeParse(rawParsed);
    if (!validated.success) {
      setError(
          validated.error.issues[0]?.message ||
          validationMessages.expectedObjectOrArray,
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated.data),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || labels.serverError);
      }

      setIsOpen(false);
      setJsonText("");
      router.refresh();
    } catch (err) {
      const message =
          err instanceof Error
              ? err.message
              : validationMessages.invalidJsonSyntax;
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  const modalContent = isOpen ? (
      <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={handleClose}
      >
        <div
            className="w-full max-w-lg rounded-2xl border border-border bg-background p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
        >
          <Typography variant="h3" as="h2" className="mb-4">
            {title}
          </Typography>

          <Input
              multiline
              rows={10}
              value={jsonText}
              onChange={(e) => {
                setJsonText(e.target.value);
                if (error) setError("");
              }}
              placeholder={labels.placeholder}
              disabled={loading}
              className="font-mono text-xs"
          />

          <Alert
              variant="error"
              message={error}
              onClose={() => setError("")}
              closeLabel={closeAlertLabel}
              className="mt-3"
          />

          <div className="mt-5 flex justify-end gap-3">
            <Button variant="outline" onClick={handleClose} disabled={loading}>
              {labels.cancel}
            </Button>
            <Button variant="primary" onClick={handleImport} isLoading={loading}>
              {loading ? labels.loading : labels.submit}
            </Button>
          </div>
        </div>
      </div>
  ) : null;

  return (
      <>
        <Button variant="outline" onClick={() => setIsOpen(true)}>
          {labels.buttonText}
        </Button>

        {mounted && modalContent ? createPortal(modalContent, document.body) : null}
      </>
  );
}
