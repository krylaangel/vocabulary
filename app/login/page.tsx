import { getDictionary } from '@/lib/i18n/locale';
import LoginForm from '@/components/ui/auth/LoginForm';

export default async function LoginPage() {
    const { dict } = await getDictionary();

    return (
        <LoginForm
            labels={dict.auth.login}
            closeAlertLabel={dict.alert.close}
        />
    );
}
