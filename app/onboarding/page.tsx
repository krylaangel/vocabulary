import { getDictionary } from '@/lib/i18n/locale';
import OnboardingForm from '@/components/ui/auth/OnboardingForm';

export default async function OnboardingPage() {
    const { dict } = await getDictionary();

    return (
        <OnboardingForm
            labels={dict.auth.onboarding}
            closeAlertLabel={dict.alert.close}
        />
    );
}
