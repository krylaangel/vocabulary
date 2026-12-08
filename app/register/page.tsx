import { getDictionary } from '@/lib/i18n/locale';
import RegisterForm from '@/components/ui/auth/RegisterForm';

export default async function RegisterPage() {
    const { dict } = await getDictionary();

    return (
        <RegisterForm
            labels={dict.auth.register}
            closeAlertLabel={dict.alert.close}
        />
    );
}
