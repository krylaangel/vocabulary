import Link from "next/link";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import connectToDatabase from "@/lib/mongodb";
import Tenses from "@/models/Tenses";
import { getCurrentUser } from "@/lib/auth-utils";
import { getDictionary } from "@/lib/i18n/locale";
import Button from "@/components/ui/Button/Button";
import Typography from "@/components/ui/Typography/Typography";
import DeleteButton from "@/components/ui/Button/DeleteButton";
import { deleteTenseAction } from "@/lib/actions/tense.actions";
import Icon from "@/components/ui/Icon/Icon";

interface TensePageProps {
  params: Promise<{
    tenseId: string;
  }>;
}

export const dynamic = "force-dynamic";

export default async function TenseDetailPage({ params }: TensePageProps) {
  const { tenseId } = await params;

  if (!mongoose.Types.ObjectId.isValid(tenseId)) {
    notFound();
  }

  await connectToDatabase();
  const boundDeleteTense = deleteTenseAction.bind(null, tenseId);

  const [tense, user, { dict }] = await Promise.all([
    Tenses.findById(tenseId).lean(),
    getCurrentUser(),
    getDictionary(),
  ]);

  if (!tense) {
    notFound();
  }

  const t = dict.tenses;

  return (
    <main className="container-page">
      <header className="flex flex-col gap-3">
        <Link
          href="/tenses"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <span>←</span>
          <span>{t.backToList}</span>
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {tense.color && (
              <span
                className="h-4 w-4 shrink-0 rounded-full ring-4 ring-surface-muted"
                style={{ backgroundColor: tense.color }}
              />
            )}
            <Typography variant="h1" color="gradient">
              {tense.title}
            </Typography>
          </div>

          {user?.isAdmin && (
            <div className="flex items-center gap-2.5">
              <Button
                variant="outline"
                size="sm"
                href={`/tenses/${tenseId}/edit`}
                leftIcon={<Icon name="edit" size="xs" />}
              >
                {t.edit}
              </Button>
              <DeleteButton
                variant="outline"
                leftIcon={<Icon name="trash" size="xs" />}
                size="sm"
                onDelete={boundDeleteTense}
                redirectTo="/tenses"
                closeAlertLabel={dict.alert.close}
                className="border-danger/30 text-danger hover:!border-danger/60 hover:!bg-danger/10"
                labels={{
                  trigger: t.delete,
                  confirmTitle: t.deleteConfirmTitle,
                  confirmDescription: t.deleteConfirmDescription,
                  cancel: t.deleteCancel,
                  submit: t.deleteSubmit,
                  loading: t.deleting,
                  errorFallback: t.deleteError,
                }}
              />
            </div>
          )}
        </div>

        {tense.description && (
          <Typography variant="subtitle" color="muted">
            {tense.description}
          </Typography>
        )}
      </header>

      <div className="flex flex-col gap-8">
        {tense.structure && (
          <section className="flex flex-col gap-4">
            <Typography variant="h3" as="h2">
              {t.formulas}
            </Typography>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-2.5 rounded-2xl border border-border bg-surface p-5 shadow-2xs backdrop-blur-xs">
                <Typography variant="overline" color="success">
                  {t.positive}
                </Typography>
                <Typography variant="code" className="w-fit">
                  {tense.structure.positive || "—"}
                </Typography>
              </div>

              <div className="flex flex-col gap-2.5 rounded-2xl border border-border bg-surface p-5 shadow-2xs backdrop-blur-xs">
                <Typography variant="overline" color="danger">
                  {t.negative}
                </Typography>
                <Typography variant="code" className="w-fit">
                  {tense.structure.negative || "—"}
                </Typography>
              </div>

              <div className="flex flex-col gap-2.5 rounded-2xl border border-border bg-surface p-5 shadow-2xs backdrop-blur-xs">
                <Typography variant="overline" color="primary">
                  {t.question}
                </Typography>
                <Typography variant="code" className="w-fit">
                  {tense.structure.question || "—"}
                </Typography>
              </div>
            </div>
          </section>
        )}

        {tense.timeSignals && tense.timeSignals.length > 0 && (
          <section className="flex flex-col gap-3">
            <Typography variant="h3" as="h2">
              {t.timeSignals}
            </Typography>

            <div className="flex flex-wrap gap-2">
              {tense.timeSignals.map((signal: string, idx: number) => (
                <span
                  key={idx}
                  className="rounded-full border border-border bg-surface-muted/80 px-3.5 py-1.5 text-sm font-medium text-foreground"
                >
                  {signal}
                </span>
              ))}
            </div>
          </section>
        )}

        {tense.examples && tense.examples.length > 0 && (
          <section className="flex flex-col gap-3">
            <Typography variant="h3" as="h2">
              {t.examples}
            </Typography>

            <ul className="flex flex-col gap-2.5">
              {tense.examples.map((example: string, idx: number) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl border border-border bg-surface p-4 backdrop-blur-xs"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <Typography variant="body" as="span">
                    {example}
                  </Typography>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
