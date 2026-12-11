"use client";

import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { TOPIC_ICON_PRESETS } from "@/lib/constants/vocabulary";

import BackLink from "@/components/ui/BackLink/BackLink";
import Typography from "@/components/ui/Typography/Typography";
import Input from "@/components/ui/Input/Input";
import Button from "@/components/ui/Button/Button";
import Alert from "@/components/ui/Alert/Alert";
import ColorInput from "@/components/ui/Input/ColorInput";
import IconPicker from "@/components/ui/Icon/IconPicker";
import {
  useTopicForm,
  type TopicFormInitialData,
} from "@/lib/hooks/useTopicForm";

export type { TopicFormInitialData };

interface TopicFormProps {
  labels: Dictionary["vocabulary"]["form"];
  backLabel: string;
  closeAlertLabel: string;
  initialData?: TopicFormInitialData;
}

export default function TopicForm({
  labels,
  backLabel,
  closeAlertLabel,
  initialData,
}: TopicFormProps) {
  const {
    isEdit,
    backHref,
    values,
    setters,
    error,
    clearError,
    fieldErrors,
    isSubmitting,
    handleSubmit,
  } = useTopicForm({ labels, initialData });

  return (
    <main className="container-page">
      <header className="flex flex-col gap-2">
        <BackLink href={backHref} label={backLabel} />

        <Typography variant="h1" color="gradient">
          {isEdit ? labels.editTitle : labels.createTitle}
        </Typography>

        <Typography variant="subtitle" color="muted">
          {isEdit ? labels.editSubtitle : labels.createSubtitle}
        </Typography>
      </header>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6 shadow-2xs backdrop-blur-xs"
      >
        <Input
          label={labels.titleLabel}
          value={values.title}
          onChange={(e) => setters.setTitle(e.target.value)}
          placeholder={labels.titlePlaceholder}
          error={fieldErrors.title}
          required
          disabled={isSubmitting}
        />

        <Input
          multiline
          rows={3}
          label={labels.descriptionLabel}
          value={values.description}
          onChange={(e) => setters.setDescription(e.target.value)}
          placeholder={labels.descriptionPlaceholder}
          disabled={isSubmitting}
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <ColorInput
            label={labels.colorLabel}
            value={values.color}
            onChange={setters.setColor}
            error={fieldErrors.color}
            disabled={isSubmitting}
          />

          <IconPicker
            label={labels.iconLabel}
            options={TOPIC_ICON_PRESETS}
            value={values.icon}
            accentColor={values.color}
            disabled={isSubmitting}
            onChange={setters.setIcon}
          />
        </div>

        <Alert
          variant="error"
          message={error}
          onClose={clearError}
          closeLabel={closeAlertLabel}
        />

        <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
          <Button
            variant="outline"
            href={backHref}
            className={
              isSubmitting ? "pointer-events-none opacity-50" : undefined
            }
          >
            {labels.cancel}
          </Button>

          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {isSubmitting
              ? labels.saving
              : isEdit
                ? labels.submitEdit
                : labels.submitCreate}
          </Button>
        </div>
      </form>
    </main>
  );
}
