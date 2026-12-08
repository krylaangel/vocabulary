import mongoose, {Mongoose} from 'mongoose';
import dns from 'node:dns';

dns.setServers(['8.8.8.8', '8.8.4.4']);

const MONGODB_URI = process.env.MONGODB_URI;

interface MongooseCache {
    conn: Mongoose | null;
    promise: Promise<Mongoose> | null;
}
const globalForMongoose = globalThis as typeof globalThis & {
    mongoose?: MongooseCache;
};
const cached: MongooseCache = globalForMongoose.mongoose ?? {
    conn: null,
    promise: null,
};

globalForMongoose.mongoose = cached;

export default async function connectToDatabase() {
    if (!MONGODB_URI) {
        throw new Error('Please define the MONGODB_URI environment variable');
    }

    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        cached.promise = mongoose.connect(MONGODB_URI).then((instance) => instance);
    }

    cached.conn = await cached.promise;
    return cached.conn;
}