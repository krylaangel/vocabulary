import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth-utils';
import { getDictionary } from '@/lib/i18n/locale';
import TenseForm from '@/components/tenses/TenseForm';

export default async function NewTensePage() {
  const [user, { dict }] = await Promise.all([
    getCurrentUser(),
    getDictionary(),
  ]);

  if (!user?.isAdmin) {
    redirect('/tenses');
  }

  return (
      <TenseForm
          labels={dict.tenses.form}
          backLabel={dict.tenses.backToList}
          closeAlertLabel={dict.alert.close}
      />
  );
}