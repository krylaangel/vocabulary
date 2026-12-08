import NextAuth from 'next-auth';
// import GitHub from 'next-auth/providers/github';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import connectToDatabase from '@/lib/mongodb';
import User, { IUser } from '@/models/User';

const CredentialsSchema = z.object({
    email: z.email(),
    password: z.string().min(6),
});

interface SessionUpdatePayload {
    isOnboarded?: boolean;
    name?: string;
    image?: string;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
    session: { strategy: 'jwt' },
    pages: {
        signIn: '/login',
    },
    providers: [
        // GitHub,
        Credentials({
            id: 'credentials',
            name: 'Email and Password',
            credentials: {
                email: { label: 'Email', type: 'email' },
                password: { label: 'Password', type: 'password' },
            },
            async authorize(credentials) {
                const parsed = CredentialsSchema.safeParse(credentials);
                if (!parsed.success) return null;

                await connectToDatabase();
                const user = await User.findOne({ email: parsed.data.email })
                    .select('+password')
                    .lean<IUser>();

                if (!user || !user.password) return null;

                const isValid = await bcrypt.compare(parsed.data.password, user.password);
                if (!isValid) return null;

                return {
                    id: String(user._id),
                    email: user.email,
                    name: user.name,
                    image: user.image ?? null,
                    isOnboarded: user.isOnboarded,
                };
            },
        }),
        Credentials({
            id: 'demo',
            name: 'Demo Account',
            credentials: {},
            async authorize() {
                await connectToDatabase();
                let demoUser = await User.findOne({ email: 'demo@mydictionary.app' }).lean<IUser>();

                if (!demoUser) {
                    const created = await User.create({
                        email: 'demo@mydictionary.app',
                        name: 'Guest Reviewer',
                        image: 'https://dicebear.com',
                        isOnboarded: true,
                        profile: { age: 25, level: 'B1', goal: 'IT & Travel' },
                    });
                    demoUser = created.toObject();
                }

                return {
                    id: String(demoUser._id),
                    email: demoUser.email,
                    name: demoUser.name,
                    image: demoUser.image ?? null,
                    isOnboarded: demoUser.isOnboarded,
                };
            },
        }),
    ],
    callbacks: {
        async signIn({ user, account }) {
            if (account?.provider === 'github' && user.email) {
                await connectToDatabase();
                const existing = await User.findOne({ email: user.email }).lean<IUser>();
                if (!existing) {
                    await User.create({
                        email: user.email,
                        name: user.name ?? 'Student',
                        image: user.image ?? '',
                        isOnboarded: false,
                    });
                }
            }
            return true;
        },
        async jwt({ token, user, trigger, session }) {
            if (trigger === 'update' && session) {
                const payload = session as SessionUpdatePayload;
                if (typeof payload.isOnboarded === 'boolean') token.isOnboarded = payload.isOnboarded;
                if (payload.name) token.name = payload.name;
                if (payload.image) token.picture = payload.image;
            }

            if (user?.email) {
                await connectToDatabase();
                const dbUser = await User.findOne({ email: user.email }).lean<IUser>();
                if (dbUser) {
                    token.id = String(dbUser._id);
                    token.role = user.email === process.env.ADMIN_EMAIL ? 'admin' : 'user'
                    token.isOnboarded = dbUser.isOnboarded;
                }
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user && token.id) {
                session.user.id = token.id;
                session.user.isOnboarded = Boolean(token.isOnboarded);
                session.user.role = token.role ?? 'user';
            }
            return session;
        },
    },
});
