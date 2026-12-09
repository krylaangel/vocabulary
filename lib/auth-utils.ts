import { auth } from '@/auth';

export async function getCurrentUser() {
    const session = await auth();
    const user = session?.user;

    if (!user) return null;

    return {
        ...user,
        isAdmin: user.role === 'admin',
    };
}
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';

export async function getCurrentUserId(): Promise<string | null> {
    const sessionUser = await getCurrentUser();
    if (!sessionUser?.email) return null;

    if (sessionUser.id) return sessionUser.id;

    await connectToDatabase();
    const dbUser = await User.findOne({ email: sessionUser.email })
        .select('_id')
        .lean();

    return dbUser?._id.toString() ?? null;
}
