import 'next-auth';
import 'next-auth/jwt';
import '@auth/core/adapters';

declare module 'next-auth' {
    interface User {
        id: string;
        isOnboarded: boolean;
        role?: UserRole;

    }

    interface Session {
        user: {
            id: string;
            email: string;
            name: string;
            image?: string | null;
            isOnboarded: boolean;
            role: UserRole;
        };
    }
}

declare module '@auth/core/adapters' {
    interface AdapterUser {
        isOnboarded: boolean;
        role?: UserRole;
    }
}

declare module 'next-auth/jwt' {
    interface JWT {
        id?: string;
        isOnboarded?: boolean;
        role?: UserRole;
    }
}
