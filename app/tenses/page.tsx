import ImportModal from "@/components/ImportModal";
import { getCurrentUser } from "@/lib/auth-utils";
import Button from "@/components/ui/Button/Button";
import Typography from "@/components/ui/Typography/Typography";
import { getDictionary } from "@/lib/i18n/locale";
import BackLink from "@/components/ui/BackLink/BackLink";
import EntityCardGrid from "@/components/ui/EntityCardGrid/EntityCardGrid";
import { tensesService } from "@/lib/services/tenses.service";
import { formatCount } from "@/lib/i18n/pluralize";

export const dynamic = "force-dynamic";

export default async function TensesPage() {
  const [tenses, user, { locale, dict }] = await Promise.all([
    tensesService.getAll(),
    getCurrentUser(),
    getDictionary(),
  ]);
  const t = dict.tenses;
  const tensesCountText = formatCount(tenses.length, locale, {
    single: t.countSingle,
    few: t.countFew,
    many: t.countMany,
  });

  return (
    <main className="container-page">
      <header className="flex flex-col justify-start gap-2">
        <BackLink href="/" label={t.back} />
        <Typography variant="h1" color="gradient">
          {t.title}
        </Typography>

        <Typography variant="body-sm" color="muted">
          {tensesCountText}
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
            id: tense.id,
            href: `/tenses/${tense.id}`,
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
