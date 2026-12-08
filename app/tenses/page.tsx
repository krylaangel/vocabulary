import Link from "next/link";
import connectToDatabase from "@/lib/mongodb";
import Tenses from "@/models/Tenses";
import ImportModal from "@/components/ImportModal";
import { getCurrentUser } from "@/lib/auth-utils";
import Button from "@/components/ui/Button/Button";
import Typography from "@/components/ui/Typography/Typography";
import { getDictionary } from "@/lib/i18n/locale";
import { Locale } from "@/lib/i18n/get-dictionary";

export const dynamic = "force-dynamic";

function formatTensesCount(
  count: number,
  locale: Locale,
  labels: { countSingle: string; countFew: string; countMany: string },
) {
  if (locale === "en") {
    return `${count} ${count === 1 ? labels.countSingle : labels.countMany}`;
  }

  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) {
    return `${count} ${labels.countSingle}`;
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
    return `${count} ${labels.countFew}`;
  }
  return `${count} ${labels.countMany}`;
}

export default async function TensesPage() {
  await connectToDatabase();

  const [tenses, tensesCount, user, { locale, dict }] = await Promise.all([
    Tenses.find({}).sort({ createdAt: -1 }).lean(),
    Tenses.countDocuments(),
    getCurrentUser(),
    getDictionary(),
  ]);

  const t = dict.tenses;

  return (
    <main className="container-page">
      <header className="flex flex-col justify-start gap-2">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <span>←</span>
          <span>{t.back}</span>
        </Link>

        <Typography variant="h1" color="gradient">
          {t.title}
        </Typography>

        <Typography variant="body-sm" color="muted">
          {formatTensesCount(tensesCount, locale, t)}
        </Typography>
      </header>

      {tenses.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center">
          <Typography variant="body" color="muted" className="font-medium">
            {t.emptyTitle}
          </Typography>
          <Typography variant="body-sm" color="muted" className="mt-1">
            {t.emptySubtitle}
          </Typography>
        </div>
      ) : (
        <ul className="grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2">
          {tenses.map((tense) => (
            <li key={tense._id.toString()} className="h-full">
              <Link
                href={`/tenses/${tense._id.toString()}`}
                className="flex h-full items-center gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-muted/60"
              >
                {tense.color && (
                  <span
                    className="h-5 w-5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: tense.color,
                    }}
                  />
                )}

                <div className="flex min-w-0 flex-1 flex-col">
                  <Typography variant="h4" as="span">
                    {tense.title}
                  </Typography>

                  {tense.description && (
                    <Typography variant="body-sm" color="muted" as="span">
                      {tense.description}
                    </Typography>
                  )}
                </div>

                <span className="text-muted-foreground">→</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {user?.isAdmin && (
        <div className="flex items-center justify-between gap-4">
          <Button href="/tenses/new" variant="primary">
            {t.newTense}
          </Button>

          <ImportModal
            apiEndpoint="/api/tenses"
            title={t.importModalTitle}
            labels={dict.importModal}
            validationMessages={dict.validation}
            closeAlertLabel={dict.alert.close}
          />
        </div>
      )}
    </main>
  );
}
