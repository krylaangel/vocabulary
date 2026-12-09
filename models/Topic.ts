import mongoose, { Schema } from 'mongoose';

const TopicSchema = new Schema(
    {
        title: {
            type: String,
            required: [true, 'Title is required'],
            trim: true,
        },
        description: {
            type: String,
            trim: true,
            default: '',
        },
        color: {
            type: String,
            trim: true,
            default: '#3b82f6',
        },
        icon: {
            type: String,
            default: '📚',
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
    },
    {
        timestamps: { createdAt: true, updatedAt: false },
    }
);
TopicSchema.index({ userId: 1, title: 1 }, { unique: true });


const Topic = mongoose.models.Topic || mongoose.model('Topic', TopicSchema);

export default Topic;
