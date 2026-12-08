import { Schema, model, models, Model, Types } from 'mongoose';

export type LanguageLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface IUserProfile {
    age?: number;
    level?: LanguageLevel;
    nativeLanguage?: string;
    goal?: string;
    bio?: string;
    interests?: string[];
}

export interface IUserSettings {
    dailyGoal: number;
    theme?: 'light' | 'dark' | 'system';
    [key: string]: unknown;
}

export interface IUser {
    _id: Types.ObjectId;
    email: string;
    name: string;
    password?: string;
    image?: string;
    isOnboarded: boolean;
    profile: IUserProfile;
    settings: IUserSettings;
    streak: {
        current: number;
        longest: number;
        lastActivityDate?: Date;
    };
    createdAt?: Date;
    updatedAt?: Date;
}

const UserSchema = new Schema<IUser>(
    {
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
        },
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
        },
        password: {
            type: String,
            select: false,
        },
        image: {
            type: String,
            default: '',
        },
        isOnboarded: {
            type: Boolean,
            default: false,
        },
        profile: {
            age: {
                type: Number,
                min: 5,
                max: 120,
            },
            level: {
                type: String,
                enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
            },
            nativeLanguage: {
                type: String,
                default: 'Ukrainian',
                trim: true,
            },
            goal: {
                type: String,
                default: '',
                trim: true,
            },
            bio: {
                type: String,
                default: '',
                trim: true,
            },
            interests: {
                type: [String],
                default: [],
            },
        },
        settings: {
            type: Schema.Types.Mixed,
            default: { dailyGoal: 10, theme: 'system' },
        },
        streak: {
            current: { type: Number, default: 0 },
            longest: { type: Number, default: 0 },
            lastActivityDate: { type: Date },
        },
    },
    {
        timestamps: true,
    }
);

const User: Model<IUser> = models.User || model<IUser>('User', UserSchema);

export default User;
