import Link from "next/link";
import connectToDatabase from "@/lib/mongodb";
import Tenses from "@/models/Tenses";
import ImportModal from "@/components/ImportModal";
import { getCurrentUser } from "@/lib/auth-utils";
import Button from "@/components/ui/Button/Button";
import Typography from "@/components/ui/Typography/Typography";
import { getDictionary } from "@/lib/i18n/locale";
import { Locale } from "@/lib/i18n/get-dictionary";
import BackLink from "@/components/ui/BackLink/BackLink";
import Icon from "@/components/ui/Icon/Icon";
import EntityCardGrid from "@/components/ui/EntityCardGrid/EntityCardGrid";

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
        <BackLink href="/" label={t.back} />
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
          <EntityCardGrid
              items={tenses.map((tense) => ({
                id: tense._id.toString(),
                href: `/tenses/${tense._id.toString()}`,
                title: tense.title,
                description: tense.description,
                color: tense.color,
              }))}
              emptyTitle={t.emptyTitle}
              emptySubtitle={t.emptySubtitle}
          />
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
